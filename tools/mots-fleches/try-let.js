const {build}=require('./gen-letters');
for(const [o,seed] of [[{rows:6,cols:6,level:1,minWords:6,maxWords:9,minRows:5,minCols:5,tries:800},1],[{rows:8,cols:8,level:2,minWords:9,maxWords:13,minRows:7,minCols:7,must3:4,tries:1500},2],[{rows:9,cols:10,level:3,minWords:11,maxWords:16,minRows:8,minCols:9,must3:5,tries:2500},3]]){
 const t=Date.now();const b=build(o,seed);console.log(Date.now()-t,'ms');if(b){console.log(b.sol.join('\n'));console.log(b.placed.map(p=>p.w).join(' '))}else console.log('none')}
