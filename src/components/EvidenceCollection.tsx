"use client";
import Link from "next/link";
import { clues } from "@/data/case";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
import {
  useAppDispatch,
  selectClue,
  setCollectionOpen,
} from "@/store/investigation";
import { Modal } from "./Modal";
import styles from "./ui.module.css";
export function EvidenceCollection({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const progress = useProgress();
  const dispatch = useAppDispatch();
  return (
    <Modal title="Your Evidence" onClose={onClose}>
      {!user ? (
        <>
          <p>Log in to access your saved investigation.</p>
          <Link className={styles.button} href="/login/">
            Log In
          </Link>
        </>
      ) : progress.loading ? (
        <p role="status">Restoring your evidence…</p>
      ) : progress.error ? (
        <>
          <p role="alert">{progress.error}</p>
          <button className={styles.button} onClick={progress.retry}>
            Retry
          </button>
        </>
      ) : (
        <>
          {progress.fromCache && (
            <p role="status">
              Showing previously confirmed evidence. Waiting for a connection to
              check for updates.
            </p>
          )}
          {progress.clues.length === 0 ? (
            <p>
              No evidence collected yet. Examine the rooms to discover clues.
            </p>
          ) : (
            <ul className={styles.evidenceList}>
              {progress.clues.map((discovery) => {
                const clue = clues.find((item) => item.id === discovery.clueId);
                return clue ? (
                  <li key={clue.id}>
                    <button
                      onClick={() => {
                        dispatch(setCollectionOpen(false));
                        dispatch(selectClue(clue.id));
                      }}
                    >
                      {clue.title}
                      <small>
                        Discovered{" "}
                        {discovery.discoveredAt.toDate().toLocaleDateString()}
                      </small>
                    </button>
                  </li>
                ) : null;
              })}
            </ul>
          )}
        </>
      )}
    </Modal>
  );
}
