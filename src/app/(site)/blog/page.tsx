import type { Metadata } from "next";
import { getPostFilters, getPosts } from "@/lib/posts";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { PostListing } from "@/components/media/PostListing";
import { staticMetadata } from "@/lib/seo";
import { getBannerHero } from "@/lib/banners";

export const metadata: Metadata = staticMetadata("/blog", {
  title: "Blog",
  description: "Guides and explainers on domestic water, wastewater treatment and keeping your system running well.",
});

export default async function BlogPage() {
  // Hero from the Page Banners module ("blog"); built-in image / heading / subheading where it has none.
  const banner = await getBannerHero("blog");
  const [blog, filters] = await Promise.all([getPosts("blog"), getPostFilters("blog")]);

  return (
    <>
      <PageHero
        compact
        image={banner.image ?? { src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Media" }, { label: "Blog" }]}
        title={banner.heading ?? "The Dubhe blog."}
        description={banner.subheading ?? "Guides and explainers on domestic water, wastewater and keeping your system running well."}
      />
      <PostListing posts={blog} base="/blog" filters={filters} noun={["article", "articles"]} />
      <CtaBanner />
    </>
  );
}
