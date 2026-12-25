// What this browser remembers: a random name of its own, and the answers given from it.
// Storage can be switched off (private browsing); then they last until the page is closed.
const memory = new Map<string, string>();

export function recall(key: string): string {
  try {
    return globalThis.localStorage.getItem(key) ?? memory.get(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

export function keep(key: string, value: string): void {
  memory.set(key, value);
  try {
    globalThis.localStorage.setItem(key, value);
  } catch {
    // Kept in memory above.
  }
}

const DEVICE_KEY = "zb-device";

export function deviceId(): string {
  const known = recall(DEVICE_KEY);
  if (/^[a-f0-9]{32}$/u.test(known)) {
    return known;
  }
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const id = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  keep(DEVICE_KEY, id);
  return id;
}
