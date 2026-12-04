"use client";
import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { friendlyError } from "@/lib/errors";
import { validateAuth, type AuthFields } from "@/lib/validation";
import styles from "./ui.module.css";
export function AuthForm({ mode }: { mode: "register" | "login" }) {
  const { user, loading, error: authError, register, login } = useAuth();
  const router = useRouter();
  const [fields, setFields] = useState<AuthFields>({
    name: "",
    email: "",
    password: "",
    confirmation: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user && !busy) router.replace("/introduction/");
  }, [user, busy, router]);
  function update(field: keyof AuthFields, value: string) {
    setFields((previous) => ({ ...previous, [field]: value }));
    setError(null);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateAuth(fields, mode);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "register")
        await register(fields.name, fields.email, fields.password);
      else await login(fields.email, fields.password);
      router.replace("/introduction/");
    } catch (error) {
      setError(friendlyError(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={styles.authPage}>
      <section className={styles.authPanel} aria-labelledby="auth-title">
        <div className={styles.ornament} aria-hidden="true">
          ◇
        </div>
        <h1 id="auth-title">
          {mode === "register" ? "Create an Account" : "Welcome Back"}
        </h1>
        <p>
          {mode === "register"
            ? "Sign up to begin your investigation"
            : "Log in to continue your investigation"}
          <br />
          at Blackwood Manor.
        </p>
        <div className={styles.tabs}>
          <Link
            href="/register/"
            aria-current={mode === "register" ? "page" : undefined}
          >
            Sign up
          </Link>
          <Link
            href="/login/"
            aria-current={mode === "login" ? "page" : undefined}
          >
            Log in
          </Link>
        </div>
        <form
          onSubmit={submit}
          className={`${styles.form} ${mode === "register" ? styles.registerForm : ""}`}
          noValidate
          aria-busy={busy}
        >
          {mode === "register" && (
            <label>
              <span>Username</span>
              <input
                name="name"
                autoComplete="username"
                value={fields.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Username"
                required
                maxLength={100}
              />
            </label>
          )}
          <label>
            <span>Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={fields.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="Email"
              required
              maxLength={254}
            />
          </label>
          <label>
            <span>Password</span>
            <input
              name="password"
              type="password"
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              value={fields.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder="Password"
              required
              minLength={8}
              aria-describedby={mode === "register" ? "password-help" : undefined}
            />
          </label>
          {mode === "register" && (
            <label>
              <span>Confirm Password</span>
              <input
                name="confirmation"
                type="password"
                autoComplete="new-password"
                value={fields.confirmation}
                onChange={(event) => update("confirmation", event.target.value)}
                placeholder="Confirm Password"
                required
                minLength={8}
              />
            </label>
          )}
          {mode === "register" && (
            <small id="password-help">
              Use at least eight characters (maximum 72 bytes).
            </small>
          )}
          {(error || authError) && (
            <p className={styles.error} role="alert">
              {error || authError}
            </p>
          )}
          <button
            className={`${styles.button} ${styles.primary}`}
            type="submit"
            disabled={busy || loading}
          >
            {busy
              ? "Please wait…"
              : mode === "register"
                ? "Create Account"
                : "Log In"}
          </button>
        </form>
        <p className={styles.authFooter}>
          {mode === "register"
            ? "Already have an account?"
            : "New to the manor?"}{" "}
          <Link href={mode === "register" ? "/login/" : "/register/"}>
            {mode === "register" ? "Log In" : "Sign Up"}
          </Link>
        </p>
        <Link className={styles.backLink} href="/introduction/">
          Return to the case
        </Link>
      </section>
    </main>
  );
}
