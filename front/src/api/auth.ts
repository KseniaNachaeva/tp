import { User } from "@/types/messenger";
import { currentUser } from "@/data/mockData";
import { apiClient } from "./client";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

interface LoginResponse {
  token: string;
}

// То, что реально приходит с бэка /api/users/me: без поля id,
// т.к. в БД username является PK и отдельного id нет.
type UserPayload = Omit<User, "id">;

export const login = async (username: string, password: string): Promise<LoginResponse> => {
  if (USE_MOCK) {
    return Promise.resolve({ token: "mock-jwt-token" });
  }
  return (await apiClient.post<LoginResponse>("/api/auth/login", { username, password })).data;
};

export const fetchMe = async (): Promise<User> => {
  if (USE_MOCK) {
    return Promise.resolve(currentUser);
  }
  const { data } = await apiClient.get<UserPayload>("/api/users/me");
  // username выступает в роли идентификатора:
  return { ...data, id: data.username };
};

export const logout = async (): Promise<void> => {
  // TODO: await apiClient.post("/api/auth/logout");
};
