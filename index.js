const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

// Connect or create SQLite DB
const db = new sqlite3.Database("./mydb.sqlite", (err) => {
  if (err) console.error("DB Error:", err);
  else console.log(" Connected to SQLite");
});

// Create table if it doesn't exist
db.run(`
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    selected_text TEXT,
    comment TEXT
  )
`);

// POST - Add comment with selected text
app.post("/comment_post", (req, res) => {
  const { selected_text, comment } = req.body;
  if (!selected_text || !comment) {
    return res.status(400).json({ error: "Selected text and comment are required" });
  }
  db.run(
    "INSERT INTO comments (selected_text, comment) VALUES (?, ?)",
    [selected_text, comment],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

// GET - Fetch all comments
app.get("/comment_get", (req, res) => {
  db.all("SELECT * FROM comments ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// DELETE - Clear all comments
app.delete("/comment_clear", (req, res) => {
  db.run("DELETE FROM comments", [], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "All comments deleted" });
  });
});

// Start server
app.listen(3000, "0.0.0.0", () =>
  console.log("🚀 Server running at http://localhost:3000")
);

