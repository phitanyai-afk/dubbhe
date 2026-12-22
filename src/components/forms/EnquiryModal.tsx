"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { enquirySubjects } from "@/lib/content";
import { Button } from "@/components/ui/Button";
import { EnquiryFields, FlipCard, Select, SuccessCard } from "@/components/forms/parts";
import { enquiryFromForm, EnquiryError, submitEnquiry } from "@/lib/enquiries";
import { preloadRecaptcha } from "@/lib/recaptcha";

/** Fired by the contact-page form so the same success card pops up there. */
export const ENQUIRY_SENT_EVENT = "dm:enquiry-sent";
/** Lenis listens for this to pause page scrolling behind the dialog. */
export const MODAL_EVENT = "dm:modal";

type View = "closed" | "form" | "success";

/**
 * Site-wide enquiry pop-up. Any link or button carrying `data-enquire` opens it
 * instead of navigating (its `href`, usually /contact, stays as the no-JS fallback);
 * a non-empty value preselects "Enquire about", e.g. `data-enquire="Tusker Gold"`.
 *
 * Submits to `POST /enquiries` (a product choice is sent as a product enquiry)
 * and flips the card to the success face once the API accepts it.
 */
export function EnquiryModal() {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [view, setView] = useState<View>("closed");
  const [subject, setSubject] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = useCallback((next: Exclude<View, "closed">, preset = "") => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    formRef.current?.reset();
    setError(null);
    setSubject((enquirySubjects as readonly string[]).includes(preset) ? preset : "");
    setView(next);
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add("modal-open");
    window.dispatchEvent(new CustomEvent(MODAL_EVENT, { detail: { open: true } }));
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    // Capture phase, so this runs before Next.js <Link> handles the click.
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const trigger = (e.target as Element | null)?.closest<HTMLElement>("[data-enquire]");
      if (!trigger) return;
      e.preventDefault();
      open("form", trigger.dataset.enquire);
    }
    function onSent() {
      open("success");
    }
    document.addEventListener("click", onClick, true);
    window.addEventListener(ENQUIRY_SENT_EVENT, onSent);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(ENQUIRY_SENT_EVENT, onSent);
    };
  }, [open]);

  function onClose() {
    setView("closed");
    document.documentElement.classList.remove("modal-open");
    window.dispatchEvent(new CustomEvent(MODAL_EVENT, { detail: { open: false } }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await submitEnquiry(enquiryFromForm(new FormData(e.currentTarget)));
      setView("success");
    } catch (err) {
      setError(err instanceof EnquiryError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const titleId = `${id}-title`;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // Clicking the backdrop (the dialog element itself, outside the card) closes it.
      onClick={(e) => e.target === e.currentTarget && close()}
      aria-labelledby={titleId}
      data-lenis-prevent
      className="enquiry-dialog m-auto max-h-[calc(100dvh-32px)] w-[min(640px,calc(100vw-32px))] overflow-x-hidden overflow-y-auto overscroll-contain bg-transparent p-0 text-ink"
    >
      <FlipCard
        flipped={view === "success"}
        front={
          <div className="relative rounded-3xl bg-white p-6 sm:p-12">
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full text-black/55 transition-colors hover:bg-black/5 hover:text-ink sm:top-5 sm:right-5"
            >
              <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
            <form ref={formRef} onSubmit={onSubmit} onFocus={preloadRecaptcha} className="relative flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="font-sans text-sm leading-6 font-semibold tracking-[1.5px] text-brand uppercase">Get in touch</p>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <h2 id={view === "success" ? undefined : titleId} className="font-display text-[clamp(2rem,1.6rem+1.2vw,2.5rem)] leading-tight font-normal">
                    <label htmlFor={`${id}-subject`}>Enquire about</label>
                  </h2>
                  <Select
                    id={`${id}-subject`}
                    name="subject"
                    placeholder="Select an enquiry type"
                    options={enquirySubjects}
                    value={subject}
                    onChange={setSubject}
                    className="sm:w-[270px]"
                  />
                </div>
              </div>
              <EnquiryFields id={id} pending={pending} error={error} />
            </form>
          </div>
        }
        back={
          <SuccessCard titleId={view === "success" ? titleId : undefined}>
            <Button variant="dark" href="/products" onClick={close}>
              Our Services
            </Button>
            <button
              type="button"
              onClick={close}
              className="rounded-3xl border border-ink px-5 py-3 font-sans text-base leading-6 font-bold transition-colors hover:bg-ink hover:text-white"
            >
              Close
            </button>
          </SuccessCard>
        }
      />
    </dialog>
  );
}
