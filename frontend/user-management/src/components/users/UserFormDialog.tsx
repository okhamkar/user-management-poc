"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import CloseIcon from "@mui/icons-material/Close";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  userCreateFormSchema,
  userEditFormSchema,
  type UserCreateFormValues,
  type UserEditFormValues,
  type UserFormSubmitValues,
} from "@/lib/validation/userFormSchema";
import type { User } from "@/types/user";

export type UserFormDialogProps = {
  readonly open: boolean;
  readonly mode: "create" | "edit";
  readonly initialUser?: User | null;
  readonly onClose: () => void;
  readonly onSubmit: (values: UserFormSubmitValues) => Promise<void>;
};

const createDefaults: UserCreateFormValues = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
};

const editDefaults: UserEditFormValues = {
  first_name: "",
  last_name: "",
  email: "",
};

type CreateFormProps = Pick<
  UserFormDialogProps,
  "open" | "onClose" | "onSubmit"
>;

function CreateUserForm({ open, onClose, onSubmit }: CreateFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserCreateFormValues>({
    resolver: zodResolver(userCreateFormSchema),
    defaultValues: createDefaults,
    mode: "onBlur",
  });

  useEffect(() => {
    if (open) {
      reset(createDefaults);
    }
  }, [open, reset]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="user-form-create-title"
    >
      <form
        noValidate
        onSubmit={handleSubmit(async (values) => {
          await onSubmit(values);
          onClose();
        })}
      >
        <DialogTitle id="user-form-create-title">
          Add user
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Controller
              name="first_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="First name"
                  required
                  fullWidth
                  autoComplete="given-name"
                  error={Boolean(errors.first_name)}
                  helperText={errors.first_name?.message}
                />
              )}
            />
            <Controller
              name="last_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Last name"
                  required
                  fullWidth
                  autoComplete="family-name"
                  error={Boolean(errors.last_name)}
                  helperText={errors.last_name?.message}
                />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  required
                  fullWidth
                  autoComplete="email"
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
              )}
            />
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Password"
                  type="password"
                  required
                  fullWidth
                  autoComplete="new-password"
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            Create
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

type EditFormProps = Pick<UserFormDialogProps, "open" | "onClose" | "onSubmit"> & {
  readonly initialUser: User;
};

function EditUserForm({ open, initialUser, onClose, onSubmit }: EditFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserEditFormValues>({
    resolver: zodResolver(userEditFormSchema),
    defaultValues: editDefaults,
    mode: "onBlur",
  });

  useEffect(() => {
    if (!open) {
      return;
    }
    reset({
      first_name: initialUser.first_name,
      last_name: initialUser.last_name,
      email: initialUser.email,
    });
  }, [open, initialUser, reset]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="user-form-edit-title"
    >
      <form
        noValidate
        onSubmit={handleSubmit(async (values) => {
          await onSubmit(values);
          onClose();
        })}
      >
        <DialogTitle id="user-form-edit-title">
          Edit user
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Controller
              name="first_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="First name"
                  required
                  fullWidth
                  autoComplete="given-name"
                  error={Boolean(errors.first_name)}
                  helperText={errors.first_name?.message}
                />
              )}
            />
            <Controller
              name="last_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Last name"
                  required
                  fullWidth
                  autoComplete="family-name"
                  error={Boolean(errors.last_name)}
                  helperText={errors.last_name?.message}
                />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  required
                  fullWidth
                  autoComplete="email"
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            Save changes
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export function UserFormDialog({
  open,
  mode,
  initialUser,
  onClose,
  onSubmit,
}: UserFormDialogProps) {
  if (mode === "edit") {
    if (!initialUser) {
      return null;
    }
    return (
      <EditUserForm
        open={open}
        initialUser={initialUser}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
  }

  return (
    <CreateUserForm open={open} onClose={onClose} onSubmit={onSubmit} />
  );
}
