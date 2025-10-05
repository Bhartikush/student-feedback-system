// server.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// Paths
const DB_PATH = path.join(__dirname, 'database.sqlite');
const MIGRATIONS_PATH = path.join(__dirname, 'migrations.sql');

// Create DB file if it doesn't exist
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, '');
  console.log('Created new database file.');
}

// Connect to SQLite
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error('SQLite connection error:', err.message);
  else console.log('Connected to SQLite database.');
});

// Apply migrations
const migrationsSQL = fs.readFileSync(MIGRATIONS_PATH, 'utf8');
db.exec(migrationsSQL, (err) => {
  if (err) console.error('Migration error:', err.message);
  else console.log('Database migrations applied successfully.');
});

// ------------------- Courses CRUD -------------------

// Create a course
app.post('/courses', (req, res) => {
  const { course_name, course_code, instructor_name } = req.body;
  const sql = 'INSERT INTO courses(course_name, course_code, instructor_name) VALUES (?,?,?)';
  db.run(sql, [course_name, course_code, instructor_name], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ course_id: this.lastID });
  });
});

// List all courses with average rating & total feedback
app.get('/courses', (req, res) => {
  const sql = `
    SELECT c.course_id, c.course_name, c.course_code, c.instructor_name,
           IFNULL(avg_stats.average_rating, 0) as average_rating,
           IFNULL(cnt.total_feedback, 0) as total_feedback
    FROM courses c
    LEFT JOIN (
      SELECT course_id, ROUND(AVG(rating),2) as average_rating
      FROM feedback GROUP BY course_id
    ) avg_stats ON avg_stats.course_id = c.course_id
    LEFT JOIN (
      SELECT course_id, COUNT(*) as total_feedback
      FROM feedback GROUP BY course_id
    ) cnt ON cnt.course_id = c.course_id;
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Update a course
app.put('/courses/:id', (req, res) => {
  const id = req.params.id;
  const { course_name, course_code, instructor_name } = req.body;
  const sql = 'UPDATE courses SET course_name=?, course_code=?, instructor_name=? WHERE course_id=?';
  db.run(sql, [course_name, course_code, instructor_name, id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ changes: this.changes });
  });
});

// Delete a course
app.delete('/courses/:id', (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM courses WHERE course_id=?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// ------------------- Feedback -------------------

// Submit feedback
app.post('/feedback', (req, res) => {
  const { course_id, student_name, rating, comment } = req.body;
  const sql = 'INSERT INTO feedback(course_id, student_name, rating, comment) VALUES (?,?,?,?)';
  db.run(sql, [course_id, student_name, rating, comment], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ feedback_id: this.lastID });
  });
});

// Get all feedback for a course
app.get('/feedback/course/:id', (req, res) => {
  const id = req.params.id;
  db.all('SELECT * FROM feedback WHERE course_id = ? ORDER BY submitted_at DESC', [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ------------------- Analytics -------------------

// Aggregated rating stats
app.get('/analytics/course/:id', (req, res) => {
  const id = req.params.id;
  const sql = `
    SELECT
      ROUND(AVG(rating),2) as average_rating,
      COUNT(*) as total_feedback,
      SUM(CASE WHEN rating=1 THEN 1 ELSE 0 END) as r1,
      SUM(CASE WHEN rating=2 THEN 1 ELSE 0 END) as r2,
      SUM(CASE WHEN rating=3 THEN 1 ELSE 0 END) as r3,
      SUM(CASE WHEN rating=4 THEN 1 ELSE 0 END) as r4,
      SUM(CASE WHEN rating=5 THEN 1 ELSE 0 END) as r5
    FROM feedback
    WHERE course_id = ?;
  `;
  db.get(sql, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    const result = {
      average_rating: row.average_rating || 0,
      total_feedback: row.total_feedback || 0,
      rating_distribution: {
        '1': row.r1 || 0,
        '2': row.r2 || 0,
        '3': row.r3 || 0,
        '4': row.r4 || 0,
        '5': row.r5 || 0
      }
    };
    res.json(result);
  });
});

// ------------------- Start server -------------------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
