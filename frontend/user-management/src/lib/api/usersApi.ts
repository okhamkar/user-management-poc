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

const paginatedUsersResponseSchema = z.object({
  count: z.number(),
  data: z.array(userDtoSchema),
  meta: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export type PaginatedUsersResponse = {
  readonly count: number;
  readonly data: User[];
  readonly meta: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
    readonly totalPages: number;
  };
};

export type FetchUsersParams = {
  /** 1-based page index (matches API). */
  readonly page: number;
  readonly limit: number;
};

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

export async function fetchUsers(
  params: FetchUsersParams,
): Promise<PaginatedUsersResponse> {
  const search = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  const raw = await apiJson<unknown>(`/users?${search.toString()}`, {
    method: "GET",
    ...withBearerAuth(),
  });
  const parsed = paginatedUsersResponseSchema.parse(raw);
  return {
    count: parsed.count,
    data: parsed.data as User[],
    meta: parsed.meta,
  };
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
