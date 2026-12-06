import { getGalleryItems } from "@/server/catalog";
import { GalleryBrowser } from "@/components/site/GalleryBrowser";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMetadata } from "@/components/site/seo";
import { wrap } from "@/components/site/ui";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Galeria",
  description: "Fotos de trabalhos e do ambiente do Rosa Beauty Concept: cabelos, mega hair, maquiagem e mais.",
  path: "/galeria",
});

export default async function GaleriaPage() {
  const items = await getGalleryItems();
  return (
    <>
      <PageHeader title="Galeria" lead="Trabalhos e momentos do dia a dia no studio. Toque em uma foto para ampliar." />
      <div className={`${wrap} py-12 sm:py-16`}>
        {items.length === 0 ? (
          <p className="mx-auto max-w-md py-16 text-center text-ink-soft">As fotos serão publicadas em breve.</p>
        ) : (
          <GalleryBrowser items={items} />
        )}
      </div>
    </>
  );
}
