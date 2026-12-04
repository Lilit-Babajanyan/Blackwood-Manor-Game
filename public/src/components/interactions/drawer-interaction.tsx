import Image from "next/image";
import type { AnimationSequence } from "motion/react";
export function drawerSequence(reduced: boolean): AnimationSequence {
  const ease = [0.22, 1, 0.36, 1] as const;
  return [
    [
      ".drawer-open",
      {
        opacity: [0, 1],
      },
      { duration: reduced ? 0 : 1.2, ease },
    ],
    [
      ".emerging-document",
      {
        opacity: [0, 1],
        x: ["-5%", "-12%"],
        y: ["30%", "-14%"],
        scale: [0.08, 0.2],
      },
      { duration: reduced ? 0 : 0.9, ease, at: reduced ? 0 : "-0.25" },
    ],
    [
      ".emerging-document",
      { x: "0%", y: "0%", scale: 0.9, rotateZ: [-12, 0] },
      { duration: reduced ? 0 : 1.1, ease },
    ],
    [
      ".folded-document",
      { opacity: 0, rotateX: 85 },
      { duration: reduced ? 0 : 0.7, ease },
    ],
    [
      ".opened-document",
      { opacity: [0, 1], rotateX: [-25, 0] },
      { duration: reduced ? 0 : 0.9, ease, at: "<" },
    ],
  ];
}
export function DrawerInteraction() {
  return (
    <Image
      className="drawer-open"
      src="/assets/study-open.webp"
      alt=""
      fill
      loading="eager"
    />
  );
}
