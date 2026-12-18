import type { Metadata } from "next";
import { getPostFilters, getPosts } from "@/lib/posts";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { PostListing } from "@/components/media/PostListing";
import { staticMetadata } from "@/lib/seo";

export const metadata: Metadata = staticMetadata("/news-events", {
  title: "News & events",
  description: "Launches, expos, installations and company news from Dubhe Merak and Dubhe Richus.",
});

export default async function NewsPage() {
  const [news, filters] = await Promise.all([getPosts("news"), getPostFilters("news")]);

  return (
    <>
      <PageHero
        compact
        image={{ src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Media" }, { label: "News & events" }]}
        title="News & events."
        description="Launches, expos, installs and company news from Dubhe Merak and Dubhe Richus."
      />
      <PostListing posts={news} base="/news-events" filters={filters} noun={["story", "stories"]} />
      <CtaBanner />
    </>
  );
}
