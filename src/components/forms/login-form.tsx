"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction } from "@/actions/auth";
import { Field } from "@/components/ui/form";
import { notify } from "@/lib/client";
import { buttonClass, inputClass } from "@/lib/styles";
import type { FieldErrors } from "@/types/actions";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await loginAction(payload);

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      notify(result.message, "success");
      router.push(nextPath || "/dashboard");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-xs leading-relaxed text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <Field label="Alamat email" htmlFor="email" error={fieldErrors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="kamu@entahdimana.com"
          className={inputClass}
        />
      </Field>

      <Field label="Kata sandi" htmlFor="password" error={fieldErrors.password}>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Kata yang hanya kamu tahu"
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-secondary/40 transition hover:bg-panel hover:text-ink"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </Field>

      <button
        type="submit"
        disabled={pending}
        className={buttonClass("primary", "lg", "mt-2 w-full")}
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Menemukan jalanmu...
          </>
        ) : (
          <>
            Masuk ke NOCTURNE
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
