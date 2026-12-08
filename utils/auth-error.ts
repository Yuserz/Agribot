/**
 * Turns a Supabase auth error into text for the user. Network failures come
 * back as raw platform errors ("fetch failed: java.net.UnknownHostException…"),
 * which mean nothing to a farmer, so they get a plain message instead.
 */
export function friendlyAuthError(message: string): string {
  if (/fetch failed|network request failed|unknownhost|timed? ?out|failed to fetch/i.test(message)) {
    return "Couldn't reach the AgriBot server. Please check your connection and try again.";
  }
  return message;
}
