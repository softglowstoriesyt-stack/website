/** The public address. Change this one line when it moves. */
export const CONTACT_EMAIL = "softglowstoriesyt@gmail.com";

/**
 * Cookieless counts only. Leave the provider empty and nothing is sent.
 * "goatcounter" uses ANALYTICS_TOKEN as the GoatCounter site code.
 * "cloudflare" uses ANALYTICS_TOKEN as the Cloudflare Web Analytics token.
 */
export const ANALYTICS_PROVIDER = "goatcounter" as "" | "goatcounter" | "cloudflare";

/** GoatCounter site code, or the Cloudflare beacon token. Unused while the provider is empty. */
export const ANALYTICS_TOKEN = "softglowstories";

/**
 * New-night notes. The form is omitted until both of these are set.
 * MAILERLITE_FORM_ACTION is the embedded form's POST address.
 */
export const EMAIL_PROVIDER = "mailerlite" as "" | "mailerlite";
export const MAILERLITE_FORM_ACTION =
  "https://assets.mailerlite.com/jsonp/2856062/forms/206309390293140876/subscribe";
/** Google reCAPTCHA v2 checkbox used by this MailerLite form. */
export const MAILERLITE_RECAPTCHA_SITE_KEY = "6Lf1KHQUAAAAAFNKEX1hdSWCS3mRMv4FlFaNslaD";

export function signupEnabled(): boolean {
  return EMAIL_PROVIDER === "mailerlite" && MAILERLITE_FORM_ACTION.trim() !== "";
}

/** Home page “start with these three”. Episode id or slug, in display order. */
export const START_HERE_SLUGS = ["york-coaching-inn", "exeter-bookshop", "plymouth-cabin"];
