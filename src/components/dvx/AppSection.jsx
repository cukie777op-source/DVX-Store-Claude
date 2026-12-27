import AppGrid from "@/components/dvx/AppGrid";
import SectionHeader from "@/components/dvx/SectionHeader";

export default function AppSection({ eyebrow, title, description, action, items, isLoading, empty }) {
  return (
    <section className="mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader eyebrow={eyebrow} title={title} description={description} action={action} />
      <AppGrid items={items} isLoading={isLoading} empty={empty} skeletonCount={5} />
    </section>
  );
}