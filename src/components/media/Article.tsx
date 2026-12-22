import Image from "next/image";
import { formatDate, type Post } from "@/lib/media";
import { getSiteSettings } from "@/lib/settings";
import { PageHero } from "@/components/inner/PageHero";
import { CtaBanner } from "@/components/inner/CtaBanner";
import { PostCard } from "@/components/media/PostCard";
import { RichText } from "@/components/ui/RichText";
import { SocialIcon } from "@/components/ui/SocialLinks";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dubhemerak.com";

function shareLinks(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    { name: "facebook" as const, label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "x" as const, label: "X", href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { name: "linkedin" as const, label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
}

/** Detail template shared by news/events and blog posts. */
export async function Article({ post, section, base, related }: { post: Post; section: { label: string; href: string }; base: string; related: Post[] }) {
  const { socials } = await getSiteSettings();
  const url = `${site}${base}/${post.slug}`;
  const meta = (post.event ? [post.category, post.event.when, post.event.city] : [post.category, formatDate(post.date), post.readTime])
    .filter(Boolean)
    .join("  ·  ");
  const body = post.body ?? [];
  // Contents: the CMS article's headings, or the headings of a hand-written body.
  const toc = post.html
    ? (post.toc ?? [])
    : body.flatMap((b, i) => (b.heading ? [{ id: `s-${i}`, text: b.heading, level: 2 as const }] : []));
  // Only the event details the admin filled in.
  const eventDetails = post.event
    ? ([
        ["Date", post.event.when],
        ["Venue", post.event.venue],
        ["Stand", post.event.stand],
        ["Timings", post.event.timings],
      ] as [string, string | undefined][]).filter((d): d is [string, string] => !!d[1])
    : [];

  return (
    <>
      <PageHero
        image={post.image && { src: post.image.src, alt: "", position: post.image.position }}
        crumbs={[{ label: "Home", href: "/" }, { label: "Media" }, { label: section.label, href: section.href }, { label: post.title }]}
        title={post.title}
        description={meta}
      />

      <section aria-label="Article" className="bg-white">
        <Reveal className="container-x grid gap-12 py-16 md:py-20 lg:grid-cols-[760fr_520fr] lg:gap-20">
          <article className="flex flex-col gap-6">
            {/* Blog byline: the CMS author (photo, name, role), or the team byline until one is set. */}
            {post.readTime && (
              <div data-reveal className="flex items-center gap-3.5 border-b border-black/10 pb-6">
                {post.author?.photo ? (
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-mist">
                    <Image src={post.author.photo} alt="" fill sizes="48px" className="object-cover object-[50%_25%]" />
                  </span>
                ) : (
                  <span aria-hidden className="size-12 shrink-0 rounded-full bg-mist" />
                )}
                <p className="flex flex-col">
                  <span className="font-sans text-base leading-6 font-semibold">{post.author?.name ?? "Dubhe engineering team"}</span>
                  {(post.author ? post.author.role : "Water treatment specialists") && (
                    <span className="font-sans text-sm leading-5 text-black/55">
                      {post.author ? post.author.role : "Water treatment specialists"}
                    </span>
                  )}
                </p>
              </div>
            )}
            {post.lead && (
              <p data-reveal className="font-display text-[clamp(1.375rem,1.1rem+0.8vw,1.625rem)] leading-[1.45] font-light">
                {post.lead}
              </p>
            )}
            {post.html && (
              <RichText
                html={post.html}
                className="gap-5 text-black/80 md:leading-[30px] [&_blockquote]:border-l-[3px] [&_blockquote]:border-brand [&_blockquote]:pl-7 [&_h2,&_h3,&_h4]:scroll-mt-28"
              />
            )}
            {body.map((b, i) => (
              <div key={i} className="flex flex-col gap-5">
                {i === 1 && post.figure && (
                  <figure data-reveal className="flex flex-col gap-2.5 py-2">
                    <div className="relative aspect-[760/440] overflow-hidden bg-mist">
                      <Image src={post.figure.src} alt="" fill sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
                    </div>
                    <figcaption className="font-sans text-sm leading-5 text-black/55">{post.figure.caption}</figcaption>
                  </figure>
                )}
                {b.heading && (
                  <h2 id={`s-${i}`} data-reveal className="scroll-mt-28 font-display text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] leading-tight font-normal">
                    {b.heading}
                  </h2>
                )}
                {b.paragraphs.map((t) => (
                  <p key={t} data-reveal className="font-sans text-lg leading-[30px] font-light text-black/80">
                    {t}
                  </p>
                ))}
              </div>
            ))}
            {post.quote && (
              <blockquote data-reveal className="mt-2 flex flex-col gap-3 border-l-[3px] border-brand pl-7">
                <p className="font-display text-[clamp(1.375rem,1.1rem+0.8vw,1.75rem)] leading-[1.4] font-light">&ldquo;{post.quote.text}&rdquo;</p>
                <footer className="font-sans text-sm leading-5 text-black/55">— {post.quote.by}</footer>
              </blockquote>
            )}
          </article>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
            {/* Events: their details (hidden until the admin fills some in). Other posts: the contents list. */}
            {post.event ? (
              eventDetails.length > 0 && (
                <div data-reveal className="flex flex-col gap-4 bg-mist p-8">
                  <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">Event details</p>
                  {eventDetails.map(([k, v]) => (
                    <div key={k} className="flex flex-col gap-0.5">
                      <span className="font-sans text-[13px] leading-[18px] text-black/55">{k}</span>
                      <span className="font-display text-lg leading-[26px]">{v}</span>
                    </div>
                  ))}
                  {post.event.tickets && (
                    <Button
                      variant="dark"
                      href={post.event.tickets}
                      {...(post.event.tickets.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                      className="mt-2 w-fit"
                    >
                      Book tickets
                    </Button>
                  )}
                </div>
              )
            ) : (
              toc.length > 0 && (
                <nav data-reveal aria-label="In this article" className="flex flex-col gap-3 bg-mist p-8">
                  <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">In this article</p>
                  <ol className="flex flex-col gap-2.5">
                    {toc.map((h) => (
                      <li key={h.id} className={h.level === 3 ? "pl-4" : h.level === 4 ? "pl-8" : undefined}>
                        <a
                          href={`#${h.id}`}
                          className={
                            h.level === 2
                              ? "font-display text-lg leading-[26px] hover:text-brand"
                              : "font-sans text-base leading-6 font-light text-black/75 hover:text-brand"
                          }
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                  <Button variant="dark" href="/contact" data-enquire="" className="mt-3 w-fit">
                    Talk to an expert
                  </Button>
                </nav>
              )
            )}
            <div data-reveal className="flex flex-col gap-3">
              <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">Share</p>
              <ul className="flex gap-2">
                {shareLinks(url, post.title).map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Share on ${s.label}`}
                      className="flex size-10 items-center justify-center rounded-full border border-black/15 transition-colors hover:border-ink hover:bg-ink hover:text-white"
                    >
                      <SocialIcon name={s.name} className="size-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
              {socials.length > 0 && <p className="sr-only">Follow us on {socials.map((s) => s.label).join(", ")}.</p>}
            </div>
          </aside>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-mist">
          <Reveal className="container-x flex flex-col gap-12 py-16 md:py-24 lg:py-[120px]">
            <SectionHeading id="related-title" eyebrow={post.readTime ? "Keep reading" : "More from Dubhe"} title={post.readTime ? ["Related", "articles."] : ["Related", "stories."]} />
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug} data-reveal>
                  <PostCard post={p} href={`${base}/${p.slug}`} />
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <CtaBanner />
    </>
  );
}
