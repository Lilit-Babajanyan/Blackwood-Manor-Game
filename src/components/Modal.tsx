"use client";
import { useRef, useEffect, useId, type ReactNode } from "react";
import styles from "./ui.module.css";
export function Modal({
  title,
  onClose,
  children,
  parchment = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  parchment?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    if (!dialog) return;
    dialog.showModal();
    dialog
      .querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`${styles.modal} ${parchment ? styles.parchment : ""}`}
      aria-labelledby={titleId}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.modalContent}>
        <button
          className={styles.close}
          onClick={onClose}
          aria-label="Close dialog"
        >
          ×
        </button>
        <div className={styles.ornament} aria-hidden="true">
          ◇
        </div>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
