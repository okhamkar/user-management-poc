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
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchUsers();
      setUsers(list);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load users.";
      setError(message);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    setPage((currentPage) => {
      const maxPage = Math.max(0, Math.ceil(users.length / rowsPerPage) - 1);
      return Math.min(currentPage, maxPage);
    });
  }, [users.length, rowsPerPage]);

  const totalCount = users.length;

  const paginatedUsers = useMemo(() => {
    const start = page * rowsPerPage;
    return users.slice(start, start + rowsPerPage);
  }, [users, page, rowsPerPage]);

  const addUser = useCallback(async (input: CreateUserPayload) => {
    setError(null);
    try {
      const created = await createUser(input);
      setUsers((prev) => [created, ...prev]);
      setPage(0);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to create user.";
      setError(message);
      throw e;
    }
  }, []);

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

  const deleteUser = useCallback(async (id: string) => {
    setError(null);
    try {
      await deleteUserApi(id);
      setUsers((prev) => prev.filter((row) => row.id !== id));
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to delete user.";
      setError(message);
      throw e;
    }
  }, []);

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
