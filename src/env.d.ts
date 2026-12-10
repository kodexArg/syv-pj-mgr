declare module 'cloudflare:workers' {
  export const env: {
    BACKEND?: { fetch: typeof fetch };
  };
}
