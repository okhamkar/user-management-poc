"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import type { User } from "@/types/user";

export type UserTableProps = {
  readonly rows: readonly User[];
  readonly onEdit: (user: User) => void;
  readonly onDelete: (user: User) => void;
};

export function UserTable({ rows, onEdit, onDelete }: UserTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="medium" aria-label="Users table">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>First name</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Last name</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
            <TableCell align="right" sx={{ fontWeight: 600 }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>
                <Typography color="text.secondary" sx={{ py: 2 }}>
                  No users to display for this page.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell
                  sx={{
                    maxWidth: 260,
                    fontFamily: "ui-monospace, monospace",
                    wordBreak: "break-all",
                  }}
                >
                  {row.id}
                </TableCell>
                <TableCell>{row.first_name}</TableCell>
                <TableCell>{row.last_name}</TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit user">
                    <IconButton
                      aria-label={`Edit user ${row.first_name} ${row.last_name}`}
                      color="primary"
                      size="small"
                      onClick={() => {
                        onEdit(row);
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete user">
                    <IconButton
                      aria-label={`Delete user ${row.first_name} ${row.last_name}`}
                      color="error"
                      size="small"
                      onClick={() => {
                        onDelete(row);
                      }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
