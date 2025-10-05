-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  course_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_name TEXT NOT NULL,
  course_code TEXT UNIQUE NOT NULL,
  instructor_name TEXT
);

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
  feedback_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL,
  student_name TEXT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  submitted_at DATETIME DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);