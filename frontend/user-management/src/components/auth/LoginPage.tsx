"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { useAuth } from "@/context/auth/AuthContext";
import { ApiError } from "@/lib/api/http";
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/lib/validation/loginFormSchema";

export function LoginPage() {
  const { login } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 8 } }}>
      <Grid container justifyContent="center">
        <Grid size={{ xs: 12, sm: 10, md: 8 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Sign in
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mb: 3 }}
          >
            Enter your credentials to access user management.
          </Typography>

          <Card variant="outlined">
            <CardContent>
              <form
                noValidate
                onSubmit={handleSubmit(async (values) => {
                  setSubmitError(null);
                  try {
                    await login(values.email, values.password);
                  } catch (e) {
                    const message =
                      e instanceof ApiError
                        ? e.message
                        : e instanceof Error
                          ? e.message
                          : "Sign in failed.";
                    setSubmitError(message);
                  }
                })}
              >
                <Stack spacing={2.5}>
                  {submitError ? (
                    <Alert severity="error" onClose={() => setSubmitError(null)}>
                      {submitError}
                    </Alert>
                  ) : null}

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
                        autoFocus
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
                        autoComplete="current-password"
                        error={Boolean(errors.password)}
                        helperText={errors.password?.message}
                      />
                    )}
                  />

                  <Box sx={{ pt: 1 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      fullWidth
                      size="large"
                      disabled={isSubmitting}
                    >
                      Sign in
                    </Button>
                  </Box>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
