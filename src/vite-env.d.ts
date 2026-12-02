/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public site URL used for canonical links and the sitemap. */
  readonly VITE_SITE_URL?: string;
  /** Optional form endpoint (e.g. Formspree/Web3Forms) that receives enquiries as JSON. */
  readonly VITE_ENQUIRY_ENDPOINT?: string;
}
