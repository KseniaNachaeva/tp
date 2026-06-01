// Abstraction over storage. Swap localStorage for electron-store here when Electron is added.

export const storageGet = <T>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const storageSet = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const storageRemove = (key: string): void => {
  localStorage.removeItem(key);
};
