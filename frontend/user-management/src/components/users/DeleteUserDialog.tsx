"use client";

import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

import type { User } from "@/types/user";

export type DeleteUserDialogProps = {
  readonly open: boolean;
  readonly user: User | null;
  readonly isSubmitting: boolean;
  readonly onClose: () => void;
  readonly onConfirm: () => Promise<void>;
};

export function DeleteUserDialog({
  open,
  user,
  isSubmitting,
  onClose,
  onConfirm,
}: DeleteUserDialogProps) {
  const displayName = user
    ? `${user.first_name} ${user.last_name}`.trim()
    : "";

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      aria-labelledby="delete-user-dialog-title"
      aria-describedby="delete-user-dialog-description"
    >
      <DialogTitle id="delete-user-dialog-title">Delete user?</DialogTitle>
      <DialogContent>
        <DialogContentText id="delete-user-dialog-description">
          This will permanently remove{" "}
          <strong>{displayName || "this user"}</strong>
          {user?.email ? (
            <>
              {" "}
              (<span>{user.email}</span>)
            </>
          ) : null}
          . This action cannot be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={() => void onConfirm()}
          color="error"
          variant="contained"
          disabled={isSubmitting}
          autoFocus
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}
