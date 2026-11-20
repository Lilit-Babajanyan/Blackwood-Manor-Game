"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
export function Protected({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user && configured) router.replace("/login/");
  }, [user, loading, configured, router]);
  if (loading)
    return (
      <p className="py-16 text-center" role="status">
        Restoring your session…
      </p>
    );
  if (!user)
    return (
      <main className="mx-auto max-w-xl p-12 text-center">
        <h1>Enter Blackwood Manor</h1>
        <p>
          {configured
            ? "Sign in to continue your investigation."
            : "Accounts and saved investigations will become available when Firebase is connected."}
        </p>
        <a href="/login/">Log In</a>
      </main>
    );
  return children;
}
