export const generateICS = (event) => {
  if (!event || !event.date) return;

  const startDate = new Date(event.date);
  
  // Create a 2 hour duration default if no end time exists
  const endDate = new Date(startDate);
  endDate.setHours(startDate.getHours() + 2);

  const formatDate = (date) => {
    return date.toISOString().replace(/-|:|\.\d+/g, "");
  };

  const icsMsg = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Eventify//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event._id || Date.now()}@eventify.com`,
    `DTSTAMP:${formatDate(new Date())}`,
    `DTSTART:${formatDate(startDate)}`,
    `DTEND:${formatDate(endDate)}`,
    `SUMMARY:${event.title || 'Eventify Booking'}`,
    `DESCRIPTION:${(event.description || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${event.location || 'TBA'}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsMsg], { type: "text/calendar;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `event-${event._id || 'calendar'}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  window.URL.revokeObjectURL(url);
};

export const generateGoogleCalendarLink = (event) => {
  if (!event || !event.date) return "";

  const startDate = new Date(event.date);
  const endDate = new Date(startDate);
  endDate.setHours(startDate.getHours() + 2); // default 2 hours

  // Format explicitly as YYYYMMDDTHHmmssZ
  const formatGoogleDate = (date) => {
    return date.toISOString().replace(/-|:|\.\d+/g, "").substring(0, 15) + "Z";
  };

  const text = encodeURIComponent(event.title || "Eventify Booking");
  const details = encodeURIComponent(event.description || "");
  const location = encodeURIComponent(event.location || "TBA");
  const dates = `${formatGoogleDate(startDate)}/${formatGoogleDate(endDate)}`;

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;
};
