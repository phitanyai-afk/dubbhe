import clsx from "clsx";

/**
 * Renders rich-text HTML from the CMS. The API sanitises these fields
 * (see its OpenAPI spec), so they are rendered as-is.
 */
export function RichText({ html, className }: { html: string; className?: string }) {
  return (
    <div
      data-reveal
      className={clsx(
        "flex flex-col gap-4 font-sans text-base leading-6 font-light md:text-lg",
        "[&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_strong]:font-semibold",
        "[&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-normal [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-normal",
        "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li+li]:mt-1",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
