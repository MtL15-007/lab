// Vérifie toutes les grilles : node tools/mots-fleches/verify.js
const fs=require('fs'),path=require('path');
const {runs,answerOf,strip,edgeLabelsOk}=require('./common');const VOCAB=require('./vocab.js');const H=require('./numpool').helpers;
const DIR=path.join(__dirname,'../../static/sciences/mots-fleches/grilles');
let errors=0;const err=(id,m)=>{errors++;console.log('✗',id,m)};
const vocab=Object.fromEntries(VOCAB.map(([w,c,l])=>[w,{c,l}]));
const man=JSON.parse(fs.readFileSync(path.join(DIR,'index.json'),'utf8'));
const titles=new Set();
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
 if(d.id!==id||d.type!==g.type||d.level!==g.level||d.number!==g.number||d.title!==g.title||d.rows!==g.rows||d.cols!==g.cols)err(id,'incohérence avec index.json');
 const pre=d.type==='numbers'?'Nombres fléchés':'Mots fléchés';if(d.title!==`${pre} #${String(d.number).padStart(2,'0')}`)err(id,'titre inattendu '+d.title);
 if(titles.has(d.title))err(id,'titre en double');titles.add(d.title);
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
   const tokens=(c.text.replace(/[\u202f ]/g,'').match(/\d+/g)||[]);if(tokens.includes(a))err(id,`l’énoncé contient la réponse ${a} : ${c.text}`);
  }else{
   const w=vocab[a];if(!w)err(id,`mot hors vocabulaire : ${a}`);else{if(w.c!==c.text)err(id,`définition différente pour ${a}`);if(w.l>d.level)err(id,`${a} est de niveau ${w.l} > ${d.level}`)}
   if(strip(c.text).includes(a))err(id,`l’énoncé contient la réponse : ${a}`);
   if(c.calc)err(id,'calc inutile en lettres');
  }}
 console.log('✓',id,d.title,`${d.rows}×${d.cols}`,d.type==='numbers'?`${nCalc}/${d.clues.length} calculs vérifiés`:`${d.clues.length} mots dans le vocabulaire`);
}
// manifeste
if(man.version!==1)err('index','version');
for(const l of man.levels){for(const gid of l.grids){const g=man.grids.find(x=>x.id===gid);if(!g)err('index','grille inconnue '+gid);else if(g.level!==l.n)err('index','niveau incohérent '+gid)}
 if(l.grids.length<4)err('index',`niveau ${l.n} : moins de 4 grilles`);
 if(!l.grids.some(gid=>man.grids.find(x=>x.id===gid).type==='numbers')||!l.grids.some(gid=>man.grids.find(x=>x.id===gid).type==='letters'))err('index',`niveau ${l.n} : mélange nombres/lettres`)}
if(man.levels.length<3)err('index','moins de 3 niveaux');
console.log(errors?`\n${errors} erreur(s)`:'\nToutes les grilles sont valides.');process.exit(errors?1:0);
