import Image from "next/image";
import Link from "next/link";
import { Characters } from "@/components/characters";
import { introduction } from "@/data/case";
import styles from "@/components/ui.module.css";
export default function About() {
  return (
    <main className={styles.about}>
      <section className={styles.story}>
        <Image
          src="/assets/story.webp"
          alt="A candle, white flowers, and an old photograph on a dark table"
          fill
          priority
          sizes="100vw"
          className={styles.storyImage}
        />
        <div className={styles.storyCopy}>
          <h1>
            A Dinner, a Death
            <br />a Mystery
          </h1>
          <p>{introduction}</p>
          <p>
            Can you uncover it before the clues lead
            <br className={styles.desktopBreak} /> you astray?
          </p>
        </div>
      </section>
      <section id="characters" className={styles.characters}>
        <h2 className={styles.sectionTitle}>The Characters</h2>
        <Characters />
        <div className={styles.investigationCta}>
          <div className={styles.divider} aria-hidden="true">
            ◇
          </div>
          <Link
            href="/investigation/"
            className={`${styles.button} ${styles.ornateButton}`}
          >
            Start the Investigation
          </Link>
        </div>
      </section>
    </main>
  );
}
