import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAuth } from "../public/lib/validation";
import { clues, rooms, isClueId } from "../public/data/case";
import {
  makeStore,
  selectRoom,
  selectClue,
  resetInvestigation,
} from "../public/store/investigation";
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

import { evaluateTheory } from "../src/server/services/theory.service.js";
import { readFileSync, existsSync } from "node:fs";
test("final theory validates unordered suspects and one motive", () => {
  for (const ids of [
    ["arthur", "gladys"],
    ["gladys", "arthur"],
  ])
    assert.equal(
      evaluateTheory({ characterIds: ids, motiveId: "will" }).correct,
      true,
    );
  for (const ids of [
    ["henry"],
    ["arthur"],
    ["arthur", "henry"],
    ["arthur", "gladys", "henry"],
  ])
    assert.equal(
      evaluateTheory({ characterIds: ids, motiveId: "will" }).correct,
      false,
    );
  assert.equal(
    evaluateTheory({ characterIds: ["arthur", "gladys"], motiveId: "revenge" })
      .correct,
    false,
  );
  for (const body of [
    null,
    {},
    { characterIds: [], motiveId: "will" },
    { characterIds: ["arthur", "arthur"], motiveId: "will" },
    { characterIds: ["unknown"], motiveId: "will" },
    { characterIds: ["arthur"], motiveId: "unknown" },
  ])
    assert.throws(() => evaluateTheory(body));
});
test("every scene, character, and evidence image exists and clue IDs match the server allowlist", () => {
  const ids = JSON.parse(readFileSync("shared/clue-ids.json", "utf8"));
  assert.deepEqual([...ids].sort(), clues.map((c) => c.id).sort());
  for (const entity of [...rooms, ...clues])
    assert.ok(
      entity.image &&
        existsSync("photos" + entity.image.replace("/assets", "")),
      entity.image,
    );
});

import { createServer } from "node:net";
import { assertPortAvailable } from "../scripts/run-services.mjs";
test("the launcher reports an occupied API port before starting any services", async () => {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  try {
    await assert.rejects(
      assertPortAvailable(address.port, "API_PORT"),
      /API_PORT .*already in use/,
    );
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
  await assertPortAvailable(address.port, "API_PORT");
});
