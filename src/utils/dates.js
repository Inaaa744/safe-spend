// dates.js — helpers for showing dates on screen (display only, no money logic)

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const words = {
  EN: { today: 'Today', yesterday: 'Yesterday' },
  BM: { today: 'Hari ini', yesterday: 'Semalam' },
};

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Is this saved date (ISO text) today?
export function isToday(isoDate) {
  return sameDay(new Date(isoDate), new Date());
}

// "2026-12-21" for the phone's local day, to remember "already done today"
export function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// "10:30 am"
export function formatTime(isoDate) {
  const date = new Date(isoDate);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${hours >= 12 ? 'pm' : 'am'}`;
}

// "Today · 10:30 am", "Yesterday · 1:40 pm" or "3 Dec · 9:10 am"
export function formatDayTime(isoDate, language) {
  const date = new Date(isoDate);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  let day = `${date.getDate()} ${months[date.getMonth()]}`;
  if (sameDay(date, new Date())) day = words[language].today;
  else if (sameDay(date, yesterday)) day = words[language].yesterday;

  return `${day} · ${formatTime(isoDate)}`;
}

// "7 Dec, 10:30 AM"
export function formatDateTime(isoDate) {
  const date = new Date(isoDate);
  return `${date.getDate()} ${months[date.getMonth()]}, ${formatTime(isoDate).toUpperCase()}`;
}
