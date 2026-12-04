/* Seed Branch-2 DB with menu data only (no orders, no users, no notes).
   Source: old cluster restaurant_pos
   Target: .env.local MONGODB_URI + MONGODB_DB
   Run: node --env-file=.env.local scripts/seed-branch2.mjs */

import mongoose from "mongoose";

const SOURCE_URI =
  "mongodb+srv://pizzagr951_db_user:hJIE4oQBw8tlfHAS@cluster0.mewgb17.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const SOURCE_DB = "restaurant_pos";

const TARGET_URI = process.env.MONGODB_URI;
const TARGET_DB = process.env.MONGODB_DB || "restaurant_pos_branch2";

if (!TARGET_URI) {
  console.error("MONGODB_URI missing — run with --env-file=.env.local");
  process.exit(1);
}

/* collections copied as-is (ObjectIds preserved so recipe refs stay valid) */
const MENU_COLLECTIONS = ["categories", "products", "inventories", "recipes", "adminsettings"];

const log = (...a) => console.log("[seed-branch2]", ...a);

async function main() {
  const src = await mongoose.createConnection(SOURCE_URI, {
    dbName: SOURCE_DB,
  }).asPromise();
  const tgt = await mongoose.createConnection(TARGET_URI, {
    dbName: TARGET_DB,
  }).asPromise();

  log("source:", src.db.databaseName, "| target:", tgt.db.databaseName);

  /* wipe target menu collections (idempotent re-run) */
  for (const c of MENU_COLLECTIONS) {
    await tgt.db.collection(c).deleteMany({});
  }
  log("target menu collections cleared");

  let total = 0;
  for (const c of MENU_COLLECTIONS) {
    const docs = await src.db.collection(c).find({}).toArray();
    if (docs.length) {
      await tgt.db.collection(c).insertMany(docs, { ordered: false });
    }
    total += docs.length;
    log(`${c}: ${docs.length}`);
  }

  /* category counter = max seq so new categories continue numbering */
  const cats = await tgt.db.collection("categories").find({}).project({ seq: 1 }).toArray();
  const maxCatSeq = cats.reduce((m, c) => Math.max(m, c.seq || 0), 0);
  await tgt.db.collection("counters").updateOne(
    { key: "category" },
    { $set: { seq: maxCatSeq } },
    { upsert: true }
  );
  /* order counter starts fresh at 0 — Branch-2 ke liye naye orders */
  await tgt.db.collection("counters").updateOne(
    { key: "order" },
    { $set: { seq: 0 } },
    { upsert: true }
  );
  log(`counters: category=${maxCatSeq}, order=0`);

  /* sanity: koi orders/users/notes copy na huay hon */
  for (const c of ["orders", "users", "dailynotes", "otpcodes", "revokedtokens"]) {
    const n = await tgt.db.collection(c).countDocuments();
    log(`${c}: ${n} (expected 0)`);
  }

  log(`DONE — ${total} menu docs copied to ${TARGET_DB}`);
  await src.close();
  await tgt.close();
}

main().catch((err) => {
  console.error("[seed-branch2] FAILED", err);
  process.exit(1);
});
