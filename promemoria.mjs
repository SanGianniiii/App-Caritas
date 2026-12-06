export const templates = {
  persona: 'Ciao {nome}, ti ricordiamo il tuo appuntamento del {data} alle {ora}. Per spostarlo, contattaci. Grazie.',
  operatore: 'Ciao {operatore}, hai un appuntamento in agenda il {data} alle {ora} ({durata} min). Per i dettagli consulta l’app.',
};

export function fillReminder(template, values) {
  return template.replace(/\{(nome|cognome|data|ora|operatore|durata)\}/g, (_, key) => values[key] ?? '');
}

export function reminderLink(channel, contact, body, ios = false, subject = 'Promemoria appuntamento') {
  if (!body.trim()) return '';
  const text = encodeURIComponent(body);
  const target = contact.trim();
  if (channel === 'email') {
    if (!/^[\w.!#$%&'*+/=^\x60{|}~-]+@[\w-]+(?:\.[\w-]+)+$/i.test(target) || /@caritas\.local$/i.test(target)) return '';
    return 'mailto:' + encodeURIComponent(target).replace('%40', '@') + '?subject=' + encodeURIComponent(subject) + '&body=' + text;
  }
  if (!/^\+?[\d\s().-]+$/.test(target)) return '';
  const clean = target.replace(/[\s().-]/g, '');
  const digits = clean.startsWith('+') ? clean.slice(1) : clean.startsWith('00') ? clean.slice(2) : '39' + clean;
  if (!/^[1-9]\d{6,14}$/.test(digits)) return '';
  if (channel === 'whatsapp') return 'https://wa.me/' + digits + '?text=' + text;
  if (channel === 'sms') return 'sms:+' + digits + (ios ? '&body=' : '?body=') + text;
  return '';
}
