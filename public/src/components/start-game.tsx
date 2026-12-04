"use client";
import Link from "next/link";
import styles from "./ui.module.css";
export function StartGame() {
  return (
    <Link className={`${styles.button} ${styles.startButton}`} href="/login/">
      Start Game
    </Link>
  );
}
