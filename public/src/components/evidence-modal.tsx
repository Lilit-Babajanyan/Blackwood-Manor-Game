"use client";
import Image from "next/image";
import { useEffect, useState, type RefObject } from "react";
import { type Clue } from "@/data/case";
import { useProgress } from "@/context/progress-context";
import { useAuth } from "@/context/auth-context";
import { friendlyError } from "@/lib/errors";
import { Modal } from "./modal";
export default function EvidenceModal({
  clue,
  onClose,
}: {
  clue: Clue;
  onClose: () => void;
  anchorRef?: RefObject<HTMLDivElement | null>;
}) {
  const { user } = useAuth();
  const { save } = useProgress();
  const [state, setState] = useState("Saving discovery…");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    if (user)
      save(clue.id)
        .then(() => {
          if (active) setState("Saved to your evidence");
        })
        .catch((e) => {
          if (active) setState(friendlyError(e));
        });
    return () => {
      active = false;
    };
  }, [user, clue.id, save, retry]);
  return (
    <Modal title={clue.title} onClose={onClose} parchment={!clue.readableImage}>
      <div
        className={clue.readableImage ? "readable-evidence" : "clue-evidence"}
      >
        {clue.image && (
          <Image
            className="clue-image"
            src={clue.image}
            alt={clue.title}
            width={1672}
            height={clue.id === "eleanors-will" ? 2225 : 941}
            sizes="(max-width:760px) 90vw, 800px"
          />
        )}
        {clue.description && (
          <>
            <h3>Evidence Description</h3>
            <p>{clue.description}</p>
          </>
        )}
        {clue.quotation && <blockquote>“{clue.quotation}”</blockquote>}
      </div>
      {user && (
        <p role="status" className="save-status">
          {state}
          {state !== "Saved to your evidence" &&
            state !== "Saving discovery…" && (
              <button onClick={() => setRetry((n) => n + 1)}>Retry save</button>
            )}
        </p>
      )}
    </Modal>
  );
}
