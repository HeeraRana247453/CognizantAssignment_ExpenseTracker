import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import type { ApiFailure, ApiSuccess } from "@/types";

export const ok = <T>(data: T, status = 200) => NextResponse.json<ApiSuccess<T>>({ data }, { status });

export const fail = (error: string, status: number, fieldErrors?: ApiFailure["fieldErrors"]) =>
  NextResponse.json<ApiFailure>({ error, fieldErrors }, { status });

export const validationFail = (err: ZodError) =>
  fail("Please fix the highlighted fields.", 422, err.flatten().fieldErrors);

export const unauthorized = () => fail("You need to be signed in.", 401);
export const notFound = (what = "Resource") => fail(`${what} not found.`, 404);

/** Safely reads a JSON body; returns `undefined` for malformed JSON. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export const conflict = (error: string, fieldErrors?: ApiFailure["fieldErrors"]) => fail(error, 409, fieldErrors);
