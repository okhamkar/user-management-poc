import { z } from "zod";

import { apiJson } from "@/lib/api/http";

const loginResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  first_name: z.string(),
  last_name: z.string(),
});

export type LoginPayload = {
  readonly email: string;
  readonly password: string;
};

export type LoginResponse = z.infer<typeof loginResponseSchema>;

export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const raw = await apiJson<unknown>("/auth/login", {
    method: "POST",
    body: payload,
  });
  return loginResponseSchema.parse(raw);
}
