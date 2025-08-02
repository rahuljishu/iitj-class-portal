import React, { useState, useEffect } from 'react';

// --- TIMEZONE & LOGIC HELPERS ---

const getISTTime = () => {
  const now = new Date();
  const nowUTC = now.getTime() + (now.getTimezoneOffset() * 60000);
  return new Date(nowUTC + (330 * 60000));
};

// --- THE FIX IS HERE ---
// New function to format the countdown like a digital clock (HH:MM:SS)
const formatCountdownAsClock = (ms) => {
  if (ms < 0) return '00:00:00';
  let seconds = Math.floor(ms / 1000);
  let minutes = Math.floor(seconds / 60);
  let hours = Math.floor(minutes / 60);

  seconds = seconds % 60;
  minutes = minutes % 60;

  // Use padStart to ensure two digits (e.g., "05" instead of "5")
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
// --- END OF FIX ---

// Main component logic
function NextClassWidget({ schedule }) {
  const [nextClass, setNextClass] = useState(null);
  const [countdown, setCountdown] = useState('');
  const [statusMessage, setStatusMessage] = useState('Finding next class...');

  useEffect(() => {
    const findAndSetNextClass = () => {
      const nowIST = getISTTime();
      const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const todayName = daysOfWeek[nowIST.getDay()];

      const todaysClasses = schedule
        .map(classInfo => {
          const timeString = classInfo[todayName];
          if (!timeString || timeString === '-') return null;

          const isPM = timeString.toLowerCase().includes('pm');
          const timeParts = timeString.match(/(\d{1,2}):?(\d{2})?/g);
          if (!timeParts || timeParts.length < 1) return null;

          const startTimeStr = timeParts[0];
          let [hours, minutes] = startTimeStr.split(':').map(Number);
          minutes = minutes || 0;

          if (isPM && hours !== 12) hours += 12;
          if (!isPM && hours === 12) hours = 0;

          const classStartIST = new Date(nowIST);
          classStartIST.setHours(hours, minutes, 0, 0);

          const gracePeriodEnd = new Date(classStartIST.getTime() + 30 * 60 * 1000);
          if (gracePeriodEnd > nowIST) {
            return { ...classInfo, startTime: classStartIST };
          }
          return null;
        })
        .filter(Boolean)
        .sort((a, b) => a.startTime - b.startTime);

      if (todaysClasses.length > 0) {
        setNextClass(todaysClasses[0]);
        setStatusMessage('');
      } else {
        setNextClass(null);
        setStatusMessage('No more classes today.');
      }
    };

    findAndSetNextClass();
    const intervalId = setInterval(findAndSetNextClass, 30000);
    return () => clearInterval(intervalId);
  }, [schedule]);

  useEffect(() => {
    if (!nextClass) return;

    const timerId = setInterval(() => {
      const nowIST = getISTTime();
      const diff = nextClass.startTime.getTime() - nowIST.getTime();

      if (diff > 0) {
        // Use the new clock formatter
        setCountdown(formatCountdownAsClock(diff));
      } else if (diff <= 0 && diff > -30 * 60 * 1000) {
        setCountdown("In Progress!");
      } else {
        setCountdown('');
      }
    }, 1000);

    return () => clearInterval(timerId);
  }, [nextClass]);


  // --- RENDER LOGIC ---
  if (!nextClass) {
    return (
      <div className="next-class-widget status-widget">
        <p>{statusMessage}</p>
      </div>
    );
  }

  return (
    <div className="next-class-widget">
      <div className="widget-info">
        <h3>NEXT CLASS</h3>
        <p>{nextClass.subject}</p>
      </div>
      <div className="widget-timer">
        {countdown}
      </div>
      <div className="widget-action">
        {nextClass.link ? (
          <a href={nextClass.link} target="_blank" rel="noopener noreferrer" className="join-now-button">Join Now</a>
        ) : (
          <button className="join-now-button" disabled>TBD</button>
        )}
      </div>
    </div>
  );
}

export default NextClassWidget;