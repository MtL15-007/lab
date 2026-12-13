// Vérifie toutes les grilles (françaises et anglaises) : node tools/mots-fleches/verify.js
const fs=require('fs'),path=require('path');
const {runs,answerOf,strip,edgeLabelsOk}=require('./common');const VOCAB=require('./vocab.js'),VOCAB_EN=require('./vocab-en.js');const H=require('./numpool').helpers;
const DIR=process.env.MF_OUT?path.resolve(process.env.MF_OUT):path.join(__dirname,'../../static/sciences/mots-fleches/grilles');
let errors=0;const err=(id,m)=>{errors++;console.log('✗',id,m)};
const vocabFr=Object.fromEntries(VOCAB.map(([w,c,l])=>[w,{c,l}])),vocabEn=Object.fromEntries(VOCAB_EN.map(([w,c,l])=>[w,{c,l}]));
for(const [w,c] of VOCAB_EN){if(!/^[A-Z]+$/.test(w))err('vocab-en','mot invalide '+w);if(strip(c).includes(w))err('vocab-en',`la définition contient le mot ${w}`)}
if(VOCAB_EN.length!==Object.keys(vocabEn).length)err('vocab-en','mot en double');
// nombres d’une réponse dans un énoncé (espaces fines, espaces et virgules des milliers en anglais retirées)
const numTokens=t=>(t.replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/[\u202f ]/g,'').match(/\d+/g)||[]);
const man=JSON.parse(fs.readFileSync(path.join(DIR,'index.json'),'utf8'));
const titles=new Set(),titlesEn=new Set();
function calc(expr){
 // liste blanche stricte de caractères et de noms
 const names=expr.match(/[A-Za-z_][A-Za-z_.]*/g)||[];for(const n of names)if(!['Math.sqrt','gcd','lcm','fact','ndiv'].includes(n))throw new Error('nom interdit '+n);
 if(/[^0-9A-Za-z_.+\-*/(), ]/.test(expr))throw new Error('caractère interdit');
 return new Function('Math','gcd','lcm','fact','ndiv','return ('+expr+')')(Math,H.gcd,H.lcm,H.fact,H.ndiv)}
const seenIds=new Set();
for(const g of man.grids){
 const id=g.id;if(seenIds.has(id))err(id,'id en double');seenIds.add(id);
 const f=path.join(DIR,g.file);if(!fs.existsSync(f)){err(id,'fichier manquant');continue}
 const d=JSON.parse(fs.readFileSync(f,'utf8'));
 for(const k of ['id','type','number','level','title','rows','cols','labels','solution','clues'])if(d[k]===undefined)err(id,'champ manquant '+k);
 if(d.id!==id||d.type!==g.type||d.level!==g.level||d.number!==g.number||d.title!==g.title||d.title_en!==g.title_en||d.lang!==g.lang||d.rows!==g.rows||d.cols!==g.cols)err(id,'incohérence avec index.json');
 const en=d.lang==='en',nn=String(d.number).padStart(2,'0');
 if(d.lang!==undefined&&!en)err(id,'langue inconnue '+d.lang);
 if(en&&d.type!=='letters')err(id,'seules les grilles de lettres ont une version anglaise séparée');
 if(en&&(id!==`m${nn}-en`||g.file!==`en/m${nn}.json`))err(id,'id ou fichier anglais inattendu');
 const pre=en?'Word Crosswords':d.type==='numbers'?'Nombres fléchés':'Mots fléchés';if(d.title!==`${pre} #${nn}`)err(id,'titre inattendu '+d.title);
 if(d.type==='numbers'&&d.title_en!==`Number Crosswords #${nn}`)err(id,'title_en inattendu '+d.title_en);
 const tEn=en?d.title:d.title_en,tFr=en?null:d.title;
 if(tFr){if(titles.has(tFr))err(id,'titre en double');titles.add(tFr)}
 if(tEn){if(titlesEn.has(tEn))err(id,'titre anglais en double');titlesEn.add(tEn)}
 if(d.solution.length!==d.rows||d.solution.some(r=>r.length!==d.cols))err(id,'dimensions');
 const re=d.type==='numbers'?/^[0-9#]+$/:/^[A-Z#]+$/;if(d.solution.some(r=>!re.test(r)))err(id,'caractères de solution invalides');
 const rs=runs(d.solution);
 const key=c=>`${c.dir}${c.row},${c.col},${c.len}`;
 const ks=new Set(rs.map(key)),kc=d.clues.map(key);
 if(new Set(kc).size!==kc.length)err(id,'définitions en double');
 for(const k of ks)if(!kc.includes(k))err(id,'mot sans définition '+k);
 for(const k of kc)if(!ks.has(k))err(id,'définition sans mot '+k);
 const cov=d.solution.map(r=>r.split('').map(()=>0));
 for(const c of d.clues)for(let k=0;k<c.len;k++){if(c.dir==='H')cov[c.row][c.col+k]++;else cov[c.row+k][c.col]++}
 d.solution.forEach((r,a)=>r.split('').forEach((ch,b)=>{if(ch!=='#'&&!cov[a][b])err(id,`case isolée (${a},${b})`);if(ch==='#'&&cov[a][b])err(id,`case noire utilisée (${a},${b})`)}));
 if(d.labels==='edges'&&!edgeLabelsOk(d.solution))err(id,'labels:edges impossible pour cette grille');
 if(!['edges','numbers'].includes(d.labels))err(id,'labels inconnu');
 const answers=d.clues.map(c=>answerOf(d.solution,c));if(new Set(answers).size!==answers.length)err(id,'réponses en double');
 let nCalc=0;
 for(const c of d.clues){const a=answerOf(d.solution,c);
  if(!c.text||typeof c.text!=='string')err(id,'énoncé vide '+key(c));
  const tn=strip(c.text).replace(/[\u202f\s]/g,'');
  if(d.type==='numbers'){
   if(!c.calc){err(id,'calc manquant '+key(c));continue}
   let v;try{v=calc(c.calc)}catch(e){err(id,`calc invalide ${c.calc} : ${e.message}`);continue}
   if(!Number.isInteger(v)||String(v)!==a)err(id,`${c.text} → calc ${c.calc} = ${v} ≠ ${a}`);else nCalc++;
   if(a[0]==='0')err(id,'zéro initial');
   if(numTokens(c.text).includes(a))err(id,`l’énoncé contient la réponse ${a} : ${c.text}`);
   if(!c.text_en||typeof c.text_en!=='string')err(id,'text_en manquant '+key(c));
   else{if(numTokens(c.text_en).includes(a))err(id,`text_en contient la réponse ${a} : ${c.text_en}`);
    // mêmes nombres qu’en français (même calcul)
    if(numTokens(c.text.replace(/(\d),(\d)/g,'$1.$2')).join()!==numTokens(c.text_en).join())err(id,`text_en n’a pas les mêmes nombres : ${c.text} / ${c.text_en}`)}
  }else{
   if(c.text_en!==undefined)err(id,'text_en inutile en lettres (grille anglaise séparée)');
   const w=(en?vocabEn:vocabFr)[a];if(!w)err(id,`mot hors vocabulaire : ${a}`);else{if(w.c!==c.text)err(id,`définition différente pour ${a}`);if(w.l>d.level)err(id,`${a} est de niveau ${w.l} > ${d.level}`)}
   if(strip(c.text).includes(a))err(id,`l’énoncé contient la réponse : ${a}`);
   if(c.calc)err(id,'calc inutile en lettres');
  }}
 console.log('✓',id,d.title,`${d.rows}×${d.cols}`,d.type==='numbers'?`${nCalc}/${d.clues.length} calculs vérifiés`:`${d.clues.length} mots dans le vocabulaire`);
}
// manifeste : grids (français) et grids_en (anglais : nombres partagés + lettres anglaises)
if(man.version!==1)err('index','version');
const listed={fr:new Set(),en:new Set()};
for(const l of man.levels){
 if(!l.name_en||!l.topics_en)err('index',`niveau ${l.n} : name_en ou topics_en manquant`);
 for(const [lk,list] of [['fr',l.grids],['en',l.grids_en]]){
  if(!Array.isArray(list)){err('index',`niveau ${l.n} : liste ${lk} manquante`);continue}
  for(const gid of list){const g=man.grids.find(x=>x.id===gid);listed[lk].add(gid);if(!g){err('index','grille inconnue '+gid);continue}if(g.level!==l.n)err('index','niveau incohérent '+gid);
   if(lk==='fr'&&g.lang)err('index',`grille anglaise ${gid} dans la liste française`);
   if(lk==='en'&&g.type==='letters'&&g.lang!=='en')err('index',`grille de lettres française ${gid} dans la liste anglaise`)}
  if(list.length<4)err('index',`niveau ${l.n} (${lk}) : moins de 4 grilles`);
  const ty=t=>list.some(gid=>(man.grids.find(x=>x.id===gid)||{}).type===t);
  if(!ty('numbers')||!ty('letters'))err('index',`niveau ${l.n} (${lk}) : mélange nombres/lettres`)}}
for(const g of man.grids){if(g.lang==='en'?!listed.en.has(g.id):!listed.fr.has(g.id))err('index','grille absente des niveaux '+g.id);if(g.type==='numbers'&&!listed.en.has(g.id))err('index','grille de nombres absente de la liste anglaise '+g.id)}
if(man.levels.length<3)err('index','moins de 3 niveaux');
console.log(errors?`\n${errors} erreur(s)`:'\nToutes les grilles sont valides.');process.exit(errors?1:0);
