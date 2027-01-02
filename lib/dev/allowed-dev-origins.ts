/** Hosts that may open the Next dev server from another origin. */
export function parseAllowedDevOrigins(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}
