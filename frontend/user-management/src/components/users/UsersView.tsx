"use client";

import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TablePagination from "@mui/material/TablePagination";
import Typography from "@mui/material/Typography";
import { useCallback, useState, type ChangeEvent } from "react";

import { useAuth } from "@/context/auth/AuthContext";
import { useUsersContext } from "@/context/users/UsersContext";
import type {
  UserCreateFormValues,
  UserEditFormValues,
  UserFormSubmitValues,
} from "@/lib/validation/userFormSchema";
import type { User } from "@/types/user";

import { DeleteUserDialog } from "./DeleteUserDialog";
import { UserFormDialog } from "./UserFormDialog";
import { UserTable } from "./UserTable";

type DialogState =
  | { readonly mode: "closed" }
  | { readonly mode: "create" }
  | { readonly mode: "edit"; readonly user: User };

export function UsersView() {
  const { user: authUser, logout } = useAuth();
  const {
    paginatedUsers,
    totalCount,
    page,
    rowsPerPage,
    rowsPerPageOptions,
    setPage,
    setRowsPerPage,
    addUser,
    updateUser,
    deleteUser,
    isLoading,
    error,
    refetch,
    clearError,
  } = useUsersContext();

  const [dialog, setDialog] = useState<DialogState>({ mode: "closed" });
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const handleOpenCreate = useCallback(() => {
    clearError();
    setDialog({ mode: "create" });
  }, [clearError]);

  const handleOpenEdit = useCallback(
    (user: User) => {
      clearError();
      setDialog({ mode: "edit", user });
    },
    [clearError],
  );

  const handleCloseDialog = useCallback(() => {
    setDialog({ mode: "closed" });
  }, []);

  const handleRequestDelete = useCallback(
    (user: User) => {
      clearError();
      setDialog((prev) => {
        if (prev.mode === "edit" && prev.user.id === user.id) {
          return { mode: "closed" };
        }
        return prev;
      });
      setUserToDelete(user);
    },
    [clearError],
  );

  const handleCloseDeleteDialog = useCallback(() => {
    if (!deleteSubmitting) {
      setUserToDelete(null);
    }
  }, [deleteSubmitting]);

  const handleConfirmDelete = useCallback(async () => {
    if (!userToDelete) {
      return;
    }
    setDeleteSubmitting(true);
    try {
      await deleteUser(userToDelete.id);
      setUserToDelete(null);
    } finally {
      setDeleteSubmitting(false);
    }
  }, [userToDelete, deleteUser]);

  const handleFormSubmit = useCallback(
    async (values: UserFormSubmitValues) => {
      if (dialog.mode === "create") {
        const payload = values as UserCreateFormValues;
        await addUser({
          first_name: payload.first_name,
          last_name: payload.last_name,
          email: payload.email,
          password: payload.password,
        });
        return;
      }
      if (dialog.mode === "edit") {
        const payload = values as UserEditFormValues;
        await updateUser({
          id: dialog.user.id,
          first_name: payload.first_name,
          last_name: payload.last_name,
          email: payload.email,
        });
      }
    },
    [addUser, dialog, updateUser],
  );

  const handleChangePage = useCallback(
    (_event: unknown, newPage: number) => {
      setPage(newPage);
    },
    [setPage],
  );

  const handleChangeRowsPerPage = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setRowsPerPage(parseInt(event.target.value, 10));
    },
    [setRowsPerPage],
  );

  const rangeStart = totalCount === 0 ? 0 : page * rowsPerPage + 1;
  const rangeEnd = Math.min(page * rowsPerPage + rowsPerPage, totalCount);

  const dialogOpen = dialog.mode !== "closed";
  const dialogMode = dialog.mode === "edit" ? "edit" : "create";
  const initialUser = dialog.mode === "edit" ? dialog.user : null;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "flex-start", sm: "flex-start" }}
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                User management
              </Typography>
            </Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ flexShrink: 0 }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ pt: { sm: 0.5 } }}>
                Welcome{" "}
                <strong>
                  {authUser?.first_name || authUser?.last_name
                    ? `${authUser.first_name} ${authUser.last_name}`.trim()
                    : (authUser?.email ?? "—")}
                </strong>
                {authUser?.email ? (
                  <>
                    {" "}
                    <span>({authUser.email})</span>
                  </>
                ) : null}
              </Typography>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<LogoutIcon />}
                onClick={logout}
              >
                Log out
              </Button>
            </Stack>
          </Stack>
        </Grid>

        {error ? (
          <Grid size={{ xs: 12 }}>
            <Alert
              severity="error"
              onClose={clearError}
              action={
                <Button color="inherit" size="small" onClick={() => void refetch()}>
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          </Grid>
        ) : null}

        <Grid size={{ xs: 12 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
          >

            <Box sx={{ alignSelf: { xs: "stretch", sm: "flex-end" } }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenCreate}
                disabled={isLoading}
              >
                Add new user
              </Button>
            </Box>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12 }}>
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress aria-label="Loading users" />
            </Box>
          ) : (
            <UserTable
              rows={paginatedUsers}
              onEdit={handleOpenEdit}
              onDelete={handleRequestDelete}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Showing{" "}
              <strong>
                {rangeStart}–{rangeEnd}
              </strong>{" "}
              of <strong>{totalCount}</strong> records
            </Typography>
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[...rowsPerPageOptions]}
              disabled={isLoading}
            />
          </Stack>
        </Grid>
      </Grid>

      <UserFormDialog
        open={dialogOpen}
        mode={dialogMode}
        initialUser={initialUser}
        onClose={handleCloseDialog}
        onSubmit={handleFormSubmit}
      />

      <DeleteUserDialog
        open={userToDelete !== null}
        user={userToDelete}
        isSubmitting={deleteSubmitting}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </Container>
  );
}
