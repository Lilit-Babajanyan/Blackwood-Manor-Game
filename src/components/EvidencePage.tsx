"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { clues, rooms, type Clue } from "@/data/case";
import { useProgress } from "@/context/ProgressContext";
import EvidenceModal from "./EvidenceModal";
import styles from "./ui.module.css";
export function EvidencePage() {
  const progress = useProgress();
  const [selected, setSelected] = useState<Clue | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <main className="evidence-page" ref={ref}>
      <h1>Your Evidence</h1>
      <p>Every detail has a story. Revisit what the manor has revealed.</p>
      {progress.loading ? (
        <p role="status">Restoring your evidence…</p>
      ) : progress.error ? (
        <p role="alert">
          {progress.error}
          <button onClick={progress.retry}>Retry</button>
        </p>
      ) : progress.clues.length === 0 ? (
        <p>
          No evidence collected yet.{" "}
          <Link href="/investigation/">Begin exploring the manor</Link>.
        </p>
      ) : (
        <div className="evidence-grid">
          {clues
            .filter((c) => progress.clues.some((d) => d.clueId === c.id))
            .map((c) => (
              <button
                className="evidence-card"
                key={c.id}
                onClick={() => setSelected(c)}
              >
                {c.image && (
                  <Image src={c.image} alt="" width={450} height={280} />
                )}
                <h2>{c.title}</h2>
                <small>
                  Found in the {rooms.find((r) => r.id === c.room)?.title}
                </small>
                {c.description && <p>{c.description}</p>}
              </button>
            ))}
        </div>
      )}
      <Link className={styles.button} href="/investigation/">
        Return to the investigation
      </Link>
      {selected && (
        <EvidenceModal
          clue={selected}
          anchorRef={ref}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  );
}
