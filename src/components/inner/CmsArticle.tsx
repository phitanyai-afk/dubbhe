import type { ReactNode } from "react";
import { withHeadingAnchors } from "@/lib/toc";
import { RichText } from "@/components/ui/RichText";

/** Quotes and tables in CMS HTML; wide tables scroll sideways. */
export const cmsBlockStyles =
  "[&_blockquote]:border-l-[3px] [&_blockquote]:border-brand [&_blockquote]:pl-7 [&_table]:block [&_table]:overflow-x-auto [&_table]:text-left [&_table]:text-sm [&_table]:leading-5 [&_td]:min-w-28 [&_td]:border-b [&_td]:border-black/8 [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top [&_th]:border-b [&_th]:border-black/15 [&_th]:py-3 [&_th]:pr-4 [&_th]:font-semibold";

/**
 * Body of a CMS page (custom pages, legal pages): its rich text at a readable width, with a
 * sticky "On this page" list on desktop once there are a few sections.
 */
export function CmsArticle({ content, children }: { content: string; children?: ReactNode }) {
  const { html, toc } = withHeadingAnchors(content);
  // A contents list only helps once there are a few sections.
  const contents = toc.filter((h) => h.level === 2);
  const showContents = contents.length >= 2;

  return (
    <section className="bg-white">
      <div className={showContents ? "container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[280px_1fr] lg:gap-24" : "container-x py-16 md:py-24"}>
        {showContents && (
          <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-sans text-xs leading-4 font-semibold tracking-[1.5px] text-brand uppercase">On this page</p>
            <ol className="mt-4 flex flex-col gap-2.5 border-l border-black/10">
              {contents.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="-ml-px block border-l border-transparent pl-4 font-sans text-sm leading-5 text-black/65 hover:border-brand hover:text-ink">
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="min-w-0 max-w-[760px]">
          <RichText
            html={html}
            className={`gap-5 text-black/80 md:leading-[30px] [&_h2,&_h3,&_h4]:scroll-mt-28 ${cmsBlockStyles}`}
          />
          {children}
        </div>
      </div>
    </section>
  );
}
