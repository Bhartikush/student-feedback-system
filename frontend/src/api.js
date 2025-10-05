const API_BASE = "http://localhost:4000";

// Courses
export async function fetchCourses() {
  const res = await fetch(`${API_BASE}/courses`);
  return res.json();
}

export async function addCourse(course) {
  const res = await fetch(`${API_BASE}/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(course),
  });
  return res.json();
}

// Feedback
export async function submitFeedback(feedback) {
  const res = await fetch(`${API_BASE}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(feedback),
  });
  return res.json();
}

// Analytics
export async function fetchAnalytics(courseId) {
  const res = await fetch(`${API_BASE}/analytics/course/${courseId}`);
  return res.json();
}
