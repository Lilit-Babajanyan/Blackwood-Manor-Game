import Image from "next/image";
import { StartGame } from "@/components/start-game";
import styles from "@/components/ui.module.css";
export default function Entrance() {
  return (
    <main className={styles.entrance}>
      <div className={styles.entranceArt}>
        <Image
          className={styles.entranceImage}
          src="/assets/entrance.webp"
          alt="Blackwood Manor at dusk"
          fill
          priority
          sizes="100vw"
        />
        <StartGame />
      </div>
      <h1 className="sr-only">Blackwood Manor: Case Files</h1>
    </main>
  );
}
