import type { Metadata } from "next";
import { PostPage, postMetadata, postStaticParams } from "@/components/media/PostPage";

export function generateStaticParams() {
  return postStaticParams("blog");
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  return postMetadata("blog", (await params).slug);
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  return <PostPage kind="blog" slug={(await params).slug} />;
}
