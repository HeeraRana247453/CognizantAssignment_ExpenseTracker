import { z } from "zod";
import { CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD")
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "Enter a valid date");

/** Shared by the browser (form validation) and Route Handlers (server validation). */
export const expenseSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be 100 characters or fewer"),
  amount: z
    .number({ invalid_type_error: "Enter a valid amount" })
    .positive("Amount must be greater than 0")
    .max(1_000_000_000, "Amount is too large")
    .refine((v) => Math.round(v * 100) / 100 === v, "Use at most 2 decimal places"),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: "Choose a category" }) }),
  date: isoDate,
  description: z.string().trim().max(500, "Description must be 500 characters or fewer").default(""),
  paymentMethod: z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: "Choose a payment method" }) }),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type ExpenseSchemaInput = z.input<typeof expenseSchema>;
