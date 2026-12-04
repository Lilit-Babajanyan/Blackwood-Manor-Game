export type RoomId = "dining" | "kitchen" | "hallway" | "study";
export interface Room {
  id: RoomId;
  title: string;
  image: string;
  description: string;
  hint: string;
}
export interface Clue {
  id: string;
  title: string;
  room: RoomId;
  description: string;
  quotation?: string;
  x: number;
  y: number;
  hotspotWidth: number;
  hotspotHeight: number;
  format: "frame" | "parchment";
  image?: string;
  animation?: "drawer" | "statue" | "letter";
  readableImage?: boolean;
}
export interface Character {
  id: string;
  name: string;
  role: string;
  age: number;
  image: string;
}
export const characters: Character[] = [
  {
    id: "eleonore",
    name: "Eleonore Whitmore",
    role: "Owner of the Estate",
    age: 55,
    image: "/assets/eleonore-card.webp",
  },
  {
    id: "arthur",
    name: "Arthur Whitmore",
    role: "Eleonore’s Husband",
    age: 43,
    image: "/assets/arthur-card.webp",
  },
  {
    id: "gladys",
    name: "Gladys Lynch",
    role: "Maid",
    age: 26,
    image: "/assets/gladys-card.webp",
  },
  {
    id: "henry",
    name: "Henry Collins",
    role: "Family Solicitor",
    age: 48,
    image: "/assets/henry-card.webp",
  },
];
export const rooms: Room[] = [
  {
    id: "dining",
    title: "Dining Room",
    image: "/assets/dining.webp",
    description:
      "An elegant and stylish dining room where the whole family gathered for dinner. It was here that the first clues were discovered.",
    hint: "Carefully examine the table and pay attention to the details. Sometimes the most important clues are hidden in plain sight.",
  },
  {
    id: "kitchen",
    title: "Kitchen",
    image: "/assets/kitchen.webp",
    description:
      "Dinner preparations have ended, but the kitchen still holds traces of the evening. Look closely at the books on the table.",
    hint: "A familiar hand can leave an unfamiliar message.",
  },
  {
    id: "hallway",
    title: "Corridor / Living Room",
    image: "/assets/hallway.webp",
    description:
      "A quiet corridor connects the rooms of the manor. The household records may tell a different story from its guests.",
    hint: "Examine the visitors’ book and the objects on the console table.",
  },
  {
    id: "study",
    title: "Eleonore’s Cabinet",
    image: "/assets/study.webp",
    description:
      "Eleonore’s private cabinet. Her correspondence and final intentions remain among her personal effects.",
    hint: "Some decisions are kept behind closed drawers.",
  },
];
export const clues: Clue[] = [
  {
    id: "arthurs-letter",
    animation: "letter",
    title: "Arthur’s Letter",
    room: "dining",
    description:
      "At the edge of the table, near Arthur’s place, a folded letter addressed to Eleonore was found. The paper is slightly crumpled, and the last line is partially smudged.",
    quotation:
      "We need to talk before you make your final decision. After tonight, everything will change. I hope you understand what your stubbornness will lead to.",
    x: 93,
    y: 56,
    hotspotWidth: 12,
    hotspotHeight: 6,
    format: "frame",
    image: "/assets/arthurs-letter.webp",
  },
  {
    id: "apple-strudel",
    title: "Eleonore’s Dessert",
    room: "dining",
    description:
      "An almost untouched apple strudel remained on the plate. The dessert was prepared by Gladys at the request of Henry Collins (according to Gladys). Other guests also received the same dessert. According to those present, no one noticed anything unusual during dinner. Laboratory analysis identified fictional Substance B in the apple strudel. In this story, its combination with Substance A on Eleonore’s silver fork caused the fatal poisoning.",
    x: 26,
    y: 73,
    hotspotWidth: 16,
    hotspotHeight: 12,
    format: "frame",
    image: "/assets/apple-strudel.webp",
  },
  {
    id: "silver-fork",
    title: "Silver Fork",
    room: "dining",
    description:
      "An ordinary silver dessert fork, outwardly indistinguishable from the other cutlery. Laboratory analysis revealed traces of fictional Substance A on its surface. No similar traces were found on the other utensils.",
    x: 14.5,
    y: 74,
    hotspotWidth: 12,
    hotspotHeight: 9,
    format: "frame",
    image: "/assets/silver-fork.webp",
  },
  {
    id: "gladys-notebook",
    title: "Gladys’s Notebook",
    room: "kitchen",
    description:
      "In Gladys’s notebook, there is a list of duties related to dinner preparation. Most of the entries are ordinary: serving times, dish cleanup, and the mistress’s instructions. One line was crossed out and rewritten in a different hand or with a noticeably heavier pen pressure. Nearby, a note about preparing dessert for Eleonore has been preserved. On the next page, Gladys wrote:",
    quotation:
      "Mr. Whitmore requested that everything go off without any unnecessary noise.",
    x: 79,
    y: 49,
    hotspotWidth: 11,
    hotspotHeight: 7,
    format: "frame",
    image: "/assets/gladys-notebook.webp",
  },
  {
    id: "unfinished-note",
    title: "Unfinished Note",
    room: "kitchen",
    description:
      "Between the pages of an old recipe book, a small piece of paper folded into quarters was discovered. The note is unsigned, but the handwriting resembles Arthur’s letter found in the dining room. The note names neither the event nor the specific promise. By itself, the text does not prove a crime, but the similarity of the handwriting and the place of discovery deserve attention.",
    quotation:
      "When it’s all over, you will receive what was promised. Until then, tell no one about our conversation. Especially her.",
    x: 39,
    y: 70,
    hotspotWidth: 14,
    hotspotHeight: 9,
    format: "frame",
    image: "/assets/unfinished-note.webp",
  },
  {
    id: "eleanors-will",
    title: "Eleonore’s Will",
    room: "study",
    description: "",
    x: 45,
    y: 75,
    hotspotWidth: 24,
    hotspotHeight: 17,
    format: "parchment",
    image: "/assets/will.webp",
    readableImage: true,
    animation: "drawer",
  },
  {
    id: "visitors-book",
    title: "Visitors’ Book",
    room: "hallway",
    description: "",
    x: 26,
    y: 71,
    hotspotWidth: 20,
    hotspotHeight: 16,
    format: "parchment",
    image: "/assets/visitors-book.webp",
    readableImage: true,
  },
  {
    id: "telephone-log",
    title: "Telephone Log",
    room: "hallway",
    description: "",
    x: 81,
    y: 27,
    hotspotWidth: 7,
    hotspotHeight: 18,
    format: "parchment",
    image: "/assets/telephone-log.webp",
    readableImage: true,
    animation: "statue",
  },
];
export function isClueId(value: string): boolean {
  return clues.some((clue) => clue.id === value);
}
export const motives = [
  { id: "wealth", label: "To retain control of Eleonore’s wealth." },
  { id: "will", label: "To prevent Eleonore from changing her will." },
  { id: "accounts", label: "To conceal financial wrongdoing." },
  { id: "revenge", label: "To take revenge for a personal grievance." },
];
export const introduction =
  "A quiet dinner at Blackwood Manor turns into a night of mystery when Eleonore Whitmore is found dead at the table. Four people were present, each with secrets of their own. Behind polite smiles and carefully chosen words lies a truth someone is desperate to hide.";
