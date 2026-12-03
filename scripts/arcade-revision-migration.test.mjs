import test from "node:test";
import assert from "node:assert/strict";
import {readFile,access} from "node:fs/promises";

const migration=new URL("../backend/migrations/0029_arcade_save_revisions.sql",import.meta.url);
test("arcade save revision migration retains production-safe numbering",async()=>{
 const sql=await readFile(migration,"utf8");
 assert.match(sql,/ALTER TABLE arcade_saves ADD COLUMN revision INTEGER NOT NULL DEFAULT 1/);
 await assert.rejects(access(new URL("../backend/migrations/0020_arcade_save_revisions.sql",import.meta.url)));
});

const base = new URL("../backend/migrations/0019_arcade_progress.sql", import.meta.url);
const handler = new URL("../backend/src/index.js", import.meta.url);
const { DatabaseSync } = await import("node:sqlite");
const [baseSql, revisionSql, worker] = await Promise.all([base,migration,handler].map(url => readFile(url,"utf8")));
const upsertSql = worker.match(/prepare\("(INSERT INTO arcade_saves [^"]+)"\)\.bind\(user\.id,game,slot,version,encoded,now,now,([^)]*)\)/);
const game = "cabinet-last-ember";
const created = "2026-01-01T00:00:00Z";
const now = "2026-12-03T00:00:00Z";

function legacyFixture(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec("CREATE TABLE users(id INTEGER PRIMARY KEY); INSERT INTO users VALUES (1), (2);");
  db.exec(baseSql);
  const insert = db.prepare("INSERT INTO arcade_saves (user_id,game_key,save_key,schema_version,save_data,created_at,updated_at) VALUES (?,?,?,?,?,?,?)");
  for (const [user,slot,day] of [[1,"autosave",7],[1,"manual",9],[2,"autosave",12]]) {
    insert.run(user,game,slot,1,JSON.stringify({serialized:{day}}),created,created);
  }
  db.exec(revisionSql);
  const get = (user=1,slot="autosave") => db.prepare("SELECT * FROM arcade_saves WHERE user_id=? AND game_key=? AND save_key=?").get(user,game,slot);
  const write = (expectedRevision,day,slot="autosave") => {
    assert.ok(upsertSql,"the Worker must retain an executable arcade save statement");
    const values = {"user.id":1,game,slot,expectedRevision};
    const tail = upsertSql[2].split(",").map(key => {
      assert.ok(Object.hasOwn(values,key.trim()),"unexpected Worker parameter: "+key);
      return values[key.trim()];
    });
    return db.prepare(upsertSql[1]).run(1,game,slot,2,JSON.stringify({serialized:{day}}),now,now,...tail);
  };
  return {db,get,write};
}

test("pre-revision saves retain their payload, owner, slot and timestamps", t => {
  const {get} = legacyFixture(t);
  for (const [user,slot,day] of [[1,"autosave",7],[1,"manual",9],[2,"autosave",12]]) {
    const row = get(user,slot);
    assert.equal(row.revision,1);
    assert.equal(row.schema_version,1);
    assert.equal(row.save_data,JSON.stringify({serialized:{day}}));
    assert.equal(row.created_at,created);
    assert.equal(row.updated_at,created);
  }
});

test("first upgraded write preserves other slots and a stale device cannot replace it", t => {
  const {get,write} = legacyFixture(t);
  assert.equal(write(1,8).changes,1);
  const fresh = get();
  assert.equal(fresh.revision,2);
  assert.equal(fresh.created_at,created);
  assert.equal(fresh.updated_at,now);
  assert.equal(fresh.schema_version,2);
  assert.equal(write(1,2).changes,0);
  assert.deepEqual(get(),fresh);
  assert.equal(JSON.parse(get(1,"manual").save_data).serialized.day,9);
  assert.equal(JSON.parse(get(2).save_data).serialized.day,12);
});

test("a stale positive revision cannot recreate a save deleted after the API precheck", t => {
  const {db,get,write} = legacyFixture(t);
  const expected = get().revision;
  db.prepare("DELETE FROM arcade_saves WHERE user_id=? AND game_key=? AND save_key=?").run(1,game,"autosave");
  assert.equal(write(expected,8).changes,0);
  assert.equal(get(),undefined);
  assert.equal(write(0,3).changes,1);
  assert.equal(get().revision,1);
  assert.deepEqual(JSON.parse(get().save_data),{serialized:{day:3}});
});

test("unversioned legacy calls retain compatibility for existing and new slots", t => {
  const {get,write} = legacyFixture(t);
  assert.equal(write(null,8).changes,1);
  assert.equal(get().revision,2);
  assert.equal(write(null,4,"extra").changes,1);
  assert.equal(get(1,"extra").revision,1);
});

test("two devices cannot both create a slot observed to be absent", t => {
  const {get,write} = legacyFixture(t);
  assert.equal(get(1,"extra"),undefined);
  assert.equal(write(0,5,"extra").changes,1);
  assert.equal(write(0,2,"extra").changes,0);
  assert.equal(get(1,"extra").revision,1);
  assert.equal(JSON.parse(get(1,"extra").save_data).serialized.day,5);
});
