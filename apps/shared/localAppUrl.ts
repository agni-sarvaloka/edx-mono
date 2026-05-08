function normalizeBase(url: string): string {
  return url.replace(/\/+$/, "");
}

export function localAppUrl(envValue: string | undefined, port: number, path = ""): string {
  const trimmed = (envValue || "").trim();
  if (trimmed) return `${normalizeBase(trimmed)}${path}`;

  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    const host = hostname || "localhost";
    return `${protocol}//${host}:${port}${path}`;
  }

  return `http://localhost:${port}${path}`;
}
