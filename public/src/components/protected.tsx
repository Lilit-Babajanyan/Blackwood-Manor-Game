"use client";
import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
export function Protected({ children }: { children: ReactNode }) {
  const { user, loading, error, retry } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user && !error) router.replace("/login/");
  }, [user, loading, error, router]);
  if (loading)
    return (
      <p className="py-16 text-center" role="status">
        Restoring your session…
      </p>
    );
  if (error)
    return (
      <main className="p-12 text-center">
        <p role="alert">{error}</p>
        <button onClick={retry}>Retry connection</button>
      </main>
    );
  if (!user)
    return (
      <main className="p-12 text-center">
        <p>Sign in to continue your investigation.</p>
        <Link href="/login/">Log In</Link>
      </main>
    );
  return children;
}
