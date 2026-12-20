import { z } from "zod";
import { CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";

const MAX_TAGS = 5;

const isoDate = z
  .string({ required_error: "Date is required" })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "Enter a valid date");

const amount = z
  .number({ invalid_type_error: "Enter a valid amount", required_error: "Amount is required" })
  .positive("Amount must be greater than 0")
  .max(1_000_000_000, "Amount is too large")
  .refine((v) => Math.round(v * 100) / 100 === v, "Use at most 2 decimal places");

const title = z.string().trim().min(1, "Title is required").max(100, "Title must be 100 characters or fewer");
const category = z.enum(CATEGORIES, { errorMap: () => ({ message: "Choose a category" }) });
const paymentMethod = z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: "Choose a payment method" }) });
const description = z.string().trim().max(500, "Description must be 500 characters or fewer");
const tag = z.string().trim().min(1, "Tag can't be empty").max(20, "Tag must be 20 characters or fewer");

/** Cross-field rule: "Others" is a catch-all, so ask for a note to keep data useful. */
function requireNoteForOthers(v: { category: string; description?: string }, ctx: z.RefinementCtx) {
  if (v.category === "Others" && !v.description?.trim()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["description"], message: "Add a short note for 'Others' expenses" });
  }
}

/** API payload (used by Route Handlers). */
export const expenseSchema = z
  .object({
    title,
    amount,
    category,
    date: isoDate,
    description: description.default(""),
    paymentMethod,
    tags: z.array(tag).max(MAX_TAGS, `You can add up to ${MAX_TAGS} tags`).default([]),
  })
  .superRefine(requireNoteForOthers);

/** Form values (used by React Hook Form). Tags are `{ value }` objects because `useFieldArray` needs objects. */
export const expenseFormSchema = z
  .object({
    title,
    amount,
    category,
    date: isoDate,
    description,
    paymentMethod,
    tags: z.array(z.object({ value: tag })).max(MAX_TAGS, `You can add up to ${MAX_TAGS} tags`),
  })
  .superRefine(requireNoteForOthers);

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
export const MAX_EXPENSE_TAGS = MAX_TAGS;

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid month");

/** API payload. `category: null` = overall monthly budget. */
export const budgetSchema = z.object({ month, category: z.enum(CATEGORIES).nullable(), amount });

/** Form values: an empty string in the select means "overall". */
export const budgetFormSchema = z.object({ month, category: z.union([z.enum(CATEGORIES), z.literal("")]), amount });
export type BudgetFormValues = z.infer<typeof budgetFormSchema>;

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
