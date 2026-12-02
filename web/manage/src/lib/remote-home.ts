/**
 * The management page only answers this computer, so it loads on another address only through EverClaw's proxy (Remote access on
 * a phone). There the phone panel fits, not the editor: pair this browser with the current PIN and open the home page with the
 * token, the way the Android app hands one over (/#token=...). A browser that already holds a token goes straight home.
 */
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);
const TOKEN_KEY = "pd.token"; // the deck's own storage key (web/deck/src/client.ts)
export const REMOTE_DEVICE_NAME = "EverClaw";

/** True on an address that is not this computer: the page came through a proxy. */
export function isRemoteAddress(hostname: string): boolean {
  return !LOOPBACK.has(hostname.toLowerCase());
}

/** Where to send the browser: home with a fresh token, or home alone when one is stored already. */
export function homeUrl(token: string | null): string {
  return token && /^[0-9a-f]{64}$/.test(token) ? `/#token=${token}` : "/";
}

function storedToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

/** Pairs and leaves for the home page. False (stay on the management page) when this is not a remote load or pairing failed. */
export async function openRemoteHome(): Promise<boolean> {
  if (!isRemoteAddress(location.hostname)) return false;
  try {
    if (!storedToken()) {
      const info = await fetch("/api/pairing", { credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null));
      if (!info?.pin) return false;
      const res = await fetch("/api/pair", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pin: info.pin, name: REMOTE_DEVICE_NAME }),
      });
      const data = res.ok ? await res.json() : null;
      if (!data?.token) return false;
      location.replace(homeUrl(data.token));
      return true;
    }
    location.replace(homeUrl(null));
    return true;
  } catch {
    return false;
  }
}
