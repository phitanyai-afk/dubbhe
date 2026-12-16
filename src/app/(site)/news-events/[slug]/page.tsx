import type { Metadata } from "next";
import { PostPage, postMetadata, postStaticParams } from "@/components/media/PostPage";

export function generateStaticParams() {
  return postStaticParams("news");
}

export async function generateMetadata({ params }: PageProps<"/news-events/[slug]">): Promise<Metadata> {
  return postMetadata("news", (await params).slug);
}

export default async function Page({ params }: PageProps<"/news-events/[slug]">) {
  return <PostPage kind="news" slug={(await params).slug} />;
}
