"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { characters, motives } from "@/data/case";
import { useSubmitTheoryMutation } from "@/store/api/clues-api";
import { useAuth } from "@/context/auth-context";
import { useAppDispatch, setVerdict } from "@/store/investigation";
import { friendlyError } from "@/lib/errors";
import styles from "./ui.module.css";
export function Theory() {
  const router = useRouter();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [submitTheory] = useSubmitTheoryMutation();
  const [selected, setSelected] = useState<string[]>([]);
  const [motive, setMotive] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!selected.length || !motive) {
      setError("Select at least one person and one motive.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (!user) return;
      const verdict = await submitTheory({
        characterIds: selected,
        motiveId: motive,
      }).unwrap();
      dispatch(setVerdict({ ...verdict, playerId: user.id }));
      router.push("/result/");
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={styles.theoryPage}>
      <section className={`${styles.authPanel} theory-panel`}>
        <div className={styles.ornament}>◇</div>
        <h1>My Final Theory</h1>
        <p>
          The truth lies in the details. Who was responsible for Eleonore’s
          death?
        </p>
        <form onSubmit={submit} className={styles.form} aria-busy={busy}>
          <fieldset disabled={busy}>
            <legend>Who is responsible?</legend>
            <p className="choice-help">
              Select everyone you believe was involved.
            </p>
            <div className="suspect-options">
              {characters
                .filter((c) => c.id !== "eleonore")
                .map((c) => (
                  <label className="suspect-choice" key={c.id}>
                    <input
                      type="checkbox"
                      checked={selected.includes(c.id)}
                      onChange={(e) =>
                        setSelected((ids) =>
                          e.target.checked
                            ? [...ids, c.id]
                            : ids.filter((id) => id !== c.id),
                        )
                      }
                    />
                    <span>{c.name}</span>
                  </label>
                ))}
            </div>
          </fieldset>
          <fieldset disabled={busy}>
            <legend>What was the motive?</legend>
            {motives.map((m) => (
              <label className="motive-choice" key={m.id}>
                <input
                  type="radio"
                  name="motive"
                  value={m.id}
                  checked={motive === m.id}
                  onChange={() => setMotive(m.id)}
                />
                <span>{m.label}</span>
              </label>
            ))}
          </fieldset>
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <button
            className={styles.button}
            disabled={busy || !selected.length || !motive}
          >
            {busy ? "Reviewing your theory…" : "Submit Final Theory"}
          </button>
        </form>
        <Link href="/investigation/" className={styles.backLink}>
          Return to the investigation
        </Link>
      </section>
    </main>
  );
}
