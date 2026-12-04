"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useAppDispatch, resetInvestigation } from "@/store/investigation";
import { friendlyError } from "@/lib/errors";
import styles from "./ui.module.css";
export function Navbar() {
  const { user, logout, loading } = useAuth();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function handleLogout() {
    setBusy(true);
    setError(null);
    try {
      await logout();
      dispatch(resetInvestigation());
    } catch (error) {
      setError(friendlyError(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand}>
        Blackwood Manor
      </Link>
      <nav aria-label="Main navigation">
        <Link href="/introduction/">About</Link>
        <Link
          href="/introduction/#characters"
          onClick={(event) => {
            const section = document.getElementById("characters");
            if (!section) return;
            event.preventDefault();
            window.history.pushState(null, "", "#characters");
            section.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "instant"
                : "smooth",
              block: "start",
            });
          }}
        >
          Characters
        </Link>
        <Link href="/final-theory/">My Final Theory</Link>
        {user && <Link href="/evidences/">Evidences</Link>}
      </nav>
      <div className={styles.account}>
        {user ? (
          <button
            className={styles.button}
            onClick={handleLogout}
            disabled={busy}
          >
            {busy ? "Logging out…" : "Log Out"}
          </button>
        ) : (
          <Link className={styles.button} href="/login/">
            {loading ? "Loading…" : "Start Game"}
          </Link>
        )}
      </div>
      {error && (
        <p role="alert" className={styles.headerError}>
          {error}
        </p>
      )}
    </header>
  );
}
