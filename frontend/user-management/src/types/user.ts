/**
 * User entity returned by the users API.
 */
export type User = {
  readonly id: string;
  readonly first_name: string;
  readonly last_name: string;
  readonly email: string;
  readonly created_at: string;
  readonly modified_at: string;
};
