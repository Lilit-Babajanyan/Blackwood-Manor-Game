import type { AnimationSequence } from "motion/react";
import Image from "next/image";
export function statueSequence(reduced: boolean): AnimationSequence {
  const ease = [0.22, 1, 0.36, 1] as const;
  return [
    [".statue-background", { opacity: [0, 1] }, { duration: 0 }],
    [
      ".moving-statue",
      { y: ["0%", "-75%"] },
      { duration: reduced ? 0 : 1.2, ease },
    ],
    [
      ".emerging-document",
      {
        opacity: [0, 1],
        x: ["32%", "25%"],
        y: ["-14%", "-5%"],
        scale: [0.06, 0.18],
      },
      { duration: reduced ? 0 : 0.9, ease },
    ],
    [
      ".emerging-document",
      { x: "0%", y: "0%", scale: 0.9, rotateY: [-50, 0] },
      { duration: reduced ? 0 : 1.2, ease },
    ],
    [
      ".folded-document",
      { opacity: 0, rotateY: 85 },
      { duration: reduced ? 0 : 0.7, ease },
    ],
    [
      ".opened-document",
      { opacity: [0, 1], rotateY: [-25, 0] },
      { duration: reduced ? 0 : 0.9, ease, at: "<" },
    ],
  ];
}
export function StatueInteraction() {
  return (
    <>
      <Image
        className="statue-background"
        src="/assets/hallway-without-statue.png"
        alt=""
        fill
        loading="eager"
      />
      <div className="statue-position">
        <div className="moving-statue">
          <Image
            className="statue-sprite"
            src="/assets/statue-transparent.png"
            alt=""
            width={1067}
            height={1474}
            loading="eager"
          />
        </div>
      </div>
    </>
  );
}
