import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CalendarButton from './CalendarButton';
import NextClassWidget from './NextClassWidget'; // Import the new widget
import './App.css';

const days = ['Thursday', 'Saturday', 'Sunday'];

function App() {
  const [schedule, setSchedule] = useState([]);
  const [activeDay, setActiveDay] = useState(days[0]);

  useEffect(() => {
    fetch('/data/schedule.json')
      .then(response => response.json())
      .then(data => setSchedule(data));
  }, []);

  const filteredSchedule = schedule.filter(row => row[activeDay.toLowerCase()] !== '-');

  // A single, consistent component for all action buttons
  const ActionButtons = ({ classInfo }) => {
    // If the Join link exists, show the fully functional buttons
    if (classInfo.link) {
      return (
        <>
          <a href={classInfo.link} target="_blank" rel="noopener noreferrer" className="action-button join-link">
            Join Class
          </a>
          <CalendarButton classInfo={classInfo} />
          <Link to={`/course/${classInfo.id}`} className="action-button details-link">
            Details
          </Link>
        </>
      );
    } 
    // Otherwise, show the disabled "TBD" and "Reminder" buttons
    else {
      return (
        <>
          <button className="action-button" disabled>TBD</button>
          <button className="action-button" disabled>Reminder</button>
          <Link to={`/course/${classInfo.id}`} className="action-button details-link">
            Details
          </Link>
        </>
      );
    }
  };

  return (
    <>
      {/* --- RENDER THE WIDGET AT THE TOP --- */}
      <NextClassWidget schedule={schedule} />

      <h2 className="schedule-title">Course Schedule</h2>

      {/* --- DESKTOP TABLE --- */}
      <div className="table-container desktop-only">
        <table>
          <thead>
            <tr>
              <th>Slot</th>
              <th>Thursday</th>
              <th>Saturday</th>
              <th>Sunday</th>
              <th>Subjects</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map(row => (
              <tr key={row.id}>
                <td>{row.slot}</td>
                <td>{row.thursday}</td>
                <td>{row.saturday}</td>
                <td>{row.sunday}</td>
                <td>{row.subject}</td>
                <td>
                  <div className="actions-container">
                    <ActionButtons classInfo={row} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- MOBILE VIEW (TABS + CARDS) --- */}
      <div className="mobile-only">
        <div className="tabs-container">
          {days.map(day => (
            <button key={day} className={`tab-button ${activeDay === day ? 'active' : ''}`} onClick={() => setActiveDay(day)}>
              {day}
            </button>
          ))}
        </div>

        <div className="mobile-schedule-list">
          {filteredSchedule.map(row => (
            <div key={row.id} className="course-card">
              <div className="card-header">{row.subject}</div>
              <div className="card-body">
                <p><strong>Slot:</strong> {row.slot}</p>
                <p><strong>Time:</strong> {row[activeDay.toLowerCase()]}</p>
              </div>
              <div className="card-footer">
                <ActionButtons classInfo={row} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default App;