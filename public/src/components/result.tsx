"use client";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useProgress } from "@/context/progress-context";
import { clues } from "@/data/case";
import { useAppSelector } from "@/store/investigation";
import styles from "./ui.module.css";
import { useEffect } from "react";
export function Result() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const { user } = useAuth();
  const progress = useProgress();
  const verdict = useAppSelector((state) => state.investigation.verdict);
  const state = verdict?.playerId === user?.id ? verdict : null;
  const collected = clues.filter((c) =>
    progress.clues.some((d) => d.clueId === c.id),
  );
  if (!state)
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
        {!state.correct && (
          <div className="result-actions">
            <Link className={styles.button} href="/evidences/">
              Review Evidence
            </Link>
            <Link className={styles.button} href="/final-theory/">
              Try Again
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
