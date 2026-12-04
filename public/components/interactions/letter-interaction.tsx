import type { AnimationSequence } from "motion/react";

export function letterSequence(reduced: boolean): AnimationSequence {
  const ease = [0.22, 1, 0.36, 1] as const;
  return [
    [
      ".emerging-document",
      {
        opacity: [0, 1],
        scale: [0.18, 0.82],
        x: ["36%", "0%"],
        y: ["8%", "0%"],
        rotateZ: [-8, 0],
      },
      { duration: reduced ? 0 : 1.15, ease },
    ],
    [
      ".letter-flap",
      { rotateX: [0, 165], opacity: [1, 0] },
      { duration: reduced ? 0 : 0.9, ease, at: reduced ? 0 : "-0.15" },
    ],
    [
      ".folded-document",
      { opacity: 0, y: "8%", scale: 0.96 },
      { duration: reduced ? 0 : 0.7, ease, at: "<" },
    ],
    [
      ".opened-document",
      { opacity: [0, 1], y: ["12%", "0%"], rotateX: [-14, 0] },
      { duration: reduced ? 0 : 1, ease, at: "<" },
    ],
  ];
}
