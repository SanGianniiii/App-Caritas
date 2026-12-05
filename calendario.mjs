const date = (year, month, day) => new Date(Date.UTC(year, month - 1, day));
const iso = value => value.toISOString().slice(0, 10);
const shift = (value, days) => new Date(value.getTime() + days * 86400000);
const mondayIndex = value => (value.getUTCDay() + 6) % 7;

function easter(year) {
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30;
  const l=(32+2*e+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451);
  const x=h+l-7*m+114;
  return date(year,Math.floor(x/31),x%31+1);
}

export function monthDays(month) {
  const [year,index]=month.split('-').map(Number);
  const first=date(year,index,1),start=shift(first,-mondayIndex(first));
  return Array.from({length:42},(_,i)=>iso(shift(start,i)));
}

export function shiftMonth(month, delta) {
  const [year,index]=month.split('-').map(Number);
  return iso(date(year,index+delta,1)).slice(0,7);
}

export function liturgy(day) {
  const year=Number(day.slice(0,4)),pasqua=easter(year);
  const christmas=date(year,12,25),epiphany=date(year,1,6);
  const advent=shift(christmas,-(christmas.getUTCDay()||7)-21);
  const baptism=shift(epiphany,7-epiphany.getUTCDay());
  const movable=new Map([
    [-46,'Mercoledì delle Ceneri'],[-7,'Domenica delle Palme'],[-3,'Giovedì Santo'],
    [-2,'Venerdì Santo'],[-1,'Sabato Santo'],[0,'Pasqua'],[42,'Ascensione del Signore'],
    [49,'Pentecoste'],[56,'Santissima Trinità'],[63,'Corpus Domini'],
  ].map(([offset,name])=>[iso(shift(pasqua,offset)),name]));
  movable.set(iso(advent),'Prima domenica di Avvento');
  movable.set(iso(baptism),'Battesimo del Signore');
  const fixed={'01-01':'Maria Santissima Madre di Dio','01-06':'Epifania del Signore',
    '03-25':'Annunciazione del Signore',
    '06-29':'Santi Pietro e Paolo','08-15':'Assunzione di Maria','11-01':'Tutti i Santi',
    '11-02':'Commemorazione dei fedeli defunti','12-08':'Immacolata Concezione','12-25':'Natale del Signore'};
  const season=day>=iso(christmas)||day<=iso(baptism)?'Natale':day>=iso(advent)?'Avvento':
    day>=iso(pasqua)&&day<=iso(shift(pasqua,49))?'Pasqua':
    day>=iso(shift(pasqua,-46))&&day<iso(pasqua)?'Quaresima':'Tempo ordinario';
  const dateFixed=day.slice(5);
  // Certain solemnities are transferred when they fall during Holy Week or the Easter octave.
  const annunciation=iso(date(year,3,25));
  const delayedAnnunciation=annunciation>=iso(shift(pasqua,-7))&&annunciation<=iso(shift(pasqua,7));
  if(delayedAnnunciation)delete fixed['03-25'];
  const transferred=delayedAnnunciation&&day===iso(shift(pasqua,8))?'Annunciazione del Signore':'';
  return {season,celebration:movable.get(day)||transferred||fixed[dateFixed]||''};
}
