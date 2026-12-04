"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  memo,
  useMemo,
  useCallback,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { rooms, clues, type Room, type RoomId } from "@/data/case";
import {
  useAppDispatch,
  useAppSelector,
  selectRoom,
  selectClue,
  setCollectionOpen,
  selectActiveRoom,
} from "@/store/investigation";
import { useProgress } from "@/context/progress-context";
import { useAuth } from "@/context/auth-context";
import { DiscoveryAnimation } from "./discovery-animation";
import { EvidenceCollection } from "./evidence-collection";
import styles from "./ui.module.css";
const EvidenceModal = dynamic(() => import("./evidence-modal"), {
  loading: () => (
    <p role="status" className="sr-only">
      Opening evidence…
    </p>
  ),
});
const RoomButton = memo(function RoomButton({
  room,
  onSelect,
}: {
  room: Room;
  onSelect: (id: RoomId) => void;
}) {
  return (
    <button className={styles.roomThumb} onClick={() => onSelect(room.id)}>
      <Image src={room.image} alt="" width={450} height={215} />
      <span>{room.title}</span>
    </button>
  );
});
export function Investigation() {
  const dispatch = useAppDispatch();
  const sceneRef = useRef<HTMLDivElement>(null);
  const {
    room: roomId,
    selectedClue,
    collectionOpen,
  } = useAppSelector((state) => state.investigation);
  const progress = useProgress();
  const [animating, setAnimating] = useState<string | null>(null);
  const { user } = useAuth();
  const room = useAppSelector(selectActiveRoom);
  const clue = clues.find((item) => item.id === selectedClue);
  const roomClues = useMemo(
    () => clues.filter((item) => item.room === roomId),
    [roomId],
  );
  const closeClue = useCallback(() => dispatch(selectClue(null)), [dispatch]);
  const chooseRoom = useCallback(
    (id: RoomId) => {
      setAnimating(null);
      dispatch(selectRoom(id));
    },
    [dispatch],
  );
  return (
    <main
      className={styles.investigationMain}
      style={
        {
          "--room-ratio": room.id === "dining" ? 1021 / 758 : 1672 / 941,
        } as CSSProperties
      }
    >
      <div className={styles.gameTools}>
        <span>{user ? "Your investigation" : "Explore Blackwood Manor"}</span>
        <button
          className={styles.textButton}
          onClick={() => dispatch(setCollectionOpen(true))}
        >
          Your Evidence {user && `(${progress.clues.length})`}
        </button>
      </div>
      <section
        className={styles.investigation}
        aria-label="Investigation rooms"
      >
        <div
          ref={sceneRef}
          className={styles.scene}
          style={{
            aspectRatio: room.id === "dining" ? "1021/758" : "1672/941",
          }}
        >
          <Image
            key={room.id}
            className={styles.sceneImage}
            data-evidence-open={!!clue}
            src={room.image}
            alt={`${room.title} at Blackwood Manor`}
            fill
            sizes="(max-width: 760px) 100vw, 75vw"
            priority
          />
          <div className={styles.breadcrumb}>
            Rooms <span>›</span> {room.title}
          </div>
          {!animating &&
            roomClues.map((item) => (
              <button
                key={item.id}
                className={styles.hotspot}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  width: `${item.hotspotWidth}%`,
                  height: `${item.hotspotHeight}%`,
                }}
                onClick={() =>
                  item.animation
                    ? setAnimating(item.id)
                    : dispatch(selectClue(item.id))
                }
                aria-label={`Examine ${item.title}`}
              />
            ))}
          {animating && (
            <DiscoveryAnimation
              key={animating}
              clue={clues.find((c) => c.id === animating)!}
              onCancel={() => setAnimating(null)}
              onComplete={() => {
                dispatch(selectClue(animating));
                setAnimating(null);
              }}
            />
          )}
        </div>
        <aside className={styles.roomPanel}>
          <h1>{room.title}</h1>
          {room.description && <p>{room.description}</p>}
          <nav className={styles.roomNav} aria-label="Choose a room">
            {rooms
              .filter((item) => item.id !== roomId)
              .map((item) => (
                <RoomButton key={item.id} room={item} onSelect={chooseRoom} />
              ))}
          </nav>
          <div className={styles.hint}>
            <h2>♧ Hint</h2>
            <p>
              {room.hint ||
                "Use the room previews to continue exploring the manor."}
            </p>
          </div>
        </aside>
      </section>
      {clue && (
        <EvidenceModal
          key={`${user?.id ?? "guest"}-${clue.id}`}
          clue={clue}
          anchorRef={sceneRef}
          onClose={closeClue}
        />
      )}{" "}
      {collectionOpen && (
        <EvidenceCollection
          onClose={() => dispatch(setCollectionOpen(false))}
        />
      )}
    </main>
  );
}
