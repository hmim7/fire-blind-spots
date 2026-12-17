export type PasscodeCheck = "ok" | "wrong" | "not_configured";

async function sha256(value: string): Promise<Uint8Array> {
  const bytes = new TextEncoder().encode(value);
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

/** Compares two strings without leaking, through timing, where they differ. */
export async function passcodesMatch(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/**
 * Decides whether a typed passcode opens the review queue.
 * With no passcode configured, nothing opens it.
 */
export async function checkReviewPasscode(
  candidate: string,
  configured: string | undefined,
): Promise<PasscodeCheck> {
  if (!configured) return "not_configured";
  return (await passcodesMatch(candidate, configured)) ? "ok" : "wrong";
}
