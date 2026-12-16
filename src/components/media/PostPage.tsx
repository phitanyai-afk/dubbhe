import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts, type PostKind } from "@/lib/posts";
import { Article } from "@/components/media/Article";

const SECTIONS: Record<PostKind, { label: string; href: string }> = {
  news: { label: "News & events", href: "/news-events" },
  blog: { label: "Blog", href: "/blog" },
};

/** Cache Components needs at least one param; this one 404s until the collection has posts. */
const PLACEHOLDER = "__no-posts__";

/** `generateStaticParams` for a post collection's `[slug]` route. */
export async function postStaticParams(kind: PostKind) {
  const posts = await getPosts(kind);
  return (posts.length ? posts.map((p) => p.slug) : [PLACEHOLDER]).map((slug) => ({ slug }));
}

/** `generateMetadata` for a post page, from the post and its CMS SEO block. */
export async function postMetadata(kind: PostKind, slug: string): Promise<Metadata> {
  if (slug === PLACEHOLDER) return {};
  const found = await getPost(kind, slug);
  if (!found) return {};

  const { post, seo } = found;
  const description = seo?.description ?? (post.excerpt || undefined);
  const image = seo?.open_graph.image ?? post.image?.src;
  // The API falls back to the post title; only a custom SEO title replaces the layout's suffix.
  const custom = seo?.title && seo.title !== post.title;

  return {
    title: custom ? { absolute: seo.title } : post.title,
    description,
    keywords: seo?.keywords ?? undefined,
    robots: seo?.robots,
    openGraph: {
      type: "article",
      title: seo?.open_graph.title ?? post.title,
      description: seo?.open_graph.description ?? description,
      images: image ? [image] : undefined,
    },
  };
}

/** News story or blog article page: the post, its JSON-LD and the three latest other posts. */
export async function PostPage({ kind, slug }: { kind: PostKind; slug: string }) {
  if (slug === PLACEHOLDER) notFound();

  const [found, all] = await Promise.all([getPost(kind, slug), getPosts(kind)]);
  if (!found) notFound();
  const section = SECTIONS[kind];
  const related = all.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <>
      {found.seo?.json_ld && (
        <script
          type="application/ld+json"
          // Escape "<" so the JSON can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(found.seo.json_ld).replace(/</g, "\\u003c") }}
        />
      )}
      <Article post={found.post} section={section} base={section.href} related={related} />
    </>
  );
}
