import { create } from "zustand";
import { User } from "@/types/messenger";
import { storageGet, storageSet, storageRemove } from "@/lib/storage";

interface AuthState {
  currentUser: User | null;
  token: string | null;
  setCurrentUser: (user: User) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: storageGet<User>("ghostchat_user"),
  token: storageGet<string>("ghostchat_token"),

  setCurrentUser: (user) => {
    storageSet("ghostchat_user", user);
    set({ currentUser: user });
  },

  setToken: (token) => {
    storageSet("ghostchat_token", token);
    set({ token });
  },

  logout: () => {
    storageRemove("ghostchat_user");
    storageRemove("ghostchat_token");
    set({ currentUser: null, token: null });
  },
}));
