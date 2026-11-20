"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./ui.module.css";
export function StartGame() {
  const { user } = useAuth();
  return (
    <Link
      className={`${styles.button} ${styles.startButton}`}
      href={user ? "/introduction/" : "/login/"}
    >
      Start Game
    </Link>
  );
}
