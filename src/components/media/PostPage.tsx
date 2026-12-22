import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts, type PostKind } from "@/lib/posts";
import { Article } from "@/components/media/Article";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoMetadata } from "@/lib/seo";
import { followApiRedirect, unlessRedirected } from "@/lib/redirects";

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
  const found = await unlessRedirected(getPost(kind, slug));
  if (!found) return {};

  const { post, seo } = found;
  return seoMetadata(seo, {
    path: `${SECTIONS[kind].href}/${slug}`,
    contentTitle: post.title,
    title: post.title,
    description: post.excerpt || undefined,
    image: post.image?.src,
    type: "article",
  });
}

/** News story or blog article page: the post, its JSON-LD and the three latest other posts. */
export async function PostPage({ kind, slug }: { kind: PostKind; slug: string }) {
  if (slug === PLACEHOLDER) notFound();

  const [found, all] = await Promise.all([followApiRedirect(getPost(kind, slug)), getPosts(kind)]);
  if (!found) notFound();
  const section = SECTIONS[kind];
  // More posts: same category (news type / blog category) first, then the newest others.
  const others = all.filter((p) => p.slug !== slug);
  const category = found.post.category;
  const related = [...others.filter((p) => category && p.category === category), ...others.filter((p) => !category || p.category !== category)].slice(0, 3);

  return (
    <>
      <JsonLd data={found.seo?.json_ld} />
      <Article post={found.post} section={section} base={section.href} related={related} />
    </>
  );
}
