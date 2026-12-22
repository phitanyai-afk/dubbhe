"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import clsx from "clsx";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha";

export const input =
  "w-full rounded-lg border border-black/15 bg-white px-4 font-sans text-base leading-6 font-light text-black placeholder:text-black/40 transition-colors outline-none hover:border-black/30 focus:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function Field({ label, id, children, className, optional }: { label: string; id: string; children: ReactNode; className?: string; optional?: boolean }) {
  return (
    <div className={clsx("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="font-sans text-sm leading-5 font-medium">
        {label}
        {optional && <span className="font-normal text-black/45"> (optional)</span>}
      </label>
      {children}
    </div>
  );
}

export function Select({
  id,
  name,
  placeholder,
  options,
  required = true,
  value,
  onChange,
  className,
}: {
  id: string;
  name: string;
  placeholder: string;
  options: readonly string[];
  required?: boolean;
  /** Controlled value (the pop-up presets it from the button that opened it). */
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={clsx("relative", className)}>
      <select
        id={id}
        name={name}
        required={required}
        {...(onChange ? { value: value ?? "", onChange: (e) => onChange(e.target.value) } : { defaultValue: "" })}
        className={clsx(input, "h-14 appearance-none pr-12 invalid:text-black/40")}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="text-black">
            {o}
          </option>
        ))}
      </select>
      <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2">
        <path d="M5 7.5L10 12.5L15 7.5" stroke="#191818" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Required consent checkbox linking to the Terms and Privacy pages, plus the privacy notice line from the audit. */
export function Consent({ id }: { id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex items-start gap-3 font-sans text-sm leading-5 text-black/75">
        <input id={id} name="consent" type="checkbox" required className="mt-0.5 size-[18px] shrink-0 accent-brand" />
        <span>
          I agree to the{" "}
          <Link href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline underline-offset-2 hover:text-brand">
            Terms of Use
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline underline-offset-2 hover:text-brand">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      <p className="pl-[30px] font-sans text-xs leading-4 text-black/50">We use these details only to answer your request.</p>
      {/* Required by Google when its reCAPTCHA badge is hidden (see globals.css). */}
      {RECAPTCHA_SITE_KEY && (
        <p className="pl-[30px] font-sans text-xs leading-4 text-black/50">
          This site is protected by reCAPTCHA and the Google{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="group inline-flex items-center gap-2 rounded-3xl bg-black py-3 pr-3 pl-5 font-sans text-base leading-6 font-bold text-white transition-[background-color,scale,opacity] duration-300 hover:bg-ink/85 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
    >
      {children}
      <span className="flex rounded-xl bg-white p-1 text-ink transition-transform duration-300 group-hover:translate-x-0.5">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M3 8h9m0 0L8.5 4.5M12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

/**
 * Wraps a form and its success card. Submitting flips the card over to reveal
 * the confirmation on the back face; "Start over" flips it back.
 */
export function FlipCard({ flipped, front, back }: { flipped: boolean; front: ReactNode; back: ReactNode }) {
  const backRef = useRef<HTMLDivElement>(null);

  // Move focus to the success message so screen readers announce it.
  useEffect(() => {
    if (flipped) backRef.current?.focus({ preventScroll: true });
  }, [flipped]);

  return (
    <div className="flip-card" data-flipped={flipped}>
      <div className="flip-inner">
        <div className="flip-front" aria-hidden={flipped} inert={flipped}>
          {front}
        </div>
        <div ref={backRef} tabIndex={-1} className="flip-back outline-none" aria-hidden={!flipped} inert={!flipped} role="status">
          {back}
        </div>
      </div>
    </div>
  );
}

/** Confirmation card shown after an enquiry is sent: badge, "Done", thanks and two actions. */
export function SuccessCard({ titleId, children }: { titleId?: string; children?: ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 rounded-3xl bg-white px-6 py-12 text-center sm:px-12 sm:py-16">
      <svg aria-hidden width="120" height="120" viewBox="0 0 120 120" fill="none" className="success-badge size-24 sm:size-[120px]">
        <path
          d="M82.19 14.7c-2.2.11-4.37-.79-5.84-2.42C72.32 7.81 66.49 5 60 5s-12.32 2.81-16.35 7.27c-1.47 1.64-3.64 2.54-5.84 2.43-6-.31-12.11 1.83-16.7 6.41-4.59 4.59-6.73 10.7-6.41 16.7.11 2.2-.79 4.37-2.42 5.84C7.81 47.68 5 53.51 5 60s2.81 12.32 7.27 16.35c1.64 1.47 2.54 3.64 2.43 5.84-.31 6 1.83 12.11 6.41 16.7 4.59 4.59 10.7 6.72 16.7 6.41 2.2-.11 4.37.79 5.84 2.42C47.68 112.19 53.51 115 60 115s12.32-2.81 16.35-7.27c1.47-1.64 3.64-2.54 5.84-2.42 6 .31 12.11-1.83 16.7-6.41 4.59-4.59 6.73-10.7 6.41-16.7-.11-2.2.79-4.37 2.42-5.84C112.19 72.32 115 66.49 115 60s-2.81-12.32-7.27-16.35c-1.64-1.47-2.54-3.64-2.42-5.84.31-6-1.83-12.11-6.41-16.7-4.59-4.59-10.7-6.73-16.7-6.41Z"
          fill="#0BE093"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M76.75 47.73c1.48 1.11 1.67 3.08.43 4.4L59.49 70.89c-.65.69-1.59 1.09-2.6 1.11-1 .02-1.97-.35-2.65-1.01L43.93 60.99c-1.31-1.27-1.22-3.25.2-4.42 1.42-1.17 3.64-1.09 4.95.18l7.62 7.39 15.12-16.04c1.25-1.32 3.45-1.49 4.93-.37Z"
          fill="#fff"
        />
      </svg>
      <div className="flex flex-col items-center gap-3">
        <p className="font-sans text-sm leading-6 font-semibold tracking-[1.5px] text-brand uppercase">Done</p>
        <p id={titleId} className="font-display text-[clamp(2rem,1.6rem+1.2vw,2.5rem)] leading-tight font-normal">
          Thank you!
        </p>
        <p className="max-w-[544px] font-sans text-base leading-6 text-black sm:text-lg">
          We&apos;ve received your message. Our service team will reply within one business day.
        </p>
      </div>
      {children && <div className="flex flex-wrap justify-center gap-4 sm:gap-6">{children}</div>}
    </div>
  );
}

/**
 * The fields shared by the contact-page form and the enquiry pop-up:
 * name, location, email, phone, message and the consent checkbox.
 * `before` renders between the contact details and the message (the contact page's enquiry type).
 * `pending` disables the submit button while sending; `error` shows above it.
 */
export function EnquiryFields({ id, before, pending, error }: { id: string; before?: ReactNode; pending?: boolean; error?: string | null }) {
  return (
    <>
      {/* Honeypot for bots: hidden from people and assistive tech; the API rejects it if filled. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" id={`${id}-name`}>
          <input id={`${id}-name`} name="name" required autoComplete="name" placeholder="Your full name" className={clsx(input, "h-14")} />
        </Field>
        <Field label="Location" id={`${id}-location`}>
          <input id={`${id}-location`} name="location" required autoComplete="address-level2" placeholder="Town, city or pincode" className={clsx(input, "h-14")} />
        </Field>
        <Field label="Email" id={`${id}-email`}>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" placeholder="name@company.com" className={clsx(input, "h-14")} />
        </Field>
        <Field label="Phone" id={`${id}-phone`}>
          <input id={`${id}-phone`} name="phone" type="tel" required autoComplete="tel" placeholder="+91" className={clsx(input, "h-14")} />
        </Field>
      </div>
      {before}
      <Field label="Message" id={`${id}-message`}>
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={4}
          placeholder="Tell us about the site, daily water use and what you're trying to solve."
          className={clsx(input, "min-h-[120px] resize-y py-4")}
        />
      </Field>
      <Consent id={`${id}-consent`} />
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 font-sans text-sm leading-5 text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SubmitButton pending={pending}>{pending ? "Sending…" : "Send enquiry"}</SubmitButton>
        <p className="font-sans text-sm leading-5 text-black/55">We reply within one business day.</p>
      </div>
    </>
  );
}
