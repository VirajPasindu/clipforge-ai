"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signInSchema } from "@/lib/validation/auth";

export async function signInAction(formData: FormData): Promise<void> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(`/login?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    // Deliberately generic — never reveal whether the email exists.
    redirect(`/login?error=${encodeURIComponent("Invalid email or password")}`);
  }

  const redirectedFrom = formData.get("redirectedFrom");
  redirect(typeof redirectedFrom === "string" && redirectedFrom.startsWith("/") ? redirectedFrom : "/dashboard");
}
