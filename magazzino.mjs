export const packageStep = unit => ['kg','lt','l'].includes(unit) ? 0.5 : 1;
const lotOrder = (a,b) => (a.scadenza||'9999').localeCompare(b.scadenza||'9999') || a.lotto.localeCompare(b.lotto);
export const packageNames = {A:'Ordinario',B:'Ordinario + infanzia',C:'Speciale',D:'Speciale + infanzia'};
export const packageCode = person => person.paccoSpeciale ? (person.paccoBambini?'D':'C') : (person.paccoBambini?'B':'A');

export function balances(movements) {
  const result = new Map();
  const ordered = [...movements].sort((a,b) => (a.data||'').localeCompare(b.data||'') ||
    (a.creatoIl||'').localeCompare(b.creatoIl||'') ||
    Number(a.tipo==='Uscita')-Number(b.tipo==='Uscita'));
  for(const entry of ordered){
    const quantity = Math.round(Number(entry.quantita)*1000);
    if(!entry.articolo||!quantity)continue;
    if(!result.has(entry.articolo))result.set(entry.articolo,{lots:[],deficit:0});
    const item=result.get(entry.articolo);
    const signed=entry.tipo==='Uscita'?-quantity:quantity;
    const lot=entry.lotto||'',expiration=entry.scadenza||'';
    const match=item.lots.find(part=>part.lotto===lot&&part.scadenza===expiration);
    if(signed>0){
      const offset=Math.min(item.deficit,signed);
      item.deficit-=offset;
      if(match)match.balance+=signed-offset;
      else item.lots.push({lotto:lot,scadenza:expiration,balance:signed-offset});
      continue;
    }
    let remaining=-signed;
    const available=lot?item.lots.filter(part=>part.lotto===lot&&(!expiration||part.scadenza===expiration)):item.lots;
    for(const part of [...available].sort(lotOrder)){
      const amount=Math.min(remaining,part.balance);
      part.balance-=amount;remaining-=amount;
      if(!remaining)break;
    }
    item.deficit+=remaining;
  }
  return result;
}

export function warehouseLots(movements, onDate) {
  const byArticle=new Map();
  for(const [id,item] of balances(movements)){
    let debt=item.deficit;
    const lots=[];
    for(const lot of item.lots.filter(l=>l.balance>0&&(!l.scadenza||l.scadenza>=onDate)).sort(lotOrder)){
      const unavailable=Math.min(debt,lot.balance);
      debt-=unavailable;
      if(lot.balance>unavailable)lots.push({...lot,balance:lot.balance-unavailable});
    }
    byArticle.set(id,lots);
  }
  return byArticle;
}

function takeLots(lots,milli,desiredLot='',expiry=''){
  let remaining=milli;
  const taken=[];
  for(const lot of lots){
    if(desiredLot&&lot.lotto!==desiredLot||expiry&&lot.scadenza!==expiry)continue;
    const amount=Math.min(remaining,lot.balance);
    if(amount){
      taken.push({lotto:lot.lotto,scadenza:lot.scadenza,qta:amount/1000});
      lot.balance-=amount;remaining-=amount;
    }
    if(!remaining)break;
  }
  return remaining?null:taken;
}

export function allocateDelivery(movements,items,date){
  const lots=warehouseLots(movements,date);
  const rows=[];
  for(const item of items){
    const quantity=Math.round(Number(item.qta)*1000);
    if(!item.articolo||!quantity||quantity<0)continue;
    const taken=takeLots(lots.get(item.articolo)||[],quantity,item.lotto||'',item.scadenza||'');
    if(!taken)return {missing:item.articolo};
    rows.push(...taken.map(part=>({...part,articolo:item.articolo})));
  }
  return {rows};
}

export function planPackages({people,articles,movements,reservations,date,reserve=0}){
  const lots=warehouseLots(movements,date);
  const packs=people.map(person=>({persona:person.id,codicePacco:packageCode(person),items:[]}));
  const groups=new Map();
  people.forEach((person,index)=>{
    const pack=packs[index];
    if(!groups.has(pack.codicePacco))groups.set(pack.codicePacco,{code:pack.codicePacco,packs:[],weight:0});
    const group=groups.get(pack.codicePacco);
    group.packs.push(pack);
    group.weight+=person.paccoSpeciale?Math.max(2,Number(person.nucleo)||2):1;
  });
  for(const entry of reservations){
    for(const item of entry.items||[])takeLots(lots.get(item.articolo)||[],Math.max(0,Math.round(Number(item.qta)*1000)),item.lotto,item.scadenza);
  }
  for(const article of articles){
    const available=lots.get(article.id)||[];
    const total=available.reduce((sum,lot)=>sum+lot.balance,0);
    const eligible=[...groups.values()].filter(group=>article.categoria!=='Infanzia'||['B','D'].includes(group.code));
    if(!total||!eligible.length)continue;
    const step=Math.round(packageStep(article.unita)*1000);
    const count=Math.floor(total*(100-reserve)/100/step+1e-8);
    const weight=eligible.reduce((sum,group)=>sum+group.weight,0);
    let remaining=count;
    const shares=eligible.map(group=>{
      const size=group.packs.length;
      const share=count*group.weight/weight/size;
      const qty=Math.floor(share);
      remaining-=qty*size;
      return {...group,size,qty,remainder:share-qty};
    });
    shares.sort((a,b)=>b.remainder-a.remainder||a.code.localeCompare(b.code));
    for(const entry of shares){
      if(entry.size<=remaining){
        entry.qty++;
        remaining-=entry.size;
      }
      if(!entry.qty)continue;
      for(const pack of entry.packs)
        pack.items.push(...takeLots(available,entry.qty*step).map(part=>({...part,articolo:article.id})));
    }
  }
  return packs;
}
