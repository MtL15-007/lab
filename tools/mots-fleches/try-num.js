const {fill}=require('./gen-numbers');const {randomTemplate}=require('./templates');
const FAM1=['carre','cube','pow2','pow','mul','double','triple','moitie','quart','somme','diff'];
const FAM2=[...FAM1,'sqrt','pct','idrem','sumsq','pgcd','ppcm','poly','perim','dix','sci','aire','eq','hyp','fact'];
const FAM3=[...FAM2,'mixpow','diag','gauss','img','prodnot','mains','fracde','nbdiv','prod3','cubemix'];
for(const [R,C,nb,maxLen,level,F,free,seed] of [[5,5,5,4,2,FAM2,1,1],[5,5,4,4,2,FAM2,2,2],[5,6,6,5,3,FAM3,2,3],[6,6,8,5,3,FAM3,2,4]]){
 const tpl=randomTemplate(R,C,nb,maxLen,2,seed);console.log(tpl&&tpl.join('/'));if(!tpl)continue;
 const t=Date.now();const g=fill({template:tpl,level,fams:F,free},seed);console.log(Date.now()-t,'ms',g&&g.sol.join('/'));if(g)for(const c of g.clues)console.log(' ',c.dir,c.row,c.col,c.len,c.text)}
