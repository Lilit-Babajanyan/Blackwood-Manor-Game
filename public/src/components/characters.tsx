"use client";
import Image from "next/image";
import { useEffect } from "react";
import { characters } from "@/data/case";
import {
  useAppDispatch,
  useAppSelector,
  selectSuspect,
} from "@/store/investigation";
import { Modal } from "./modal";
import styles from "./ui.module.css";
export function Characters() {
  useEffect(() => {
    if (window.location.hash === "#characters") {
      document
        .getElementById("characters")
        ?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, []);
  const dispatch = useAppDispatch();
  const selected = useAppSelector(
    (state) => state.investigation.selectedSuspect,
  );
  const character = characters.find((item) => item.id === selected);
  return (
    <>
      <div className={styles.characterGrid}>
        {characters.map((character) => (
          <button
            key={character.id}
            className={styles.characterCard}
            onClick={() => dispatch(selectSuspect(character.id))}
            aria-label={`Examine ${character.name}`}
          >
            <Image
              src={character.image}
              alt={`${character.name}, ${character.age} years old, ${character.role}`}
              width={306}
              height={558}
            />
            <span className={styles.characterCaption} aria-hidden="true">
              <span className={styles.characterName}>{character.name}</span>
              <span className={styles.characterAge}>
                {character.age} years old
              </span>
              <span className={styles.characterRole}>{character.role}</span>
            </span>
          </button>
        ))}
      </div>
      {character && (
        <Modal
          title={character.name}
          onClose={() => dispatch(selectSuspect(null))}
        >
          <p>{character.age} years old</p>
          <p>{character.role}</p>
        </Modal>
      )}
    </>
  );
}
