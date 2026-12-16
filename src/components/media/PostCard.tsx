import Image from "next/image";
import Link from "next/link";
import { formatDate, type Post } from "@/lib/media";
import { MediaFrame } from "@/components/motion/MediaFrame";

/** Listing card: photo, category + date, title, excerpt, read-more. */
export function PostCard({ post, href }: { post: Post; href: string }) {
  return (
    <Link href={href} className="group flex h-full flex-col border border-black/8 bg-white transition-shadow duration-500 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)]">
      <MediaFrame parallax={false} className="aspect-[432/288] bg-mist">
        {post.image && (
          <Image
            src={post.image.src}
            alt={post.image.alt}
            fill
            sizes="(min-width: 1024px) 432px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
            style={{ objectPosition: post.image.position ?? "50% 50%" }}
          />
        )}
      </MediaFrame>
      <div className="flex flex-1 flex-col gap-3 p-7">
        <p className="flex items-center gap-3 font-sans text-xs leading-4">
          {post.category && <span className="font-semibold tracking-[1.5px] text-brand uppercase">{post.category}</span>}
          <time dateTime={post.date} className="text-sm text-black/50">
            {post.event ? post.event.when : formatDate(post.date)}
          </time>
        </p>
        <h3 className="font-display text-[22px] leading-[30px] font-normal">{post.title}</h3>
        {post.excerpt && <p className="font-sans text-base leading-6 font-light text-black/75">{post.excerpt}</p>}
        <span className="mt-auto pt-2 font-sans text-sm leading-5 font-bold">
          {post.readTime ? "Read article" : "Read more"} <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}
