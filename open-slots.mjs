export function toMinute(value) {
  if (!/^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(value)) {
    throw new Error("Use HH:MM, from 00:00 to 24:00.");
  }
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function readInterval(value) {
  const parts = value.split("-").map((part) => part.trim());
  if (parts.length !== 2) throw new Error("Use a range such as 09:30-10:15.");
  const [start, end] = parts.map(toMinute);
  if (start >= end) throw new Error("The end must be after the start on the same day.");
  return [start, end];
}

export function freeSlots([start, end], bookings, minimum) {
  const gaps = [];
  let cursor = start;
  for (const [bookingStart, bookingEnd] of [...bookings].sort(([a], [b]) => a - b)) {
    if (bookingEnd <= cursor) continue;
    if (bookingStart >= end) break;
    if (bookingStart - cursor >= minimum) gaps.push([cursor, bookingStart]);
    cursor = Math.min(end, bookingEnd);
  }
  if (end - cursor >= minimum) gaps.push([cursor, end]);
  return gaps;
}

export function toClock(value) {
  return [Math.floor(value / 60), value % 60].map((part) => String(part).padStart(2, "0")).join(":");
}
