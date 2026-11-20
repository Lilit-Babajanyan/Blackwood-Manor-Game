"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import type { Clue } from "@/data/case";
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
  const callbacks = useRef({ onComplete, onCancel });
  callbacks.current = { onComplete, onCancel };
  useEffect(() => {
    let active = true;
    const controls = animate(
      clue.animation === "drawer"
        ? [
            [
              ".drawer-open",
              {
                opacity: [0, 1],
                clipPath: ["inset(60% 0 0 0)", "inset(0% 0 0 0)"],
              },
              { duration: reduced ? 0 : 0.9 },
            ],
            [
              ".emerging-document",
              {
                opacity: [0, 1],
                x: ["-5%", "-12%"],
                y: ["30%", "-14%"],
                scale: [0.08, 0.2],
              },
              { duration: reduced ? 0 : 0.7 },
            ],
            [
              ".emerging-document",
              { x: "0%", y: "0%", scale: 0.9, rotateZ: [-12, 0] },
              { duration: reduced ? 0 : 0.85 },
            ],
            [
              ".folded-document",
              { opacity: 0, rotateX: 85 },
              { duration: reduced ? 0 : 0.45 },
            ],
            [
              ".opened-document",
              { opacity: 1, rotateX: [-85, 0] },
              { duration: reduced ? 0 : 0.6 },
            ],
          ]
        : [
            [
              ".moving-statue",
              { y: ["0%", "-75%"] },
              { duration: reduced ? 0 : 0.9 },
            ],
            [
              ".emerging-document",
              {
                opacity: [0, 1],
                x: ["32%", "25%"],
                y: ["-14%", "-5%"],
                scale: [0.06, 0.18],
              },
              { duration: reduced ? 0 : 0.6 },
            ],
            [
              ".emerging-document",
              { x: "0%", y: "0%", scale: 0.9, rotateY: [-50, 0] },
              { duration: reduced ? 0 : 0.9 },
            ],
            [
              ".folded-document",
              { opacity: 0, rotateY: 85 },
              { duration: reduced ? 0 : 0.35 },
            ],
            [
              ".opened-document",
              { opacity: 1, rotateY: [-85, 0] },
              { duration: reduced ? 0 : 0.6 },
            ],
          ],
    );
    controls.then(() => {
      if (active) callbacks.current.onComplete();
    });
    return () => {
      active = false;
      controls.stop();
    };
  }, [animate, clue.animation, reduced]);
  return (
    <motion.div
      ref={scope}
      className="discovery-layer"
      role="status"
      aria-label={
        clue.animation === "drawer"
          ? "Opening the drawer and unfolding Eleanor’s will"
          : "Lifting the statue and opening the hidden notebook"
      }
    >
      {clue.animation === "drawer" ? (
        <Image
          className="drawer-open"
          src="/assets/study-open.webp"
          alt=""
          fill
        />
      ) : (
        <div className="statue-patch">
          <div className="moving-statue" />
        </div>
      )}
      <div className="emerging-document">
        <Image
          className="folded-document"
          src={
            clue.animation === "drawer"
              ? "/assets/folded-note.webp"
              : "/assets/closed-notebook.webp"
          }
          alt=""
          fill
        />
        <Image className="opened-document" src={clue.image!} alt="" fill />
      </div>
      <button className="animation-cancel" onClick={onCancel}>
        Cancel
      </button>
    </motion.div>
  );
}
