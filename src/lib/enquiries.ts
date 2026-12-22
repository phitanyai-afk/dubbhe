import { api, ApiError } from "@/lib/api";
import { productLines } from "@/lib/content";
import { getRecaptchaToken } from "@/lib/recaptcha";

/** `POST /enquiries` body (see the API's OpenAPI spec at /docs). */
export type EnquiryRequest = {
  type: "contact" | "product";
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  subject?: string | null;
  /** Required when type is `contact`. */
  message?: string | null;
  /** Slug of a published product; required when type is `product`. */
  product?: string | null;
  page_url?: string | null;
  /** Honeypot: must be sent empty. */
  website?: string | null;
  /** Google reCAPTCHA v3 token; required when reCAPTCHA is enabled on the server. */
  recaptcha_token?: string | null;
};

const productSlugByName = new Map(productLines.flatMap((l) => l.products).map((p) => [p.name, p.slug]));

const str = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
};

/**
 * Builds the API body from an enquiry form. The form's "Enquire about" / "Enquiry
 * type" choice becomes the subject; a product choice also makes it a product
 * enquiry. The API has no location field, so location heads the message.
 */
export function enquiryFromForm(form: FormData): EnquiryRequest {
  const subject = str(form, "subject") || str(form, "type");
  const location = str(form, "location");
  const message = str(form, "message");
  const product = productSlugByName.get(subject);

  return {
    type: product ? "product" : "contact",
    product: product ?? null,
    name: str(form, "name"),
    email: str(form, "email"),
    phone: str(form, "phone") || null,
    subject: subject || null,
    message: location ? `Location: ${location}\n\n${message}` : message,
    page_url: window.location.href,
    website: str(form, "website"),
  };
}

/**
 * Sends an enquiry with a fresh reCAPTCHA token (when reCAPTCHA is on). Throws `EnquiryError`
 * with a message fit to show the visitor.
 */
export async function submitEnquiry(body: EnquiryRequest): Promise<void> {
  let token: string | undefined;
  try {
    token = await getRecaptchaToken("enquiry");
  } catch {
    throw new EnquiryError(
      "We couldn't run our spam check. Please allow content from google.com (an ad or script blocker may be stopping it) and try again.",
    );
  }
  try {
    await api("enquiries", { method: "POST", body: { ...body, recaptcha_token: token ?? null } });
  } catch (err) {
    // A product the CMS hasn't published is rejected; send it as a general enquiry instead.
    if (body.type === "product" && err instanceof ApiError && err.status === 422 && "product" in errorsOf(err)) {
      return submitEnquiry({ ...body, type: "contact", product: null });
    }
    throw new EnquiryError(messageFor(err));
  }
}

export class EnquiryError extends Error {}

function errorsOf(err: ApiError): Record<string, string[]> {
  const data = err.data as { errors?: Record<string, string[]> } | null;
  return data?.errors ?? {};
}

function messageFor(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 422) {
      const messages = Object.values(errorsOf(err)).flat();
      if (messages.length) return messages.join(" ");
    }
    if (err.status === 429) return "Too many enquiries from this connection. Please wait a minute and try again.";
    const message = (err.data as { message?: string } | null)?.message;
    if (message && err.status < 500) return message;
  }
  return "We couldn't send your enquiry. Please check your connection and try again.";
}
