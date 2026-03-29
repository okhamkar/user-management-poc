import { BASE_API_ENDPOINT } from "@/config/api";

import { getStoredAuthCredentials } from "@/lib/api/authTokenStore";

export type ApiRequestInit = Omit<RequestInit, "body"> & {
  readonly body?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

function buildUrl(path: string): string {
  const base = BASE_API_ENDPOINT.replace(/\/$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

export async function apiJson<T>(
  path: string,
  init: ApiRequestInit = {},
): Promise<T> {
  const { body, headers: initHeaders, ...rest } = init;
  const headers = new Headers(initHeaders);
  headers.set("Accept", "application/json");

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(buildUrl(path), {
    ...rest,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text.length > 0) {
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof parsed === "object" &&
      parsed !== null &&
      "message" in parsed &&
      typeof (parsed as { message: unknown }).message === "string"
        ? (parsed as { message: string }).message
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, parsed);
  }

  return parsed as T;
}

/**
 * Adds `Authorization: Bearer <access_token>` from the active auth session.
 * Call only for protected routes after the user has logged in.
 */
export function withBearerAuth(init: ApiRequestInit = {}): ApiRequestInit {
  const auth = getStoredAuthCredentials();
  if (!auth) {
    throw new Error("Not authenticated");
  }
  const headers = new Headers(init.headers);
  headers.set(
    "Authorization",
    `${auth.tokenType} ${auth.accessToken}`,
  );
  return { ...init, headers };
}
