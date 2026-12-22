"use client";

import { useId, useState, type FormEvent } from "react";
import { EnquiryFields, Field, Select } from "@/components/forms/parts";
import { ENQUIRY_SENT_EVENT } from "@/components/forms/EnquiryModal";
import { enquiryFromForm, EnquiryError, submitEnquiry } from "@/lib/enquiries";
import { preloadRecaptcha } from "@/lib/recaptcha";

const enquiryTypes = ["Domestic water — residential", "Domestic water — commercial", "Wastewater / effluent treatment", "General enquiry"];

/**
 * Contact-page enquiry form. Posts to `POST /enquiries` (the enquiry type becomes
 * the subject); on success it clears and pops up the shared success card.
 */
export function EnquiryForm() {
  const id = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setError(null);
    try {
      await submitEnquiry(enquiryFromForm(new FormData(form)));
      form.reset();
      window.dispatchEvent(new CustomEvent(ENQUIRY_SENT_EVENT));
    } catch (err) {
      setError(err instanceof EnquiryError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} onFocus={preloadRecaptcha} className="relative flex flex-col gap-6">
      <EnquiryFields
        id={id}
        pending={pending}
        error={error}
        before={
          <Field label="Enquiry type" id={`${id}-type`}>
            <Select id={`${id}-type`} name="type" placeholder="Select an enquiry type" options={enquiryTypes} />
          </Field>
        }
      />
    </form>
  );
}
