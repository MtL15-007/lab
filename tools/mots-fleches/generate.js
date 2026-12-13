// Génère les grilles de static/sciences/mots-fleches/grilles/*.json et grilles/en/*.json (déterministe). Usage : node tools/mots-fleches/generate.js
// (MF_OUT=/un/dossier pour écrire ailleurs, par exemple pour comparer avant de remplacer)
const fs=require('fs'),path=require('path');
const {fill}=require('./gen-numbers'),{build}=require('./gen-letters'),{randomTemplate}=require('./templates');
const {runs,answerOf,edgeLabelsOk}=require('./common');const VOCAB=require('./vocab.js'),VOCAB_EN=require('./vocab-en.js');
const OUT=process.env.MF_OUT?path.resolve(process.env.MF_OUT):path.join(__dirname,'../../static/sciences/mots-fleches/grilles');
const OUT_EN=path.join(OUT,'en');
const FAM1=['carre','cube','pow2','pow','mul','double','triple','moitie','quart','somme','diff'];
const FAM2=[...FAM1,'sqrt','pct','idrem','sumsq','pgcd','ppcm','poly','perim','dix','sci','aire','eq','hyp','fact'];
const FAM3=[...FAM2,'mixpow','diag','gauss','img','prodnot','mains','fracde','nbdiv','prod3','cubemix'];
const LEVELS=[
 {n:1,name:'Échauffement',name_en:'Warm-up',icon:'🚦',topics:'Carrés, cubes, doubles, produits et mots de base',topics_en:'Squares, cubes, doubles, products and basic words',need:0},
 {n:2,name:'Intermédiaire',name_en:'Intermediate',icon:'🏙️',topics:'Racines, pourcentages, PGCD, Pythagore et vocabulaire mathématique',topics_en:'Roots, percentages, GCD, Pythagoras and maths vocabulary',need:6},
 {n:3,name:'Défi',name_en:'Challenge',icon:'🏆',topics:'Calculs en plusieurs étapes et vocabulaire expert',topics_en:'Multi-step calculations and expert vocabulary',need:8}];
// ordre d'apparition dans chaque niveau
const PLAN=[
 {id:'n01',level:1,type:'numbers',number:1,hand:true},
 {id:'m01',level:1,type:'letters',number:1,opts:{rows:6,cols:6,level:1,minWords:6,maxWords:9,minRows:5,minCols:5,tries:800},seed:1},
 {id:'n02',level:1,type:'numbers',number:2,tpl:['#...','....','....','...#'],fams:FAM1,free:1,maxGeneric:1,seed:11},
 {id:'m02',level:1,type:'letters',number:2,opts:{rows:6,cols:7,level:1,minWords:7,maxWords:10,minRows:5,minCols:6,tries:800},seed:2},
 {id:'n03',level:2,type:'numbers',number:3,rt:[5,5,5,4],fams:FAM2,free:2,maxGeneric:1,seed:21},
 {id:'m03',level:2,type:'letters',number:3,opts:{rows:7,cols:7,level:2,minWords:8,maxWords:12,minRows:6,minCols:6,must3:3,tries:2500},seed:3},
 {id:'n04',level:2,type:'numbers',number:4,rt:[5,6,6,5],fams:FAM2,free:2,maxGeneric:1,seed:22},
 {id:'m04',level:2,type:'letters',number:4,opts:{rows:8,cols:9,level:2,minWords:9,maxWords:14,minRows:7,minCols:8,must3:4,tries:3000},seed:4},
 {id:'n05',level:3,type:'numbers',number:5,rt:[6,5,7,5],fams:FAM3,free:2,maxGeneric:0,seed:31},
 {id:'m05',level:3,type:'letters',number:5,opts:{rows:9,cols:9,level:3,minWords:9,maxWords:14,minRows:8,minCols:8,must3:4,tries:3000},seed:5},
 {id:'n06',level:3,type:'numbers',number:6,rt:[6,6,9,5],fams:FAM3,free:2,maxGeneric:0,seed:32},
 {id:'m06',level:3,type:'letters',number:6,opts:{rows:10,cols:10,level:3,minWords:10,maxWords:16,minRows:9,minCols:9,must3:5,tries:3500},seed:6},
];
const HAND_N01={rows:4,cols:4,labels:'edges',solution:['144#','2025','8901','#602'],clues:[
 {dir:'H',row:0,col:0,len:3,text:'Carré de 12 (12²)',text_en:'Square of 12 (12²)',calc:'12**2'},{dir:'H',row:1,col:0,len:4,text:'Carré de 45 (45²)',text_en:'Square of 45 (45²)',calc:'45**2'},
 {dir:'H',row:2,col:0,len:4,text:'9000 − 99',text_en:'9000 − 99',calc:'9000-99'},{dir:'H',row:3,col:1,len:3,text:'Le double de 301',text_en:'Double 301',calc:'2*301'},
 {dir:'V',row:0,col:0,len:3,text:'2 puissance 7 (2⁷)',text_en:'2 to the power of 7 (2⁷)',calc:'2**7'},{dir:'V',row:0,col:1,len:4,text:'Carré de 64 (64²)',text_en:'Square of 64 (64²)',calc:'64**2'},
 {dir:'V',row:0,col:2,len:4,text:'60 × 70',text_en:'60 × 70',calc:'60*70'},{dir:'V',row:1,col:3,len:3,text:'Le cube de 8 (8³)',text_en:'Cube of 8 (8³)',calc:'8**3'}]};
const TITLE={numbers:'Nombres fléchés',letters:'Mots fléchés'},TITLE_EN={numbers:'Number Crosswords',letters:'Word Crosswords'};
fs.mkdirSync(OUT_EN,{recursive:true});
for(const d of [OUT,OUT_EN])for(const f of fs.readdirSync(d))if(f.endsWith('.json'))fs.unlinkSync(path.join(d,f));
const manifest={version:1,levels:[],grids:[]};
for(const p of PLAN){
 let body;
 if(p.hand)body=HAND_N01;
 else if(p.type==='numbers'){
  let tpl=p.tpl,g=null;
  for(let s=0;s<60&&!g;s++){
   const t=p.tpl||randomTemplate(...p.rt.slice(0,2),p.rt[2],p.rt[3],2,p.seed*100+s);
   if(!t)continue;g=fill({template:t,level:p.level,fams:p.fams,free:p.free,maxGeneric:p.maxGeneric},p.seed*7+s);if(g)tpl=t}
  if(!g)throw new Error('échec '+p.id);
  body={rows:tpl.length,cols:tpl[0].length,labels:edgeLabelsOk(tpl)?'edges':'numbers',solution:g.sol,clues:g.clues.map(c=>({dir:c.dir,row:c.row,col:c.col,len:c.len,text:c.text,text_en:c.text_en,calc:c.calc}))};
 }else{
  let b=null;for(let s=0;s<30&&!b;s++)b=build(p.opts,p.seed*13+s);
  if(!b)throw new Error('échec '+p.id);
  const clueOf=Object.fromEntries(VOCAB.map(([w,c])=>[w,c]));
  const rs=runs(b.sol);
  body={rows:b.sol.length,cols:b.sol[0].length,labels:'numbers',solution:b.sol,clues:rs.map(r=>({dir:r.dir,row:r.row,col:r.col,len:r.len,text:clueOf[answerOf(b.sol,r)]}))};
 }
 const nn=String(p.number).padStart(2,'0'),title=`${TITLE[p.type]} #${nn}`;
 // grilles de nombres : la même grille en français et en anglais (title_en, text_en)
 const en=p.type==='numbers'?{title_en:`${TITLE_EN.numbers} #${nn}`}:{};
 const out={id:p.id,type:p.type,number:p.number,level:p.level,title,...en,...body};
 fs.writeFileSync(path.join(OUT,p.id+'.json'),JSON.stringify(out,null,1)+'\n');
 manifest.grids.push({id:p.id,file:p.id+'.json',type:p.type,number:p.number,level:p.level,title,...en,rows:out.rows,cols:out.cols,clues:out.clues.length});
 console.log(p.id,title,out.rows+'×'+out.cols,out.labels,out.clues.length+' définitions');
}
// grilles de lettres anglaises (vocab-en.js) : mêmes réglages que les grilles françaises, id « m01-en », fichier en/m01.json
const clueEn=Object.fromEntries(VOCAB_EN.map(([w,c])=>[w,c]));
for(const p of PLAN.filter(p=>p.type==='letters')){
 let b=null;for(let s=0;s<60&&!b;s++)b=build(p.opts,p.seed*17+s,VOCAB_EN);
 if(!b)throw new Error('échec '+p.id+'-en');
 const rs=runs(b.sol),id=p.id+'-en',file='en/'+p.id+'.json',title=`${TITLE_EN.letters} #${String(p.number).padStart(2,'0')}`;
 const out={id,lang:'en',type:'letters',number:p.number,level:p.level,title,rows:b.sol.length,cols:b.sol[0].length,labels:'numbers',solution:b.sol,
  clues:rs.map(r=>({dir:r.dir,row:r.row,col:r.col,len:r.len,text:clueEn[answerOf(b.sol,r)]}))};
 fs.writeFileSync(path.join(OUT,file),JSON.stringify(out,null,1)+'\n');
 manifest.grids.push({id,lang:'en',file,type:'letters',number:p.number,level:p.level,title,rows:out.rows,cols:out.cols,clues:out.clues.length});
 console.log(id,title,out.rows+'×'+out.cols,out.labels,out.clues.length+' clues');
}
// grids : ordre français ; grids_en : ordre anglais (nombres partagés, lettres anglaises à la place des lettres françaises)
manifest.levels=LEVELS.map(l=>{const fr=manifest.grids.filter(g=>g.level===l.n&&!g.lang).map(g=>g.id);
 return{...l,grids:fr,grids_en:fr.map(id=>/^m/.test(id)?id+'-en':id)}});
fs.writeFileSync(path.join(OUT,'index.json'),JSON.stringify(manifest,null,1)+'\n');
