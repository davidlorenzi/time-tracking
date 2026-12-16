"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { signInAction } from "@/actions/auth";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

const FIELD_CLASS =
  "h-11 focus:border-indigo-500! focus:ring-indigo-500/20! dark:focus:border-indigo-400!";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const result = await signInAction({ email, password });
    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <FormField id="email" label="Email">
        <Input
          id="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          className={FIELD_CLASS}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </FormField>
      <FormField id="password" label="Password">
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          className={FIELD_CLASS}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </FormField>
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex h-11 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-sky-500 px-4 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all duration-150 hover:from-indigo-500 hover:to-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 dark:focus-visible:ring-offset-zinc-900"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
