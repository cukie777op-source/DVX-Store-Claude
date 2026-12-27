import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function pageOf(result) {
  if (Array.isArray(result)) return result;
  return result?.items || [];
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SORTS = {
  newest: "-created_date",
  updated: "-updated_date",
  rating: "-average_rating",
  downloads: "-download_count",
  top: "-download_count",
  alpha: "title",
};

export function useHomeData() {
  const query = useQuery({
    queryKey: ["dvx", "home"],
    queryFn: async () => {
      const [featured, apps, games, newest, updated, categories, settings] = await Promise.all([
        base44.entities.AppItem.filter(
          { status: "published", featured: true },
          { sort: "-updated_date", limit: 10 }
        ),
        base44.entities.AppItem.filter(
          { status: "published", item_type: "app" },
          { sort: "-download_count", limit: 10 }
        ),
        base44.entities.AppItem.filter(
          { status: "published", item_type: "game" },
          { sort: "-download_count", limit: 10 }
        ),
        base44.entities.AppItem.filter({ status: "published" }, { sort: "-created_date", limit: 10 }),
        base44.entities.AppItem.filter({ status: "published" }, { sort: "-updated_date", limit: 10 }),
        base44.entities.Category.filter({ active: true }, { sort: "display_order", limit: 12 }),
        base44.entities.SiteSettings.list({ sort: "-created_date", limit: 1 }),
      ]);

      const settingsRecord = pageOf(settings)[0];

      return {
        featured: pageOf(featured),
        apps: pageOf(apps),
        games: pageOf(games),
        newest: pageOf(newest),
        updated: pageOf(updated),
        categories: pageOf(categories),
        announcements: Array.isArray(settingsRecord?.announcements) ? settingsRecord.announcements : [],
      };
    },
    staleTime: 60_000,
  });

  return { data: query.data || emptyHome, isLoading: query.isPending, isError: query.isError };
}

const emptyHome = {
  featured: [],
  apps: [],
  games: [],
  newest: [],
  updated: [],
  categories: [],
  announcements: [],
};

export function useCategories() {
  const query = useQuery({
    queryKey: ["dvx", "categories"],
    queryFn: async () => pageOf(await base44.entities.Category.filter({ active: true }, { sort: "display_order", limit: 100 })),
    staleTime: 60_000,
  });
  return { categories: query.data || [], isLoading: query.isPending };
}

export function useSiteSettings() {
  const query = useQuery({
    queryKey: ["dvx", "settings"],
    queryFn: async () => pageOf(await base44.entities.SiteSettings.list({ sort: "-created_date", limit: 1 }))[0] || null,
    staleTime: 60_000,
  });
  return { settings: query.data || null, isLoading: query.isPending };
}

export function useCatalog({ q = "", categoryId = "", itemType = "", sort = "newest", limit = 24 }) {
  const query = useQuery({
    queryKey: ["dvx", "catalog", q, categoryId, itemType, sort, limit],
    queryFn: async () => {
      const filter = { status: "published" };
      if (itemType) filter.item_type = itemType;
      if (categoryId) filter.category_id = categoryId;
      const term = q.trim();
      if (term) {
        const pattern = `(?i)${escapeRegex(term)}`;
        filter.$or = [
          { title: { $regex: pattern } },
          { short_description: { $regex: pattern } },
          { developer: { $regex: pattern } },
          { tags: { $regex: pattern } },
        ];
      }
      const result = await base44.entities.AppItem.filter(filter, {
        sort: SORTS[sort] || SORTS.newest,
        limit,
      });
      return pageOf(result);
    },
    placeholderData: (previous) => previous,
  });

  return { items: query.data || [], isLoading: query.isPending, isError: query.isError };
}

export function useItemBySlug(slug) {
  const query = useQuery({
    queryKey: ["dvx", "item", slug],
    queryFn: async () => {
      const result = await base44.entities.AppItem.filter({ slug, status: "published" }, { limit: 1 });
      return pageOf(result)[0] || null;
    },
    enabled: Boolean(slug),
  });
  return { item: query.data || null, isLoading: query.isPending };
}

export function useItemExtras(appId) {
  const reviews = useQuery({
    queryKey: ["dvx", "reviews", appId],
    queryFn: async () =>
      pageOf(
        await base44.entities.Review.filter(
          { app_id: appId, moderation_status: "approved" },
          { sort: "-created_date", limit: 100 }
        )
      ),
    enabled: Boolean(appId),
  });

  const releases = useQuery({
    queryKey: ["dvx", "releases", appId],
    queryFn: async () =>
      pageOf(
        await base44.entities.AppRelease.filter(
          { app_id: appId, status: "published" },
          { sort: "-release_date", limit: 50 }
        )
      ),
    enabled: Boolean(appId),
  });

  return {
    reviews: reviews.data || [],
    releases: releases.data || [],
    isLoading: reviews.isPending || releases.isPending,
  };
}

export function useRelatedItems(categoryId, excludeId) {
  const query = useQuery({
    queryKey: ["dvx", "related", categoryId, excludeId],
    queryFn: async () => {
      const filter = { status: "published" };
      if (categoryId) filter.category_id = categoryId;
      const result = await base44.entities.AppItem.filter(filter, { sort: "-download_count", limit: 6 });
      return pageOf(result).filter((entry) => entry.id !== excludeId).slice(0, 5);
    },
    enabled: Boolean(categoryId),
  });
  return query.data || [];
}