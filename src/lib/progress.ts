import {
  collection,
  setDoc,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import { getFirebase } from "./firebase";
import { isClueId } from "@/data/case";
export interface DiscoveredClue {
  clueId: string;
  discoveredAt: Timestamp;
}
export function subscribeToClues(
  uid: string,
  onChange: (clues: DiscoveredClue[], fromCache: boolean) => void,
  onError: (error: unknown) => void,
) {
  return onSnapshot(
    collection(getFirebase().db, "users", uid, "clues"),
    { includeMetadataChanges: true },
    (snapshot) => {
      const confirmed: DiscoveredClue[] = [];
      snapshot.docs.forEach((document) => {
        const data = document.data();
        if (
          !document.metadata.hasPendingWrites &&
          data.clueId === document.id &&
          isClueId(document.id) &&
          data.discoveredAt?.toDate
        )
          confirmed.push({
            clueId: document.id,
            discoveredAt: data.discoveredAt as Timestamp,
          });
      });
      onChange(confirmed, snapshot.metadata.fromCache);
    },
    onError,
  );
}
// A deterministic ID plus a transaction prevents duplicates and preserves the first timestamp.
export async function discoverClue(uid: string, clueId: string): Promise<void> {
  if (!isClueId(clueId)) throw new Error("Unknown clue");
  const ref = doc(getFirebase().db, "users", uid, "clues", clueId);
  await runTransaction(getFirebase().db, async (transaction) => {
    const existing = await transaction.get(ref);
    if (!existing.exists())
      transaction.set(ref, { clueId, discoveredAt: serverTimestamp() });
  });
}

export async function saveCurrentRoom(
  uid: string,
  room: import("@/data/case").RoomId,
) {
  const db = getFirebase().db;
  const ref = doc(db, "users", uid, "gameProgress", "blackwoodManor");
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    tx.set(
      ref,
      {
        currentRoom: room,
        updatedAt: serverTimestamp(),
        ...(!snap.exists()
          ? { startedAt: serverTimestamp(), status: "in_progress" }
          : {}),
      },
      { merge: true },
    );
  });
}
export function subscribeToRoom(
  uid: string,
  onChange: (room: import("@/data/case").RoomId) => void,
  onError: (e: unknown) => void,
) {
  return onSnapshot(
    doc(getFirebase().db, "users", uid, "gameProgress", "blackwoodManor"),
    (snapshot) => {
      const value = snapshot.data()?.currentRoom;
      if (["dining", "kitchen", "hallway", "study"].includes(value))
        onChange(value);
      else if (!snapshot.exists()) {
        onChange("dining");
        saveCurrentRoom(uid, "dining").catch(onError);
      }
    },
    onError,
  );
}
export async function initializeProfile(uid: string, displayName: string) {
  await setDoc(
    doc(getFirebase().db, "users", uid),
    { displayName, createdAt: serverTimestamp() },
    { merge: true },
  );
}
