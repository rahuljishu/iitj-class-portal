import React from 'react';

// --- Helper Functions (with the fix) ---

const parseTime = (timeStr) => {
  if (!timeStr) return null; // Safety check
  const [hour, minute] = timeStr.match(/\d+/g).map(Number);
  const isPM = timeStr.toLowerCase().includes('pm');
  let finalHour = hour;
  if (isPM && hour !== 12) finalHour += 12;
  if (!isPM && hour === 12) finalHour = 0; // Midnight case
  return { hour: finalHour, minute: minute || 0 };
};

const getNextDateForDay = (dayIndex) => { // 0=Sun, 1=Mon...
  const today = new Date();
  const resultDate = new Date(today.getTime());
  resultDate.setDate(today.getDate() + (dayIndex + 7 - today.getDay()) % 7);
  return resultDate;
};

const formatToGoogleDate = (date) => date.toISOString().replace(/-|:|\.\d+/g, '');

function CalendarButton({ classInfo }) {
  const handleCreateReminder = () => {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const rruleDays = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    
    let recurrenceDays = [];
    let firstEventDayIndex = -1;

    daysOfWeek.forEach((day, index) => {
      if (classInfo[day.toLowerCase()] && classInfo[day.toLowerCase()] !== '-') {
        recurrenceDays.push(rruleDays[index]);
        if (firstEventDayIndex === -1) {
          firstEventDayIndex = index;
        }
      }
    });

    if (firstEventDayIndex === -1) return;

    const timeString = classInfo[daysOfWeek[firstEventDayIndex].toLowerCase()];
    
    // THE FIX IS HERE: Use a Regular Expression to split on ANY dash with or without spaces.
    const [startTimeStr, endTimeStr] = timeString.split(/\s*[-–]\s*/);

    if (!startTimeStr || !endTimeStr) return; // Exit if split failed

    const start = parseTime(startTimeStr);
    const end = parseTime(endTimeStr);

    const firstEventDate = getNextDateForDay(firstEventDayIndex);
    const startDate = new Date(firstEventDate);
    startDate.setHours(start.hour, start.minute, 0, 0);
    const endDate = new Date(firstEventDate);
    endDate.setHours(end.hour, end.minute, 0, 0);

    const recurrenceRule = `RRULE:FREQ=WEEKLY;BYDAY=${recurrenceDays.join(',')}`;

    const googleCalendarUrl = [
      'https://www.google.com/calendar/render?action=TEMPLATE',
      `&text=${encodeURIComponent(classInfo.subject)}`,
      `&dates=${formatToGoogleDate(startDate)}/${formatToGoogleDate(endDate)}`,
      `&details=${encodeURIComponent(`Join class with this link: ${classInfo.link || 'No link available'}`)}`,
      `&location=${encodeURIComponent(classInfo.link || '')}`,
      `&recur=${encodeURIComponent(recurrenceRule)}`
    ].join('');

    window.open(googleCalendarUrl, '_blank', 'noopener,noreferrer');
  };

  // We still use this component for all courses, App.jsx will handle what to show
  return (
    <button onClick={handleCreateReminder}>
      Set Reminder
    </button>
  );
}

export default CalendarButton;