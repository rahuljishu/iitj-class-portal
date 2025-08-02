import React from 'react';
import { useParams, Link } from 'react-router-dom';

function CoursePage() {
  const { courseId } = useParams();

  return (
    <div className="course-details">
      <Link to="/" className="back-link">← Back to Full Schedule</Link>
      <h1>{courseId.replace(/-/g, ' ').toUpperCase()}</h1>
      <p>This is where the syllabus, lecture notes, and recordings will go for this course.</p>
      {/* We will add the logic to fetch and display notes here later */}
    </div>
  );
}

export default CoursePage;