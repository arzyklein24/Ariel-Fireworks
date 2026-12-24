function card(p){
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  const a=el('article','item');
  if(p.image){const i=el('img');i.src=p.image;i.alt=p.name;a.append(i)}else a.append(el('div','ph','🎆'));
  a.append(el('h2','',p.name),el('p','',p.category),el('p','price','₱'+p.price));
  return a;
}
const matches=(p,q)=>(p.name+' '+p.category).toLowerCase().includes(q.trim().toLowerCase());
let published='',hasDraft=false;
async function loadItems(){
  const r=await fetch('products.json',{cache:'no-store'});
  if(!r.ok)throw new Error('products.json not found');
  published=await r.text();
  try{const d=JSON.parse(localStorage.getItem('draft'));if(d&&(d.base===published||d.unsaved)){hasDraft=true;return d.items}}catch{}
  return JSON.parse(published);
}
function saveDraft(items,unsaved,sha){
  try{localStorage.setItem('draft',JSON.stringify({base:published,items,unsaved,sha}))}
  catch{alert('Not saved: browser storage is full or blocked. Click Download products.json now.')}
}
