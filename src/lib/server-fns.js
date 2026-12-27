import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const idSchema = z.string().min(1).max(80);

function listOf(result) {
  if (Array.isArray(result)) return result;
  return result?.items || [];
}

// Média calculada apenas com avaliações aprovadas.
async function recomputeRating(service, appId) {
  const reviews = listOf(
    await service.entities.Review.filter(
      { app_id: appId, moderation_status: "approved" },
      { limit: 500 }
    )
  );
  const total = reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0);
  const average = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0;
  await service.entities.AppItem.update(appId, {
    average_rating: average,
    rating_count: reviews.length,
  });
  return { average, count: reviews.length };
}

// Registra um download real: cria o evento e incrementa o contador do item.
export const registerDownload = createServerFn({ method: "POST" })
  .validator(z.object({ appId: idSchema }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;

    let item = null;
    try {
      item = await service.entities.AppItem.get(data.appId);
    } catch (error) {
      if (error?.status === 404) return { ok: false, reason: "not_found" };
      throw error;
    }
    if (!item || item.status !== "published") return { ok: false, reason: "not_found" };

    let user = null;
    try {
      user = await context.getBase44().auth.me();
    } catch {
      user = null;
    }

    await service.entities.DownloadEvent.create({
      app_id: item.id,
      app_title: item.title,
      user_id: user?.id || "",
      downloaded_at: new Date().toISOString(),
    });

    const nextCount = (Number(item.download_count) || 0) + 1;
    await service.entities.AppItem.update(item.id, { download_count: nextCount });

    return { ok: true, downloadUrl: item.download_url || item.file_url || "", count: nextCount };
  });

// Item publicado por slug — usado pelo loader da página de detalhes.
export const getItemBySlug = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(160) }))
  .handler(async ({ data, context }) => {
    const result = await context
      .getBase44()
      .entities.AppItem.filter({ slug: data.slug, status: "published" }, { limit: 1 });
    return listOf(result)[0] || null;
  });

// Recalcula a média do item (usado após moderação).
export const syncItemRating = createServerFn({ method: "POST" })
  .validator(z.object({ appId: idSchema }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    return recomputeRating(service, data.appId);
  });

// Cria ou atualiza a avaliação do próprio usuário, sempre em moderação.
export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      appId: idSchema,
      rating: z.number().min(1).max(5),
      comment: z.string().max(2000).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const user = context.user;

    const existing = listOf(
      await service.entities.Review.filter({ app_id: data.appId, user_id: user.id }, { limit: 1 })
    )[0];

    const payload = {
      app_id: data.appId,
      user_id: user.id,
      rating: data.rating,
      comment: (data.comment || "").slice(0, 2000),
      user_name: user.full_name || user.username || "Usuário DVX",
      user_avatar_url: user.avatar_url || "",
      moderation_status: "pending",
    };

    const review = existing
      ? await service.entities.Review.update(existing.id, payload)
      : await service.entities.Review.create(payload);

    await recomputeRating(service, data.appId);
    return { ok: true, review };
  });

// Remove a avaliação do próprio usuário (ou qualquer uma, se administrador).
export const deleteReview = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ reviewId: idSchema }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const review = await service.entities.Review.get(data.reviewId);
    const isOwner = review?.user_id === context.user.id;
    if (!isOwner && context.user.role !== "admin") {
      const error = new Error("Você só pode remover suas próprias avaliações.");
      error.status = 403;
      throw error;
    }
    await service.entities.Review.delete(data.reviewId);
    if (review?.app_id) await recomputeRating(service, review.app_id);
    return { ok: true };
  });

// Perfil público por nome de usuário ou id — apenas campos públicos.
export const getPublicProfile = createServerFn({ method: "POST" })
  .validator(z.object({ handle: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const handle = data.handle.trim();

    let viewer = null;
    try {
      viewer = await context.getBase44().auth.me();
    } catch {
      viewer = null;
    }

    let matches = [];
    try {
      matches = listOf(await service.entities.User.filter({ username: handle }));
    } catch {
      matches = [];
    }
    let record = matches[0];

    if (!record && /^[a-f0-9]{24}$/i.test(handle)) {
      try {
        record = await service.entities.User.get(handle);
      } catch {
        record = null;
      }
    }
    if (!record) return { profile: null, private: false };

    const isOwner = viewer?.id === record.id;
    const isAdmin = viewer?.role === "admin";
    if (record.profile_visibility === "private" && !isOwner && !isAdmin) {
      return { profile: null, private: true };
    }

    return {
      private: false,
      profile: {
        id: record.id,
        full_name: record.full_name || "",
        display_name: record.display_name || "",
        username: record.username || "",
        bio: record.bio || "",
        avatar_url: record.avatar_url || "",
        banner_url: record.banner_url || "",
        created_date: record.created_date || null,
        role: record.role || "user",
      },
    };
  });

// Define o nome de usuário único do próprio perfil.
export const claimUsername = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      username: z
        .string()
        .min(3)
        .max(30)
        .regex(/^[a-zA-Z0-9._-]+$/, "Use apenas letras, números, ponto, hífen ou sublinhado."),
    })
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const username = data.username.trim().toLowerCase();
    const matches = listOf(await service.entities.User.filter({ username }));
    if (matches.some((entry) => entry.id !== context.user.id)) {
      return { ok: false, reason: "taken" };
    }
    await service.entities.User.update(context.user.id, { username });
    return { ok: true, username };
  });

// Estatísticas do painel — exclusivo para administradores.
export const adminStats = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") {
      const error = new Error("Acesso restrito a administradores.");
      error.status = 403;
      throw error;
    }
    const service = context.getBase44().asServiceRole;

    const [
      apps,
      games,
      downloads,
      reviews,
      published,
      drafts,
      users,
      recentApps,
      pendingReports,
      pendingReviews,
    ] = await Promise.all([
      service.entities.AppItem.count({ item_type: "app" }),
      service.entities.AppItem.count({ item_type: "game" }),
      service.entities.DownloadEvent.count({}),
      service.entities.Review.count({}),
      service.entities.AppItem.count({ status: "published" }),
      service.entities.AppItem.count({ status: "draft" }),
      service.entities.User.list(),
      service.entities.AppItem.list({ sort: "-created_date", limit: 6 }),
      service.entities.Report.count({ status: "open" }),
      service.entities.Review.count({ moderation_status: "pending" }),
    ]);

    return {
      apps,
      games,
      downloads,
      reviews,
      published,
      drafts,
      users: listOf(users).length,
      pendingReports,
      pendingReviews,
      recent: listOf(recentApps),
    };
  });