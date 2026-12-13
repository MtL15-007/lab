const {rng,shuffle,strip}=require('./common');
const VOCAB=require('./vocab.js');
// Construit une grille de mots croisés : place des mots qui se croisent, puis noircit le reste.
// vocab : liste [MOT, définition, niveau] (vocab.js en français par défaut, vocab-en.js pour les grilles anglaises)
function build(opts,seed,vocab=VOCAB){
 const {rows:R,cols:C,level,minWords,maxWords,must3=0,minLen=3,maxLen}=opts;
 const r=rng(seed);
 const words=vocab.filter(([w,c,l])=>l<=level&&w.length>=minLen&&w.length<=Math.min(maxLen||99,Math.max(R,C)));
 const topWords=new Set(vocab.filter(([w,c,l])=>l===level).map(x=>x[0]));
 let best=null;
 for(let attempt=0;attempt<4000;attempt++){
  const g=Array.from({length:R},()=>Array(C).fill(null));const placed=[];
  const dirOf=Array.from({length:R},()=>Array(C).fill(''));
  const pw=shuffle(words,r).sort((a,b)=>b[0].length-a[0].length+(r()-.5)*5);
  const canPlace=(w,row,col,dir)=>{const dr=dir==='V'?1:0,dc=dir==='H'?1:0;
   const er=row+dr*(w.length-1),ec=col+dc*(w.length-1);if(row<0||col<0||er>=R||ec>=C)return -1;
   const br=row-dr,bc=col-dc,ar=er+dr,ac=ec+dc;
   if(br>=0&&bc>=0&&g[br][bc]!==null)return -1;if(ar<R&&ac<C&&g[ar][ac]!==null)return -1;
   let cross=0;
   for(let k=0;k<w.length;k++){const a=row+dr*k,b=col+dc*k;const cur=g[a][b];
    if(cur!==null){if(cur!==w[k])return -1;if(dirOf[a][b].includes(dir))return -1;cross++}
    else{const a1=a+dc,b1=b+dr,a2=a-dc,b2=b-dr;
     if(a1<R&&b1<C&&g[a1][b1]!==null)return -1;if(a2>=0&&b2>=0&&g[a2][b2]!==null)return -1}}
   return placed.length===0?0:(cross>=1?cross:-1)};
  const put=(w,row,col,dir)=>{const dr=dir==='V'?1:0,dc=dir==='H'?1:0;for(let k=0;k<w.length;k++){const a=row+dr*k,b=col+dc*k;g[a][b]=w[k];dirOf[a][b]+=dir}placed.push({w,row,col,dir})};
  const w0=pw[0][0];const d0=r()<.5?'H':'V';
  const row0=d0==='H'?Math.floor(r()*R):0,col0=d0==='H'?0:Math.floor(r()*C);
  if(canPlace(w0,row0,col0,d0)<0)continue;put(w0,row0,col0,d0);
  for(let pass=0;pass<3;pass++)for(const [w] of pw.slice(1)){if(placed.length>=maxWords)break;if(placed.some(p=>p.w===w))continue;
   const cand=[];
   for(const d of ['H','V'])for(let row=0;row<R;row++)for(let col=0;col<C;col++){const x=canPlace(w,row,col,d);if(x>0)cand.push([row,col,d,x])}
   if(cand.length){const mx=Math.max(...cand.map(c=>c[3]));const pool=r()<.75?cand.filter(c=>c[3]===mx):cand;const o=pool[Math.floor(r()*pool.length)];put(w,o[0],o[1],o[2])}}
  // contrôle global : tous les mots de ≥2 cases doivent être des mots posés
  let ok=true;const rsFound=require('./common').runs(g.map(row=>row.map(x=>x===null?'#':x).join('')));
  if(rsFound.length!==placed.length)ok=false;
  if(!ok||placed.length<minWords)continue;
  // taille utile : rogner
  let r0=R,r1=-1,c0=C,c1=-1;for(let a=0;a<R;a++)for(let b=0;b<C;b++)if(g[a][b]!==null){r0=Math.min(r0,a);r1=Math.max(r1,a);c0=Math.min(c0,b);c1=Math.max(c1,b)}
  const h=r1-r0+1,w=c1-c0+1;if(h<opts.minRows||w<opts.minCols)continue;
  const n3=placed.filter(p=>topWords.has(p.w)).length;if(n3<must3)continue;
  const filled=g.flat().filter(x=>x!==null).length;
  const score=placed.length*3+filled/(h*w)*20+n3*2+(opts.preferLong?placed.reduce((s,p)=>s+p.w.length,0)/4:0);
  if(!best||score>best.score){best={score,sol:g.slice(r0,r1+1).map(row=>row.slice(c0,c1+1).map(x=>x===null?'#':x).join('')),placed:placed.map(p=>({...p,row:p.row-r0,col:p.col-c0}))}}
  if(best&&attempt>opts.tries)break}
 return best}
module.exports={build};
