"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { failure, success, type ActionResult } from "@/lib/types/actions";
import { signInSchema } from "@/lib/validation/auth";
import { parseActionInput } from "@/lib/validation/parse-action-input";

export async function signInAction(
  input: unknown,
): Promise<ActionResult<null>> {
  const parsed = parseActionInput(signInSchema, input);
  if (!parsed.ok) return parsed;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return failure("Wrong email or password");
  return success(null);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
