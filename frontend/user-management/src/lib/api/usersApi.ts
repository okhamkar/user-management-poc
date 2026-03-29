import { z } from "zod";

import { apiJson, withBearerAuth } from "@/lib/api/http";
import type { User } from "@/types/user";

const userDtoSchema = z.object({
  id: z.string().uuid(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string().email(),
  created_at: z.string(),
  modified_at: z.string(),
});

export type CreateUserPayload = {
  readonly first_name: string;
  readonly last_name: string;
  readonly email: string;
  readonly password: string;
};

export type UpdateUserPayload = {
  readonly id: string;
  readonly first_name: string;
  readonly last_name: string;
  readonly email: string;
};

export async function fetchUsers(): Promise<User[]> {
  const raw = await apiJson<unknown>("/users", {
    method: "GET",
    ...withBearerAuth(),
  });
  const list = z.array(userDtoSchema).parse(raw);
  return list as User[];
}

export async function createUser(payload: CreateUserPayload): Promise<User> {
  const raw = await apiJson<unknown>("/users", {
    method: "POST",
    ...withBearerAuth(),
    body: payload,
  });
  return userDtoSchema.parse(raw) as User;
}

export async function updateUser(
  payload: UpdateUserPayload,
): Promise<User> {
  const { id, ...body } = payload;
  const raw = await apiJson<unknown>(`/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    ...withBearerAuth(),
    body,
  });
  return userDtoSchema.parse(raw) as User;
}

/**
 * Deletes a user. Expects HTTP 200 on success (empty body is fine).
 */
export async function deleteUser(id: string): Promise<void> {
  await apiJson<null>(`/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
    ...withBearerAuth(),
  });
}
