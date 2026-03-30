"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  createUser,
  deleteUser as deleteUserApi,
  fetchUsers,
  updateUser as patchUser,
  type CreateUserPayload,
  type UpdateUserPayload,
} from "@/lib/api/usersApi";
import type { User } from "@/types/user";

const DEFAULT_ROWS_PER_PAGE = 5;
const ROWS_PER_PAGE_OPTIONS = [5, 10, 25] as const;

export type UsersContextValue = {
  readonly users: readonly User[];
  readonly paginatedUsers: readonly User[];
  readonly totalCount: number;
  readonly page: number;
  readonly rowsPerPage: number;
  readonly rowsPerPageOptions: readonly number[];
  readonly isLoading: boolean;
  readonly error: string | null;
  setPage: (page: number) => void;
  setRowsPerPage: (rows: number) => void;
  refetch: () => Promise<void>;
  addUser: (input: CreateUserPayload) => Promise<void>;
  updateUser: (input: UpdateUserPayload) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  clearError: () => void;
};

const UsersContext = createContext<UsersContextValue | null>(null);

export type UsersProviderProps = {
  readonly children: ReactNode;
};

export function UsersProvider({ children }: UsersProviderProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchUsers({
        page: page + 1,
        limit: rowsPerPage,
      });
      setUsers(result.data);
      setTotalCount(result.meta.total);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load users.";
      setError(message);
      setUsers([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const paginatedUsers = useMemo(() => users, [users]);

  const addUser = useCallback(
    async (input: CreateUserPayload) => {
      setError(null);
      try {
        await createUser(input);
        if (page !== 0) {
          setPage(0);
        } else {
          const result = await fetchUsers({
            page: 1,
            limit: rowsPerPage,
          });
          setUsers(result.data);
          setTotalCount(result.meta.total);
        }
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to create user.";
        setError(message);
        throw e;
      }
    },
    [page, rowsPerPage],
  );

  const updateUserRecord = useCallback(async (input: UpdateUserPayload) => {
    setError(null);
    try {
      const updated = await patchUser(input);
      setUsers((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row)),
      );
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to update user.";
      setError(message);
      throw e;
    }
  }, []);

  const deleteUser = useCallback(
    async (id: string) => {
      setError(null);
      try {
        await deleteUserApi(id);
        const result = await fetchUsers({
          page: page + 1,
          limit: rowsPerPage,
        });
        if (
          result.data.length === 0 &&
          result.meta.total > 0 &&
          page > 0
        ) {
          setPage((p) => Math.max(0, p - 1));
          return;
        }
        setUsers(result.data);
        setTotalCount(result.meta.total);
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Failed to delete user.";
        setError(message);
        throw e;
      }
    },
    [page, rowsPerPage],
  );

  const handleSetRowsPerPage = useCallback((rows: number) => {
    setRowsPerPage(rows);
    setPage(0);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<UsersContextValue>(
    () => ({
      users,
      paginatedUsers,
      totalCount,
      page,
      rowsPerPage,
      rowsPerPageOptions: ROWS_PER_PAGE_OPTIONS,
      isLoading,
      error,
      setPage,
      setRowsPerPage: handleSetRowsPerPage,
      refetch: loadUsers,
      addUser,
      updateUser: updateUserRecord,
      deleteUser,
      clearError,
    }),
    [
      users,
      paginatedUsers,
      totalCount,
      page,
      rowsPerPage,
      isLoading,
      error,
      handleSetRowsPerPage,
      loadUsers,
      addUser,
      updateUserRecord,
      deleteUser,
      clearError,
    ],
  );

  return (
    <UsersContext.Provider value={value}>{children}</UsersContext.Provider>
  );
}

export function useUsersContext(): UsersContextValue {
  const ctx = useContext(UsersContext);
  if (!ctx) {
    throw new Error("useUsersContext must be used within a UsersProvider");
  }
  return ctx;
}
