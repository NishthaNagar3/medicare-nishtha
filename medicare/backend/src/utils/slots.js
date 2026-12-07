const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function getDayName(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return DAYS[new Date(y, m - 1, d).getDay()];
}

export function toLocalDateStr(d = new Date()) {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${da}`;
}

export function generateSlotTimes(timings) {
  const { start = '09:00', end = '17:00', slot_minutes = 30 } = timings || {};
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const step = Number(slot_minutes) || 30;
  const slots = [];
  for (let t = startMin; t + step <= endMin; t += step) {
    const h = String(Math.floor(t / 60)).padStart(2, '0');
    const m = String(t % 60).padStart(2, '0');
    slots.push(`${h}:${m}`);
  }
  return slots;
}

export function computeSlotsForDate(timings, weeklyOff, dateStr, bookedSet) {
  const todayStr = toLocalDateStr(new Date());
  const now = new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const isPastDate = dateStr < todayStr;
  const isToday = dateStr === todayStr;
  const isOff = getDayName(dateStr).toLowerCase() === String(weeklyOff || '').toLowerCase();
  const times = generateSlotTimes(timings);
  return {
    isOff,
    isPastDate,
    slots: times.map((time) => {
      const booked = bookedSet.has(time);
      const past = isPastDate || (isToday && time <= nowHHMM);
      return { time, booked, past, available: !isOff && !booked && !past };
    })
  };
}
