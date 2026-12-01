import { apiRequest } from "@/lib/api/client";

export interface Profile {
  id: string;
  email: string;
  name: string;
  birthday: string | null;
  profileImageKey: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateNameInput {
  name: string;
}

export interface UpdateBirthdayInput {
  birthday: string | null;
}

export const getProfile = () => apiRequest<Profile>("/profile");

export const updateProfileName = (body: UpdateNameInput) =>
  apiRequest<Profile>("/profile/name", { method: "PATCH", body });

export const updateProfileBirthday = (body: UpdateBirthdayInput) =>
  apiRequest<Profile>("/profile/birthday", { method: "PATCH", body });

export interface DeleteAccountInput {
  password: string;
}

/** Permanently deletes the signed-in account. The API clears the session cookie. */
export const deleteAccount = (body: DeleteAccountInput) =>
  apiRequest<void>("/profile", { method: "DELETE", body });
