"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { getFirebase } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
import { clues } from "@/data/case";
import { friendlyError } from "@/lib/errors";
import styles from "./ui.module.css";
export function Result() {
  const { user } = useAuth();
  const progress = useProgress();
  const [state, setState] = useState<{
    loaded: boolean;
    correct?: boolean;
    explanation?: string;
    error?: string;
  }>({ loaded: false });
  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      doc(getFirebase().db, "users", user.uid, "results", "blackwoodManor"),
      (snap) =>
        setState({
          loaded: true,
          ...(snap.exists()
            ? {
                correct: snap.data().correct,
                explanation: snap.data().explanation,
              }
            : {}),
        }),
      (e) => setState({ loaded: true, error: friendlyError(e) }),
    );
  }, [user]);
  const collected = clues.filter((c) =>
    progress.clues.some((d) => d.clueId === c.id),
  );
  if (!state.loaded)
    return (
      <p className="p-12 text-center" role="status">
        Opening your case file…
      </p>
    );
  if (state.error)
    return (
      <p className="p-12 text-center" role="alert">
        {state.error}
      </p>
    );
  if (state.correct === undefined)
    return (
      <main className={styles.theoryPage}>
        <section className={styles.authPanel}>
          <h1>Your Case Awaits</h1>
          <p>Submit your final theory to receive a verdict.</p>
          <Link className={styles.button} href="/final-theory/">
            My Final Theory
          </Link>
        </section>
      </main>
    );
  return (
    <main
      className={`result-page ${state.correct ? "result-success" : "result-failure"}`}
    >
      <div className="result-copy">
        <div className="result-ornament" aria-hidden="true">
          ❧
        </div>
        <h1>{state.correct ? "The Truth Revealed" : "The Mystery Remains"}</h1>
        <p className="result-lead">
          {state.correct
            ? "You understood what happened at Blackwood Manor."
            : "Your theory was incorrect. The truth is still hidden within Blackwood Manor."}
        </p>
        <div className="verdict-badge">
          {state.correct ? "✓  You Won" : "You Lost"}
        </div>
        <p className="verdict-explanation">
          {state.correct
            ? state.explanation
            : "Take a closer look at the evidence you’ve collected. Revisit the details, find the missing connections, and build a new theory."}
        </p>
        <div className="result-ornament" aria-hidden="true">
          ◇
        </div>
        <h2>Collected Evidence</h2>
        <p>
          {collected.length} of {clues.length} clues found.
        </p>
        <div className="result-evidence">
          {collected.map((c) => (
            <Link href="/evidences/" key={c.id}>
              {c.image && (
                <Image src={c.image} width={220} height={140} alt="" />
              )}
              <span>{c.title}</span>
            </Link>
          ))}
        </div>
        <div className="result-actions">
          <Link className={styles.button} href="/evidences/">
            Review Evidence
          </Link>
          <Link
            className={styles.button}
            href={state.correct ? "/investigation/" : "/final-theory/"}
          >
            {state.correct ? "Continue Exploring" : "Try Again"}
          </Link>
        </div>
      </div>
    </main>
  );
}
