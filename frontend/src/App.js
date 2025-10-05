import React from "react";
import CourseList from "./components/CourseList";
import FeedbackForm from "./components/FeedbackForm";
import Analytics from "./components/Analytics";

function App() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>Student Feedback System</h1>
      <CourseList />
      <FeedbackForm />
      <Analytics />
    </div>
  );
}

export default App;
