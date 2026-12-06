const {runs,rng}=require('./common');
// génère des modèles de grille (cases noires) valides pour les nombres
exports.randomTemplate=(R,C,nBlack,maxLen,minLen,seed)=>{const r=rng(seed);
 for(let t=0;t<5000;t++){const g=Array.from({length:R},()=>Array(C).fill('.'));let k=0;
  while(k<nBlack){const a=Math.floor(r()*R),b=Math.floor(r()*C);if(g[a][b]==='#')continue;g[a][b]='#';k++;
   if(r()<.6){const a2=R-1-a,b2=C-1-b;if(g[a2][b2]!=='#'&&k<nBlack){g[a2][b2]='#';k++}}}
  const tpl=g.map(x=>x.join(''));const rs=runs(tpl);
  const covered=g.map((row,a)=>row.map((ch,b)=>ch==='#'||rs.some(x=>x.dir==='H'?(x.row===a&&b>=x.col&&b<x.col+x.len):(x.col===b&&a>=x.row&&a<x.row+x.len))));
  if(!covered.every(row=>row.every(Boolean)))continue;
  if(rs.some(x=>x.len>maxLen||x.len<minLen))continue;
  // connexité
  let seen=new Set(),st=[],first=null;for(let a=0;a<R&&!first;a++)for(let b=0;b<C;b++)if(g[a][b]!=='#'){first=[a,b];break}
  st.push(first);seen.add(first.join());while(st.length){const [a,b]=st.pop();for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+da,y=b+db;if(x>=0&&y>=0&&x<R&&y<C&&g[x][y]!=='#'&&!seen.has(x+','+y)){seen.add(x+','+y);st.push([x,y])}}}
  if(seen.size!==R*C-nBlack)continue;
  return tpl}
 return null};
