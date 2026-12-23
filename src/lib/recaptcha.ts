/**
 * Google reCAPTCHA v3 (invisible, score-based) for the enquiry forms. The token is sent as
 * `recaptcha_token` and verified by the API. Off when `NEXT_RECAPTCHA_SITE_KEY` is
 * unset: forms then submit without a token. `next.config.ts` exposes it to the browser.
 */
export const RECAPTCHA_SITE_KEY = process.env.NEXT_RECAPTCHA_SITE_KEY?.trim() || undefined;

type Grecaptcha = {
  ready(cb: () => void): void;
  execute(siteKey: string, options: { action: string }): Promise<string>;
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

let loading: Promise<Grecaptcha> | null = null;

/** Loads Google's script once (on first use, not on page load) and resolves when it is ready. */
function load(siteKey: string): Promise<Grecaptcha> {
  loading ??= new Promise<Grecaptcha>((resolve, reject) => {
    const done = () => window.grecaptcha!.ready(() => resolve(window.grecaptcha!));
    if (window.grecaptcha) return done();
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
    script.async = true;
    script.onload = done;
    script.onerror = () => {
      loading = null; // let a later attempt retry
      script.remove();
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Starts loading reCAPTCHA early (e.g. when a form gets focus) so submitting isn't slowed by it. */
export function preloadRecaptcha(): void {
  if (RECAPTCHA_SITE_KEY) load(RECAPTCHA_SITE_KEY).catch(() => {});
}

/**
 * A fresh token for `action` (tokens are single-use and expire after two minutes, so get one
 * per submission). undefined when reCAPTCHA is off; throws when it can't be loaded or run.
 */
export async function getRecaptchaToken(action: string): Promise<string | undefined> {
  if (!RECAPTCHA_SITE_KEY) return undefined;
  const grecaptcha = await load(RECAPTCHA_SITE_KEY);
  return grecaptcha.execute(RECAPTCHA_SITE_KEY, { action });
}
