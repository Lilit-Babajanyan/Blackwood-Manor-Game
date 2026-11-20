import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAuth } from "../src/lib/validation";
import { clues, rooms, isClueId } from "../src/data/case";
import {
  makeStore,
  selectRoom,
  selectClue,
  resetInvestigation,
} from "../src/store/investigation";
test("registration validates names, email, password strength and confirmation", () => {
  const valid = {
    name: "Detective",
    email: "detective@example.com",
    password: "Secret123!",
    confirmation: "Secret123!",
  };
  assert.equal(validateAuth(valid, "register"), null);
  for (const fields of [
    { ...valid, name: " " },
    { ...valid, email: "invalid" },
    { ...valid, password: "123" },
    { ...valid, confirmation: "different" },
  ])
    assert.ok(validateAuth(fields, "register"));
  assert.equal(
    validateAuth({ ...valid, name: "", confirmation: "" }, "login"),
    null,
  );
});
test("room navigation closes evidence and reset clears interface state", () => {
  const store = makeStore();
  store.dispatch(selectClue("arthurs-letter"));
  store.dispatch(selectRoom("study"));
  assert.equal(store.getState().investigation.selectedClue, null);
  assert.equal(store.getState().investigation.room, "study");
  store.dispatch(resetInvestigation());
  assert.equal(store.getState().investigation.room, "dining");
});
test("clue IDs are unique and point to existing rooms", () => {
  assert.equal(new Set(clues.map((item) => item.id)).size, clues.length);
  for (const clue of clues) {
    assert.ok(rooms.some((room) => room.id === clue.room));
    assert.ok(clue.x >= 0 && clue.x <= 100 && clue.y >= 0 && clue.y <= 100);
    assert.ok(clue.hotspotWidth > 0 && clue.hotspotHeight > 0);
    assert.ok(clue.x - clue.hotspotWidth / 2 >= 0);
    assert.ok(clue.x + clue.hotspotWidth / 2 <= 100);
    assert.ok(clue.y - clue.hotspotHeight / 2 >= 0);
    assert.ok(clue.y + clue.hotspotHeight / 2 <= 100);
  }
  assert.equal(isClueId("nonexistent"), false);
});

import { validateSubmission, judgeTheory } from "../functions/src/validation";
test("final theory treats people as an unordered set and checks the motive", () => {
  for (const ids of [
    ["arthur", "gladys"],
    ["gladys", "arthur"],
  ])
    assert.equal(
      judgeTheory(validateSubmission({ characterIds: ids, motiveId: "will" })),
      true,
    );
  for (const ids of [
    ["arthur"],
    ["gladys"],
    ["henry"],
    ["arthur", "henry"],
    ["gladys", "henry"],
    ["arthur", "gladys", "henry"],
  ])
    assert.equal(
      judgeTheory(validateSubmission({ characterIds: ids, motiveId: "will" })),
      false,
    );
  for (const motiveId of ["wealth", "accounts", "revenge"])
    assert.equal(
      judgeTheory(
        validateSubmission({ characterIds: ["arthur", "gladys"], motiveId }),
      ),
      false,
    );
  for (const data of [
    null,
    {},
    { characterIds: [], motiveId: "will" },
    { characterIds: ["arthur", "arthur"], motiveId: "will" },
    { characterIds: ["intruder"], motiveId: "will" },
    { characterIds: ["arthur"], motiveId: "unknown" },
    { characterIds: ["arthur"], motiveId: "will", correct: true },
  ])
    assert.throws(() => validateSubmission(data));
});
