const {runs,rng,shuffle,fmtN,fmtE,sup}=require('./common');
const POOL=require('./numpool');
const W={double:.2,triple:.2,moitie:.2,quart:.2,somme:.12,diff:.12,mul:.5,eq:.45,aire:.5,perim:.4,pct:.7,pgcd:.6,idrem:.8,sumsq:.5,ppcm:.7,mixpow:.7,img:.5,prodnot:.5,fracde:.5,mains:.6,diag:.6,gauss:.6};
// --- expressions « libres » : n'importe quelle valeur peut être exprimée
function freeExpr(val,level,r){const v=+val,opts=[];
 const up=[100,500,1000,5000,10000,100000].find(x=>x>v);
 for(const base of [50,100,250,500,1000,5000,10000]){if(base>v&&base-v>=1&&base-v<=Math.max(300,base)){opts.push({text:`${fmtN(base)} − ${fmtN(base-v)}`,en:`${fmtE(base)} − ${fmtE(base-v)}`,calc:`${base}-${base-v}`})}}
 for(const b of [9,11,25,99,101,15,19,35]){if(v>b+9)opts.push({text:`${fmtN(v-b)} + ${b}`,en:`${fmtE(v-b)} + ${b}`,calc:`${v-b}+${b}`})}
 if(v%2===0)if(v<2000)opts.push({text:`Le double de ${fmtN(v/2)}`,en:`Double ${fmtE(v/2)}`,calc:`2*${v/2}`});
 if(v%3===0&&v<1500)opts.push({text:`Le triple de ${fmtN(v/3)}`,en:`Triple ${fmtE(v/3)}`,calc:`3*${v/3}`});
 if(v<1000)opts.push({text:`La moitié de ${fmtN(v*2)}`,en:`Half of ${fmtE(v*2)}`,calc:`${v*2}/2`});
 if(v<2500)opts.push({text:`Le quart de ${fmtN(v*4)}`,en:`A quarter of ${fmtE(v*4)}`,calc:`${v*4}/4`});
 for(let a=2;a<=60;a++){if(v%a===0&&v/a>=2&&v/a<=99&&a!==v/a&&(a%5===0||a<=25))opts.push({text:`${a} × ${fmtN(v/a)}`,en:`${a} × ${fmtE(v/a)}`,calc:`${a}*${v/a}`})}
 if(level>=2){for(let a=3;a<=30;a++){const m=v-a*a;if(m>=10&&m<=500)opts.push({text:`${a}² + ${m}`,calc:`${a}**2+${m}`})}
  for(let d of [2,4,5,8]){opts.push({text:`${fmtN(v*d)} ÷ ${d}`,en:`${fmtE(v*d)} ÷ ${d}`,calc:`${v*d}/${d}`})}
  for(const c of [3,5,6,7]){if(v+c>=20)opts.push({text:`${fmtN(v+c)} − ${c}`,en:`${fmtE(v+c)} − ${c}`,calc:`${v+c}-${c}`})}}
 if(level>=3){for(let a=2;a<=30;a++)for(const b of [3,7,11,13,17]){const m=v-a*b;if(m>=5&&m<=99&&a*b>20)opts.push({text:`${a} × ${b} + ${m}`,calc:`${a}*${b}+${m}`});const m2=a*b-v;if(m2>=5&&m2<=99&&v>20)opts.push({text:`${a} × ${b} − ${m2}`,calc:`${a}*${b}-${m2}`})}}
 // l'énoncé ne doit pas contenir la réponse
 const ok=opts.filter(o=>!new RegExp('(^|\\D)'+v+'(\\D|$)').test(o.text.replace(/\u202f/g,'')));
 const p=ok.length?ok:opts;return p[Math.floor(r()*p.length)]}
// --- remplissage par retour arrière
function fill(spec,seed){
 const cells=spec.template.map(s=>s.split('')),R=cells.length,C=cells[0].length;
 const rs=runs(spec.template);
 const level=spec.level,fams=spec.fams;const r0=rng(seed);
 for(let attempt=0;attempt<150;attempt++){
  const r=rng(seed*1000+attempt);
  const nFree=spec.free;
  // runs libres : on tire des mots qui se croisent peu
  const idx=shuffle(rs.map((_,i)=>i),r).sort((x,y)=>(rs[x].len<=3?0:1)-(rs[y].len<=3?0:1));const freeSet=new Set(idx.slice(0,nFree));
  const grid=Array.from({length:R},()=>Array(C).fill(null));
  const used=new Set(),famCount={};let generic=0;const GEN=new Set(['double','triple','moitie','quart','somme','diff']);const chosen={};
  const cand=new Map();
  const order=[];
  // ordre dynamique : le mot le plus contraint d'abord
  const todo=rs.map((_,i)=>i).filter(i=>!freeSet.has(i));
  const cellsOf=run=>Array.from({length:run.len},(_,k)=>run.dir==='H'?[run.row,run.col+k]:[run.row+k,run.col]);
  const pool=shuffle(POOL.filter(e=>e.level<=level&&fams.includes(e.fam)),r);
  const byLen={};for(const e of pool){const L=byLen[e.val.length]=byLen[e.val.length]||{};(L[e.fam]=L[e.fam]||[]).push(e)}
  let nodes=0;
  function rec(rem){
   if(!rem.length)return true;
   if(++nodes>30000)return false;
   // choisir le mot avec le plus de lettres déjà fixées, puis le plus long
   let best=-1,bs=-1;for(let k=0;k<rem.length;k++){const run=rs[rem[k]];const fx=cellsOf(run).filter(([a,b])=>grid[a][b]!==null).length;const s=fx*10+run.len;if(s>bs){bs=s;best=k}}
   const i=rem[best],run=rs[i],cs=cellsOf(run),rest=rem.filter((_,k)=>k!==best);
   const LF=byLen[run.len]||{};let tried=0;const fo=shuffle(Object.keys(LF),r).sort((x,y)=>(r()*(W[y]||1))-(r()*(W[x]||1)));const list=[];for(const f of fo){const arr=LF[f];for(let q=0;q<Math.min(arr.length,12);q++)list.push(arr[Math.floor(r()*arr.length)])}
   // pondération : on parcourt la liste mélangée, en sautant au hasard les familles « génériques »
   for(const e of list){
    if(used.has(e.val))continue;
    if((famCount[e.fam]||0)>=(spec.maxFam||2))continue;
    if(GEN.has(e.fam)&&generic>=(spec.maxGeneric??2))continue;
    let ok=true;for(let k=0;k<cs.length;k++){const g=grid[cs[k][0]][cs[k][1]];if(g!==null&&g!==e.val[k]){ok=false;break}}
    if(!ok)continue;
    const set=[];for(let k=0;k<cs.length;k++){const [a,b]=cs[k];if(grid[a][b]===null){grid[a][b]=e.val[k];set.push([a,b])}}
    used.add(e.val);famCount[e.fam]=(famCount[e.fam]||0)+1;if(GEN.has(e.fam))generic++;chosen[i]=e;
    if(rec(rest))return true;
    used.delete(e.val);famCount[e.fam]--;if(GEN.has(e.fam))generic--;delete chosen[i];for(const [a,b] of set)grid[a][b]=null;
    if(++tried>30||nodes>30000)break;
   }
   return false;
  }
  if(!rec(todo))continue;
  // cases restantes : chiffres au hasard (mots libres)
  let bad=false;
  for(const i of freeSet){const cs=cellsOf(rs[i]);for(let k=0;k<cs.length;k++){const [a,b]=cs[k];if(grid[a][b]===null)grid[a][b]=String(k===0?1+Math.floor(r()*9):Math.floor(r()*10))}
   if(grid[cs[0][0]][cs[0][1]]==='0')bad=true}
  for(let a=0;a<R;a++)for(let b=0;b<C;b++)if(cells[a][b]!=='#'&&grid[a][b]===null)grid[a][b]=String(Math.floor(r()*10));
  if(bad)continue;
  // valeurs finales + énoncés
  const vals=rs.map(run=>cellsOf(run).map(([a,b])=>grid[a][b]).join(''));
  if(new Set(vals).size!==vals.length)continue;
  if(vals.some(v=>v[0]==='0'))continue;
  const clues=rs.map((run,i)=>{const e=chosen[i];if(e)return{...run,text:e.text,text_en:e.en||e.text,calc:e.calc};const f=freeExpr(vals[i],level,r);return{...run,text:f.text,text_en:f.en||f.text,calc:f.calc}});
  const sol=Array.from({length:R},(_,a)=>Array.from({length:C},(_,b)=>cells[a][b]==='#'?'#':grid[a][b]).join(''));
  return{sol,clues};
 }
 return null;
}
module.exports={fill,freeExpr};
