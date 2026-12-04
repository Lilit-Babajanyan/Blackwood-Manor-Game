"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import type { Clue } from "@/data/case";
import { letterSequence } from "./interactions/letter-interaction";
import {
  DrawerInteraction,
  drawerSequence,
} from "./interactions/drawer-interaction";
import {
  StatueInteraction,
  statueSequence,
} from "./interactions/statue-interaction";
export function DiscoveryAnimation({
  clue,
  onComplete,
  onCancel,
}: {
  clue: Clue;
  onComplete: () => void;
  onCancel: () => void;
}) {
  const [scope, animate] = useAnimate();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const callbacks = useRef({ onComplete, onCancel });
  callbacks.current = { onComplete, onCancel };
  useEffect(() => {
    let active = true;
    let controls: ReturnType<typeof animate> | undefined;
    const images = Array.from(
      scope.current?.querySelectorAll("img") ?? [],
    ) as HTMLImageElement[];
    void Promise.all(
      images.map((image) => image.decode().catch(() => {})),
    ).then(() => {
      if (!active) return;
      controls = animate(
        clue.animation === "letter"
          ? letterSequence(!!reduced)
          : clue.animation === "drawer"
            ? drawerSequence(!!reduced)
            : statueSequence(!!reduced),
      );
      void controls.then(() => {
        if (active) setReady(true);
      });
    });
    return () => {
      active = false;
      controls?.stop();
    };
  }, [animate, clue.animation, reduced, scope]);
  return (
    <motion.div
      ref={scope}
      className="discovery-layer"
      role="status"
      aria-label={
        clue.animation === "letter"
          ? "Unsealing and opening Arthur’s letter"
          : clue.animation === "drawer"
            ? "Opening the drawer and unfolding Eleonore’s will"
            : "Lifting the statue and opening the hidden notebook"
      }
    >
      {clue.animation === "drawer" ? (
        <DrawerInteraction />
      ) : clue.animation === "statue" ? (
        <StatueInteraction />
      ) : null}
      <div className="emerging-document">
        <Image
          className="folded-document"
          src={
            clue.animation === "letter"
              ? "/assets/sealed-letter.webp"
              : clue.animation === "drawer"
                ? "/assets/folded-note.webp"
                : "/assets/closed-notebook-transparent.png"
          }
          alt=""
          fill
          loading="eager"
        />
        {clue.animation === "letter" && (
          <div className="letter-flap" aria-hidden="true" />
        )}
        <Image
          className="opened-document"
          src={clue.image!}
          alt=""
          fill
          loading="eager"
        />
      </div>
      {ready && (
        <button
          className="examine-revealed"
          onClick={() => callbacks.current.onComplete()}
          aria-label={`Examine revealed ${clue.title}`}
        >
          Examine document
        </button>
      )}
      <button className="animation-cancel" onClick={onCancel}>
        Cancel
      </button>
    </motion.div>
  );
}
