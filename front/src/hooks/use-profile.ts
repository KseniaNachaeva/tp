import { storageGet, storageRemove, storageSet } from "@/lib/storage";

const STORAGE_KEY = "ghostchat_profile";

export interface SavedProfile {
  displayName?: string;
  description?: string;
  avatarUrl?: string;
}

type AllProfiles = Record<string, SavedProfile>;

const isOldFlatFormat = (raw: unknown): boolean => {
  if (!raw || typeof raw !== "object") return false;
  const keys = Object.keys(raw);
  return keys.includes("displayName") || keys.includes("description") || keys.includes("avatarUrl");
};

const readAll = (): AllProfiles => {
  const raw = storageGet<unknown>(STORAGE_KEY);
  if (isOldFlatFormat(raw)) {
    // Старый формат до per-user хранения — выкидываем, чтобы не показывать
    // данные предыдущего залогиненного пользователя (например, "Оператор").
    storageRemove(STORAGE_KEY);
    return {};
  }
  return (raw as AllProfiles) ?? {};
};

export const loadProfile = (username: string): SavedProfile => {
  if (!username) return {};
  return readAll()[username] ?? {};
};

export const saveProfile = (username: string, data: SavedProfile): void => {
  if (!username) return;
  const all = readAll();
  all[username] = { ...all[username], ...data };
  storageSet(STORAGE_KEY, all);
};
