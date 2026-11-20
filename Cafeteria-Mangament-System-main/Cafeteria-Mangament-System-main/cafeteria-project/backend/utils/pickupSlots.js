/**
 * Pickup Slots Utility
 * Generates 15-minute pickup slots and computes capacity availability.
 */

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const parts = String(timeStr).split(':');
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
}

function formatMinutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const pad = (n) => String(n).padStart(2, '0');
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return {
    raw24: `${pad(h)}:${pad(m)}`,
    display12: `${displayH}:${pad(m)} ${period}`,
  };
}

/**
 * Generate 15-minute slot intervals between open and close times.
 * e.g. open '08:00', close '18:00', interval 15
 */
function generateSlots({ openingTime = '08:00', closingTime = '18:00', intervalMinutes = 15 }) {
  const startMins = parseTimeToMinutes(openingTime);
  const endMins = parseTimeToMinutes(closingTime);
  const slots = [];

  for (let current = startMins; current + intervalMinutes <= endMins; current += intervalMinutes) {
    const startFormatted = formatMinutesToTime(current);
    const endFormatted = formatMinutesToTime(current + intervalMinutes);
    const label = `${startFormatted.display12} - ${endFormatted.display12}`;
    const value = `${startFormatted.raw24} - ${endFormatted.raw24}`;

    slots.push({
      label,
      value,
      startMinutes: current,
      endMinutes: current + intervalMinutes,
    });
  }

  return slots;
}

/**
 * Check if a slot is in the past for today's date in local time
 */
function isSlotInPast(startMinutes, dateStr) {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  if (dateStr && dateStr < todayStr) return true;
  if (dateStr && dateStr > todayStr) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return startMinutes <= currentMinutes;
}

module.exports = {
  parseTimeToMinutes,
  formatMinutesToTime,
  generateSlots,
  isSlotInPast,
};
