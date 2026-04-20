export function getAppUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_APP_URL is not set. Add it to .env.local (local) and Vercel project env vars (preview/production).",
    );
  }
  return url;
}
