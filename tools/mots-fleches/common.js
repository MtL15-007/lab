// Utilitaires partagés par generate.js et verify.js
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
exports.sup=n=>String(n).split('').map(c=>SUP[c]||c).join('');
exports.NNBSP='\u202f';
exports.fmtN=n=>{const s=String(n);return s.length>=5?s.replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f'):s};
// format anglais : virgule pour les milliers (à partir de 5 chiffres, comme fmtN)
exports.fmtE=n=>{const s=String(n);return s.length>=5?s.replace(/\B(?=(\d{3})+(?!\d))/g,','):s};
exports.rng=seed=>{let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
exports.shuffle=(arr,r)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Découpe une grille de cases ('#' = case noire) en mots (séquences ≥ 2 cases)
exports.runs=cells=>{const R=cells.length,C=cells[0].length,out=[];
 for(let r=0;r<R;r++){let c=0;while(c<C){if(cells[r][c]==='#'){c++;continue}let e=c;while(e<C&&cells[r][e]!=='#')e++;if(e-c>=2)out.push({dir:'H',row:r,col:c,len:e-c});c=e}}
 for(let c=0;c<C;c++){let r=0;while(r<R){if(cells[r][c]==='#'){r++;continue}let e=r;while(e<R&&cells[e][c]!=='#')e++;if(e-r>=2)out.push({dir:'V',row:r,col:c,len:e-r});r=e}}
 return out};
exports.answerOf=(sol,run)=>{let s='';for(let k=0;k<run.len;k++)s+=run.dir==='H'?sol[run.row][run.col+k]:sol[run.row+k][run.col];return s};
exports.strip=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
// L'étiquetage « bords » (H1..Hn à gauche, V1..Vn en haut) n'est possible que si chaque ligne et chaque colonne contient exactement un mot
exports.edgeLabelsOk=cells=>{const rs=exports.runs(cells);const R=cells.length,C=cells[0].length;
 for(let r=0;r<R;r++)if(rs.filter(x=>x.dir==='H'&&x.row===r).length!==1)return false;
 for(let c=0;c<C;c++)if(rs.filter(x=>x.dir==='V'&&x.col===c).length!==1)return false;return true};
