import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";

export function localGuestbook(offset: number, limit: number, mark?: string) {
  const folder = join(process.cwd(), "work");
  mkdirSync(folder, { recursive: true });
  const db = new DatabaseSync(join(folder, "guestbook.sqlite"));
  try {
    db.exec(
      "PRAGMA busy_timeout=2000; CREATE TABLE IF NOT EXISTS stamps(id INTEGER PRIMARY KEY, stamp TEXT NOT NULL, created_at TEXT NOT NULL)",
    );
    if (mark) {
      const result = db
        .prepare(
          "INSERT INTO stamps(stamp,created_at) SELECT ?,? WHERE (SELECT COUNT(*) FROM stamps WHERE created_at > ?) < 60",
        )
        .run(mark, new Date().toISOString(), new Date(Date.now() - 60000).toISOString());
      return result.changes === 1;
    }
    return {
      total: Number(db.prepare("SELECT COUNT(*) AS n FROM stamps").get()?.n),
      entries: db
        .prepare("SELECT stamp, created_at FROM stamps ORDER BY id DESC LIMIT ? OFFSET ?")
        .all(limit, offset),
    };
  } finally {
    db.close();
  }
}
