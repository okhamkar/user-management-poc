"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

import { LoginPage } from "@/components/auth/LoginPage";
import { UsersView } from "@/components/users/UsersView";
import { useAuth } from "@/context/auth/AuthContext";
import { UsersProvider } from "@/context/users/UsersContext";

export function AuthenticatedApp() {
  const { isAuthenticated, isReady } = useAuth();

  if (!isReady) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress aria-label="Loading session" />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <UsersProvider>
      <UsersView />
    </UsersProvider>
  );
}
