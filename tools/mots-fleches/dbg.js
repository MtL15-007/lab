const {build}=require('./gen-letters');
for(const [lv,R,C,m,m3] of [[2,7,7,7,3],[2,8,8,8,4],[3,9,9,8,4],[3,9,10,9,4],[3,10,10,10,4]]){const t=Date.now();const b=build({rows:R,cols:C,level:lv,minWords:m,maxWords:16,minRows:R-1,minCols:C-1,must3:m3,tries:1500},5);console.log(lv,R,C,m,b&&b.placed.length,Date.now()-t);if(b)console.log(b.sol.join('\n'),'\n',b.placed.map(p=>p.w).join(' '))}
