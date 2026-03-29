import { z } from "zod";

export const userEditFormSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, { message: "First name is required" }),
  last_name: z
    .string()
    .trim()
    .min(1, { message: "Last name is required" }),
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required" })
    .email({ message: "Enter a valid email address" }),
});

export type UserEditFormValues = z.infer<typeof userEditFormSchema>;

export const userCreateFormSchema = userEditFormSchema.extend({
  password: z
    .string()
    .min(1, { message: "Password is required" })
    .min(8, { message: "Password must be at least 8 characters" }),
});

export type UserCreateFormValues = z.infer<typeof userCreateFormSchema>;

export type UserFormSubmitValues = UserCreateFormValues | UserEditFormValues;
