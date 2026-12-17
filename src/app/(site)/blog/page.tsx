import type { Metadata } from "next";
import { getPosts } from "@/lib/posts";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { PostListing } from "@/components/media/PostListing";
import { staticMetadata } from "@/lib/seo";

export const metadata: Metadata = staticMetadata("/blog", {
  title: "Blog",
  description: "Guides and explainers on domestic water, wastewater treatment and keeping your system running well.",
});

export default async function BlogPage() {
  const blog = await getPosts("blog");

  return (
    <>
      <PageHero
        compact
        image={{ src: "/images/pages/technology-banner.webp", alt: "", position: "60% 50%" }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Media" }, { label: "Blog" }]}
        title="The Dubhe blog."
        description="Guides and explainers on domestic water, wastewater and keeping your system running well."
      />
      <PostListing posts={blog} base="/blog" filters={[]} noun={["article", "articles"]} />
      <CtaBanner />
    </>
  );
}
