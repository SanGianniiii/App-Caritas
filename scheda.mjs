const text = (key, label) => [key, label, 'text'];
const number = (key, label) => [key, label, 'number'];
const check = (key, label) => [key, label, 'check'];
const select = (key, label, ...options) => [key, label, 'select', options];
export const sheetGroups = [
  ['Scheda', [['primoContatto','Data primo contatto','date'], text('operatoreCaritas','Operatore Caritas')]],
  ['Dati anagrafici', [text('cognome','Cognome'),text('nome','Nome'),select('sesso','Sesso','M','F'),
    text('luogoNascita','Luogo di nascita'),['dataNascita','Data di nascita','date'],
    text('cittadinanza','Cittadinanza'),text('religione','Religione'),text('codiceFiscale','Codice fiscale'),
    select('convivenza','Convivenza di coppia','Sì','No'),select('statoCivile','Stato civile','Celibe/nubile','Coniugato/a','Separato/a','Divorziato/a','Vedovo/a')]],
  ...[['ci','Carta d’identità'],['pass','Passaporto'],['docEst','Documento straniero']].map(([key,label]) =>
    [label,[text(key+'Numero','Numero'),[key+'Scadenza','Scadenza','date'],text(key+'Ente','Rilasciato da')]]),
  ['Recapiti telefonici', [text('telefono','Casa/cellulare proprio'),text('telefonoReferente','Casa/cellulare di coniuge, parente o conoscente')]],
  ['Residenza e domicilio', [text('viaRes','Via di residenza'),text('civicoRes','Civico'),text('comuneRes','Comune di residenza'),
    text('viaDom','Via di domicilio'),text('civicoDom','Civico domicilio'),text('comuneDom','Comune di domicilio'),
    select('abitazione','Abitazione','Propria','Di genitori','Di amici/familiari','In affitto','In comodato','Edilizia popolare','Altro'),
    text('abitazioneAltro','Specificare altra abitazione'),
    select('lavoro','Situazione lavorativa','Occupato/a','Disoccupato/a','Inoccupato/a','Pensionato/a','Cerca occupazione'),text('lavoroNote','Dettagli lavoro')]],
  ['Situazione familiare', [text('coniugeCognome','Cognome coniuge/convivente'),text('coniugeNome','Nome coniuge/convivente'),
    text('coniugeNaz','Nazionalità coniuge/convivente'),number('figliM','Figli conviventi M'),number('figliF','Figli conviventi F'),
    number('figliMin15','Figli conviventi sotto i 15 anni'),number('figliOltre15','Figli conviventi sopra i 15 anni'),
    number('famM','Altre persone M'),number('famF','Altre persone F'),number('famMin15','Altre persone sotto i 15 anni'),
    number('fam16a64','Altre persone tra 16 e 64 anni'),number('famOltre64','Altre persone sopra i 64 anni'),
    number('disabilita','Persone con disabilità'),number('nucleo','Totale componenti nucleo familiare')]],
  ['Problematiche economiche', [check('difficoltaReddito','Difficoltà gestione reddito'),check('redditoCittadinanza','Reddito di cittadinanza'),check('nessunReddito','Nessun reddito')]],
  ['Prestazione assistenziale', [check('paccoAlimentare','Pacco alimentare'),text('altraPrestazione','Altra prestazione')]],
  ['Note eventuali', [['noteScheda','Note eventuali','textarea']]],
  ['Documenti allegati', [check('allegatoIsee','Dichiarazione ISEE in corso di validità'),check('allegatoIdentita','Documento d’identità non scaduto')]],
];

const declaration = 'Dichiaro di autorizzare il trattamento dei miei dati personali riportati nella presente scheda e da me forniti all’operatore della Caritas che l’ha compilata, secondo quanto previsto dal D.Lgs. 196/2003 e per gli scopi strettamente inerenti il ricevimento dei servizi erogati dalla Caritas Parrocchiale San Giovanni Apostolo ed Evangelista con sede in Catania L.go S. Gaspare Bertoni, n. 1. Responsabile del trattamento è il Parroco pro-tempore.';
export async function addPdfLogo(doc) {
  const logo = await fetch(new URL('./logo-pdf.png', import.meta.url));
  if (!logo.ok) throw new Error('Logo PDF non disponibile');
  doc.addImage(new Uint8Array(await logo.arrayBuffer()), 'PNG', 169, 10, 26, 26, undefined, 'FAST');
}

export async function sheetPdf(p, display) {
  if (!globalThis.jspdf) await new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = './vendor/jspdf.umd.min.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const doc = new globalThis.jspdf.jsPDF({format:'a4'});
  await addPdfLogo(doc);
  let y = 16;
  const newPage = () => {
    doc.addPage();
    y=16;
    line('CARITAS PARROCCHIALE  |  SCHEDA '+(p.codiceScheda||'—'),{bold:true});
    y+=2;
  };
  const line = (value, {size=10, bold=false}={}) => {
    doc.setFont('helvetica',bold?'bold':'normal');
    doc.setFontSize(size);
    for (const part of doc.splitTextToSize(value,180)) {
      if (y > 280) newPage();
      doc.setFont('helvetica',bold?'bold':'normal');
      doc.setFontSize(size);
      doc.text(part,15,y);
      y += size*0.46;
    }
  };
  const bar = value => {
    if (y > 268) newPage();
    y+=2;
    doc.setFillColor(239,232,226);
    doc.rect(15,y-4,180,6,'F');
    line(value,{bold:true});
    y+=2;
  };
  line('CARITAS PARROCCHIALE',{size:17,bold:true});
  line('Parrocchia San Giovanni Apostolo ed Evangelista');
  line('Largo S. Gaspare Bertoni, 1 - 95126 Catania - Tel. 095 491306');
  y=42;
  line('SCHEDA RILEVAZIONE ASSISTITI',{size:14,bold:true});
  line('Codice scheda: '+(p.codiceScheda || '____________'));
  for (const [heading,fields] of sheetGroups) {
    if (heading==='Situazione familiare') newPage();
    bar(heading);
    const rows = fields.map(([key,label,type]) => label+': '+display(p[key],type));
    if (fields.length===1 && fields[0][2]==='textarea') {line(rows[0]);continue;}
    for (let i=0;i<rows.length;i+=2) {
      doc.setFont('helvetica','normal');
      doc.setFontSize(10);
      const columns=rows.slice(i,i+2).map(row=>doc.splitTextToSize(row,86));
      for(let j=0;j<Math.max(...columns.map(column=>column.length));j++){
        if(y>280)newPage();
        doc.setFont('helvetica','normal');
        doc.setFontSize(10);
        columns.forEach((column,k)=>{if(column[j])doc.text(column[j],15+92*k,y)});
        y+=4.6;
      }
    }
  }
  if (y>224) newPage();
  y+=4;
  line('DICHIARAZIONE DI AUTORIZZAZIONE TRATTAMENTO DATI SENSIBILI',{bold:true});
  line('Il sottoscritto/a '+[p.nome,p.cognome].filter(Boolean).join(' '));
  line(declaration);
  y+=5;
  line('Catania, lì ______________     Firma dell’interessato/a ____________________');
  y+=3;
  line('Operatore: '+(p.operatoreCaritas||'________________')+'     Firma ____________________');
  return doc.output('blob');
}
