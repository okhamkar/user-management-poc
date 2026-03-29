/**
 * Allows API helpers to read the current session without importing React.
 * The auth provider registers the active getter after login / session restore.
 */
export type StoredAuthCredentials = {
  readonly accessToken: string;
  readonly tokenType: string;
};

let getAuthCredentials: () => StoredAuthCredentials | null = () => null;

export function setAuthCredentialsGetter(
  fn: () => StoredAuthCredentials | null,
): void {
  getAuthCredentials = fn;
}

export function getStoredAuthCredentials(): StoredAuthCredentials | null {
  return getAuthCredentials();
}
