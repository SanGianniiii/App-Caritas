const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export const romeNow = (date = new Date()) => clock.format(date).replace(' ', 'T');
const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const hhmm = minute => [Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, '0')).join(':');

export function slotsOverlap(a,b,duration) {
  const x = minutes(a.ora), y = minutes(b.ora);
  return x < y + (Number(b.durata) || duration) && y < x + (Number(a.durata) || duration);
}

export function firstSlot({ windows, appointments, duration, operators, operator = '', person = '', exclude = '', now = romeNow() }) {
  const active = new Set(operators);
  const reserved = appointments.filter(a => a.id !== exclude && a.data && a.ora &&
    !['Annullato', 'Mancata presentazione'].includes(a.stato));
  let best;
  for (const w of windows) {
    if (w.data < now.slice(0, 10) || !active.has(w.operatore) || (operator && w.operatore !== operator)) continue;
    const day = reserved.filter(a => a.data === w.data && (a.operatore === w.operatore || (person && a.persona === person)));
    const end = minutes(w.fine);
    for (let start = minutes(w.inizio); start + duration <= end; start += duration) {
      const ora = hhmm(start);
      const key = w.data + 'T' + ora;
      if (key <= now || (best && key >= best.key)) continue;
      if (day.some(a => slotsOverlap(a,{ora,durata:duration},duration))) continue;
      best = { data: w.data, ora, operatore: w.operatore, durata: duration, key };
      break;
    }
  }
  return best;
}
