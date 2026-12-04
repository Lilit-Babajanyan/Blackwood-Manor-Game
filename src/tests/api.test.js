import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createApp } from "../server/app.js";
import { User, DiscoveredClue } from "../server/models/index.js";
import { sequelize } from "../server/config/database.js";
import { validClueIds } from "../server/services/clue.service.js";
import { setupDatabase } from "../server/setup-database.js";
const app = createApp();
const origin = "http://127.0.0.1:3000";
const mutation = (agent, path) =>
  agent.post(path).set("Origin", origin).set("X-CSRF-Protection", "1");
const alice = request.agent(app);
const bob = request.agent(app);
let aliceId;
const suffix = crypto.randomUUID();
const email = `detective-${suffix}@example.com`;
const password = "LocalPassword123!";
before(async () => {
  assert.equal(
    process.env.DB_NAME,
    "blackwood_manor_test",
    "Tests must use the disposable test database.",
  );
  await sequelize.authenticate();
});
after(async () => {
  await sequelize.close();
});
test("database setup creates a fresh schema, preserves rows when repeated, and enforces clue constraints", async () => {
  const schema = `setup_test_${crypto.randomUUID().replaceAll("-", "")}`;
  const rollback = new Error("Rollback temporary setup test");
  await assert.rejects(
    sequelize.transaction(async (transaction) => {
      const query = (sql) => sequelize.query(sql, { transaction });
      await query(`CREATE SCHEMA "${schema}"`);
      await query(`SET LOCAL search_path TO "${schema}"`);
      await setupDatabase(transaction);
      await query(`INSERT INTO "Users" ("username", "email", "passwordHash", "createdAt", "updatedAt")
        VALUES ('Setup test', 'setup@example.com', 'test-hash', NOW(), NOW())`);
      await query(
        `INSERT INTO "DiscoveredClues" ("userId", "clueId") VALUES (1, 'arthurs-letter')`,
      );
      await setupDatabase(transaction);
      const [rows] = await query(
        `SELECT "userId", "clueId", "discoveredAt" FROM "DiscoveredClues"`,
      );
      assert.equal(rows.length, 1);
      assert.equal(rows[0].userId, 1);
      assert.equal(rows[0].clueId, "arthurs-letter");
      assert.ok(rows[0].discoveredAt);
      await query("SAVEPOINT duplicate_clue");
      await assert.rejects(
        query(
          `INSERT INTO "DiscoveredClues" ("userId", "clueId") VALUES (1, 'arthurs-letter')`,
        ),
        (error) => error.name === "SequelizeUniqueConstraintError",
      );
      await query("ROLLBACK TO SAVEPOINT duplicate_clue");
      await query(`DELETE FROM "Users" WHERE "id" = 1`);
      const [remaining] = await query(`SELECT * FROM "DiscoveredClues"`);
      assert.equal(remaining.length, 0);
      throw rollback;
    }),
    (error) => error === rollback,
  );
});
test("protected endpoints reject guests and CSRF rejects untrusted or missing origins", async () => {
  await request(app).get("/api/clues").expect(401);
  await request(app).get("/api/auth/me").expect(401);
  await request(app).post("/api/auth/register").send({}).expect(403);
  await request(app)
    .post("/api/auth/register")
    .set("Origin", "https://evil.example")
    .set("X-CSRF-Protection", "1")
    .send({})
    .expect(403);
  await request(app)
    .post("/api/auth/register")
    .set("Origin", origin)
    .send({})
    .expect(403);
});
test("registration validates, normalizes email, hashes passwords, and sets an HttpOnly cookie", async () => {
  for (const body of [
    {},
    { username: "", email, password },
    { username: "D", email: "invalid", password },
    { username: "D", email, password: "tiny" },
    { username: "D", email, password: "😀".repeat(30) },
    { username: "D", email, password, userId: 99 },
  ])
    await mutation(alice, "/api/auth/register").send(body).expect(400);
  const response = await mutation(alice, "/api/auth/register")
    .send({
      username: " Detective ",
      email: ` ${email.toUpperCase()} `,
      password,
    })
    .expect(201);
  assert.equal(response.body.user.email, email);
  assert.equal(response.body.user.username, "Detective");
  assert.equal(response.body.user.passwordHash, undefined);
  aliceId = response.body.user.id;
  const cookie = response.headers["set-cookie"][0];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\//);
  assert.ok(!JSON.stringify(response.body).includes(password));
  const row = await User.scope("withPassword").findByPk(aliceId);
  assert.notEqual(row.passwordHash, password);
  assert.equal(await bcrypt.compare(password, row.passwordHash), true);
  await mutation(request(app), "/api/auth/register")
    .send({ username: "Duplicate", email, password })
    .expect(409);
});
test("session restores through me; incorrect credentials and forged or expired tokens are rejected", async () => {
  const me = await alice.get("/api/auth/me").expect(200);
  assert.equal(me.body.user.id, aliceId);
  assert.equal(me.body.user.passwordHash, undefined);
  await mutation(request(app), "/api/auth/login")
    .send({ email, password: "Wrong123!" })
    .expect(401);
  await request(app)
    .get("/api/clues")
    .set("Cookie", "blackwood_session=forged")
    .expect(401);
  const expired = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(aliceId),
    issuer: "blackwood-manor",
    audience: "blackwood-game",
    expiresIn: -1,
  });
  await request(app)
    .get("/api/clues")
    .set("Cookie", `blackwood_session=${expired}`)
    .expect(401);
});
test("discoveries are allowlisted, automatic writes are idempotent, and database prevents concurrent duplicates", async () => {
  await mutation(alice, "/api/clues").send({ clueId: "invented" }).expect(400);
  await mutation(alice, "/api/clues")
    .send({ clueId: "apple-strudel", userId: 999 })
    .expect(400);
  const first = await mutation(alice, "/api/clues")
    .send({ clueId: "apple-strudel" })
    .expect(201);
  const duplicate = await mutation(alice, "/api/clues")
    .send({ clueId: "apple-strudel" })
    .expect(200);
  assert.equal(first.body.clue.discoveredAt, duplicate.body.clue.discoveredAt);
  const responses = await Promise.all(
    Array.from({ length: 5 }, () =>
      mutation(alice, "/api/clues").send({ clueId: "silver-fork" }),
    ),
  );
  assert.ok(responses.every((r) => [200, 201].includes(r.status)));
  assert.equal(
    await DiscoveredClue.count({
      where: { userId: aliceId, clueId: "silver-fork" },
    }),
    1,
  );
  for (const clueId of validClueIds)
    await mutation(alice, "/api/clues")
      .send({ clueId })
      .expect((r) => assert.ok([200, 201].includes(r.status)));
  const list = await alice.get("/api/clues").expect(200);
  assert.equal(list.body.clues.length, 8);
  assert.equal(new Set(list.body.clues).size, 8);
});
test("a second account has an independent collection and cannot choose another user identity", async () => {
  const response = await mutation(bob, "/api/auth/register")
    .send({
      username: "Second Detective",
      email: `second-${suffix}@example.com`,
      password,
    })
    .expect(201);
  assert.notEqual(response.body.user.id, aliceId);
  assert.deepEqual((await bob.get("/api/clues").expect(200)).body.clues, []);
  await mutation(bob, "/api/clues")
    .send({ clueId: "arthurs-letter" })
    .expect(201);
  const own = await bob.get(`/api/clues?userId=${aliceId}`).expect(200);
  assert.deepEqual(own.body.clues, ["arthurs-letter"]);
});
test("logout clears the cookie, blocks access, and login restores all persisted discoveries", async () => {
  const response = await mutation(alice, "/api/auth/logout")
    .send({})
    .expect(204);
  assert.match(response.headers["set-cookie"][0], /Expires=Thu, 01 Jan 1970/);
  await alice.get("/api/clues").expect(401);
  await mutation(alice, "/api/auth/login")
    .send({ email, password })
    .expect(200);
  assert.equal(
    (await alice.get("/api/clues").expect(200)).body.clues.length,
    8,
  );
  // A new device gets its own cookie but reads the same PostgreSQL records.
  const device = request.agent(app);
  await mutation(device, "/api/auth/login")
    .send({ email, password })
    .expect(200);
  assert.equal(
    (await device.get("/api/clues").expect(200)).body.clues.length,
    8,
  );
});
test("server validates the existing accusation without adding a table or exposing the answer early", async () => {
  const good = await mutation(alice, "/api/theory")
    .send({ characterIds: ["gladys", "arthur"], motiveId: "will" })
    .expect(200);
  assert.equal(good.body.correct, true);
  assert.match(good.body.explanation, /mastermind/);
  const bad = await mutation(alice, "/api/theory")
    .send({ characterIds: ["henry"], motiveId: "wealth" })
    .expect(200);
  assert.deepEqual(bad.body, { correct: false });
  await mutation(alice, "/api/theory")
    .send({ characterIds: ["arthur", "arthur"], motiveId: "will" })
    .expect(400);
  await mutation(alice, "/api/theory")
    .send({ characterIds: ["arthur"], motiveId: "invented" })
    .expect(400);
});
test("login rate limiting returns a consistent error after repeated failed attempts", async () => {
  let response;
  for (let i = 0; i < 22; i++) {
    response = await mutation(request(app), "/api/auth/login").send({
      email: `missing-${suffix}@example.com`,
      password,
    });
    if (response.status === 429) break;
  }
  assert.equal(response.status, 429);
  assert.equal(response.body.error.code, "RATE_LIMITED");
});

test("a database connection failure becomes a safe 503 response", async () => {
  const { execFileSync } = await import("node:child_process");
  const output = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
  import request from 'supertest';
  import jwt from 'jsonwebtoken';
  import {createApp} from './server/app.js';
  import {sequelize} from './server/config/database.js';
  const token=jwt.sign({},process.env.JWT_SECRET,{subject:'1',issuer:'blackwood-manor',audience:'blackwood-game',expiresIn:'1h'});
  const response=await request(createApp()).get('/api/clues').set('Cookie','blackwood_session='+token);
  console.log(JSON.stringify({status:response.status,body:response.body}));
  await sequelize.close();
 `,
    ],
    {
      cwd: process.cwd(),
      env: { ...process.env, DB_PORT: "1", DATABASE_URL: "" },
      encoding: "utf8",
      timeout: 15000,
    },
  );
  const response = JSON.parse(output.trim());
  assert.equal(response.status, 503);
  assert.equal(response.body.error.code, "DATABASE_UNAVAILABLE");
  assert.ok(!JSON.stringify(response.body).includes("passwordHash"));
});

test("production registration uses a host-only Secure HttpOnly cookie", async () => {
  const { execFileSync } = await import("node:child_process");
  const output = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
  import request from 'supertest';
  import {createApp} from './server/app.js';
  import {sequelize} from './server/config/database.js';
  const response=await request(createApp()).post('/api/auth/register').set('Origin','https://blackwood.example').set('X-CSRF-Protection','1').send({username:'Production Cookie Test',email:'production-'+crypto.randomUUID()+'@example.com',password:'LocalPassword123!'});
  const cookie=response.headers['set-cookie']?.[0]||'';
  console.log(JSON.stringify({status:response.status,flags:[cookie.startsWith('__Host-blackwood_session='),cookie.includes('HttpOnly'),cookie.includes('Secure'),cookie.includes('SameSite=Lax'),cookie.includes('Path=/'),!cookie.includes('Domain=')]}));
  await sequelize.close();
 `,
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "production",
        TRUSTED_ORIGINS: "https://blackwood.example",
      },
      encoding: "utf8",
      timeout: 15000,
    },
  );
  const response = JSON.parse(output.trim());
  assert.equal(response.status, 201);
  assert.ok(response.flags.every(Boolean));
});

test("an occupied API port fails visibly instead of reporting ready and exiting successfully", async () => {
  const { createServer } = await import("node:net");
  const { execFileSync } = await import("node:child_process");
  const occupied = createServer();
  await new Promise((resolve) => occupied.listen(0, "127.0.0.1", resolve));
  const port = occupied.address().port;
  try {
    assert.throws(
      () =>
        execFileSync(process.execPath, ["server/server.js"], {
          cwd: process.cwd(),
          env: { ...process.env, HOST: "127.0.0.1", PORT: String(port) },
          encoding: "utf8",
          stdio: "pipe",
          timeout: 15000,
        }),
      (error) => {
        assert.equal(error.status, 1);
        assert.match(error.stderr, /port .*already in use/);
        assert.ok(!error.stdout.includes("API ready"));
        return true;
      },
    );
  } finally {
    await new Promise((resolve) => occupied.close(resolve));
  }
});
