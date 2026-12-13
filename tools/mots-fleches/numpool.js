// Définitions « calcul » pour les grilles de nombres. Chaque entrée : {fam,level,text,calc,val}
// text = énoncé affiché (jamais la réponse) ; en = le même énoncé en anglais (text_en) ; calc = expression JS vérifiée par verify.js ; val = résultat (chaîne de chiffres)
const {sup,fmtN,fmtE}=require('./common');
const E=[];
const add=(fam,level,text,calc,val,en)=>{if(Number.isInteger(val)&&val>=10&&val<1e6)E.push({fam,level,text,en:en===undefined?text:en,calc,val:String(val)})};
// ---- niveau 1
for(let n=4;n<=99;n++)add('carre',1,`Carré de ${n} (${n}²)`,`${n}**2`,n*n,`Square of ${n} (${n}²)`);
for(let n=3;n<=21;n++)add('cube',1,`Le cube de ${n} (${n}³)`,`${n}**3`,n**3,`Cube of ${n} (${n}³)`);
for(let k=5;k<=16;k++)add('pow2',1,`2 puissance ${k} (2${sup(k)})`,`2**${k}`,2**k,`2 to the power of ${k} (2${sup(k)})`);
for(const [b,ks] of [[3,[3,4,5,6,7,8]],[5,[2,3,4,5,6]],[6,[2,3,4]],[7,[2,3,4]],[9,[2,3,4,5]],[10,[2,3,4,5]]])for(const k of ks)add('pow',1,`${b} puissance ${k} (${b}${sup(k)})`,`${b}**${k}`,b**k,`${b} to the power of ${k} (${b}${sup(k)})`);
for(let a=2;a<=99;a++)for(let b=a;b<=99;b++){const v=a*b;if(v>=10&&v<10000)add('mul',a<=25&&b<=25||a%10===0||b%10===0||a%5===0&&b<=30?1:2,`${a} × ${b}`,`${a}*${b}`,v)}
for(let n=6;n<=999;n+=1){if(n%1===0){const d=n*2;if(d>=10&&d<10000&&(n%5===0||n<150||n%11===0))add('double',1,`Le double de ${fmtN(n)}`,`2*${n}`,d,`Double ${fmtE(n)}`)}}
for(let n=4;n<=499;n++){const t=n*3;if(t>=10&&t<10000&&(n%5===0||n<100||n%7===0))add('triple',1,`Le triple de ${fmtN(n)}`,`3*${n}`,t,`Triple ${fmtE(n)}`)}
for(let v=10;v<=999;v++){if(v%5===0||v<100||v%25===0)add('moitie',1,`La moitié de ${fmtN(v*2)}`,`${v*2}/2`,v,`Half of ${fmtE(v*2)}`)}
for(let v=10;v<=2499;v++){if(v%5===0||v<100)add('quart',1,`Le quart de ${fmtN(v*4)}`,`${v*4}/4`,v,`A quarter of ${fmtE(v*4)}`)}
for(let a=10;a<=990;a+=1)for(const b of [9,11,15,19,25,99,101]){if(a%5===0||a%10===0){add('somme',1,`${fmtN(a)} + ${b}`,`${a}+${b}`,a+b,`${fmtE(a)} + ${b}`);if(a>b)add('diff',1,`${fmtN(a)} − ${b}`,`${a}-${b}`,a-b,`${fmtE(a)} − ${b}`)}}
for(let a=1000;a<=9000;a+=500)for(const b of [1,9,11,99,101,250]){add('diff',1,`${fmtN(a)} − ${b}`,`${a}-${b}`,a-b)}
// ---- niveau 2
for(let n=3;n<=316;n++)add('sqrt',n<=60?2:3,`Racine carrée de ${fmtN(n*n)} (√${n*n})`,`Math.sqrt(${n*n})`,n,`Square root of ${fmtE(n*n)} (√${n*n})`);
for(const p of [5,10,15,20,25,30,40,50,60,75,80])for(let N=40;N<=9900;N+=20){const v=N*p/100;if(Number.isInteger(v)&&(N%100===0||N%50===0||N%200===20))add('pct',2,`${p} % de ${fmtN(N)}`,`${N}*${p}/100`,v,`${p}% of ${fmtE(N)}`)}
for(let a=2;a<=99;a++)for(let b=1;b<a&&b<=12;b++){add('idrem',2,`(${a} + ${b})²`,`(${a}+${b})**2`,(a+b)**2);add('idrem',2,`${a}² − ${b}²`,`${a}**2-${b}**2`,a*a-b*b)}
for(let a=3;a<=60;a++)for(let b=2;b<a&&b<=60;b++){if((a*a+b*b)%5===0||a%10===0&&b%10===0)add('sumsq',2,`${a}² + ${b}²`,`${a}**2+${b}**2`,a*a+b*b)}
const gcd=(a,b)=>b?gcd(b,a%b):a;
for(let a=12;a<=240;a++)for(let b=a+1;b<=240;b+=1){const g=gcd(a,b);if(g>=6&&g<=60&&g<a&&g<b&&(a*b)%7!==3){if(g>=10)add('pgcd',2,`PGCD de ${a} et ${b}`,`gcd(${a},${b})`,g,`GCD of ${a} and ${b}`)}}
for(let a=6;a<=60;a++)for(let b=a+1;b<=60;b++){const g=gcd(a,b);const l=a*b/g;if(g>1&&g<a&&l>=100&&l<5000&&(a%2===0||b%2===0))add('ppcm',2,`PPCM de ${a} et ${b}`,`lcm(${a},${b})`,l,`LCM of ${a} and ${b}`)}
for(let n=5;n<=40;n++)add('poly',2,`Somme des angles d’un polygone à ${n} côtés (en degrés)`,`(${n}-2)*180`,(n-2)*180,`Sum of the angles of a ${n}-sided polygon (in degrees)`);
for(let a=20;a<=300;a+=5)for(let b=15;b<a&&b<=250;b+=5){const p=2*(a+b);if(p>=100&&p<1500&&(a+b)%5===0&&a%10!==b%10)add('perim',2,`Périmètre d’un rectangle de ${a} sur ${b}`,`2*(${a}+${b})`,p,`Perimeter of a ${a} by ${b} rectangle`)}
for(let a=2;a<=99;a++)for(const e of [2,3,4]){const v=a*10**e;if(v<1e5&&a!==10&&(a%5===0||a<10))add('dix',2,`${a} × 10${sup(e)}`,`${a}*10**${e}`,v)}
for(const m of [1.2,1.5,2.5,3.6,4.5,6.4,7.5,8.1,9.6]){for(const e of [2,3,4]){const v=Math.round(m*10**e);if(v>=100&&Number.isInteger(m*10**e))add('sci',2,`${String(m).replace('.',',')} × 10${sup(e)}`,`${m}*10**${e}`,v,`${m} × 10${sup(e)}`)}}
for(let b=10;b<=200;b+=2)for(let h=5;h<=100;h+=5){if(b*h/2>=100&&(b*h)%2===0&&b%2===0&&h%5===0&&b%10!==h%10)add('aire',2,`Aire d’un triangle de base ${b} et de hauteur ${h}`,`${b}*${h}/2`,b*h/2,`Area of a triangle with base ${b} and height ${h}`)}
for(let x=10;x<=999;x++)for(const [p,q] of [[7,3],[12,5],[9,4],[11,6],[4,9],[8,15],[6,7],[13,8]]){if(x%5===0||x<=40)add('eq',2,`Solution de ${p}x − ${q} = ${p*x-q}`,`${x}`,x,`Solve ${p}x − ${q} = ${p*x-q}`)}
const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,40,41],[12,35,37]];
for(const [a,b,c] of triples)for(let k=2;k<=30;k++){const A=a*k,B=b*k,C=c*k;if(C>=10&&C<1e4&&k%1===0)add('hyp',C<=200?2:3,`Hypoténuse d’un triangle rectangle de côtés ${A} et ${B}`,`Math.sqrt(${A}**2+${B}**2)`,C,`Hypotenuse of a right triangle with legs ${A} and ${B}`)}
for(const [n,v] of [[4,24],[5,120],[6,720],[7,5040],[8,40320]])add('fact',2,`Factorielle de ${n} (${n}!)`,`fact(${n})`,v,`Factorial of ${n} (${n}!)`);
// ---- niveau 3
for(let n=100;n<=316;n++)if(n%5!==0||n%10===5)add('carre',3,`Carré de ${n} (${n}²)`,`${n}**2`,n*n,`Square of ${n} (${n}²)`);
for(let n=22;n<=46;n++)add('cube',3,`Le cube de ${n} (${n}³)`,`${n}**3`,n**3,`Cube of ${n} (${n}³)`);
for(let a=100;a<=999;a+=5)for(const b of [12,15,16,18,24,25,32,35,36]){const v=a*b;if(v>=10000&&v<1e5&&a%10===5)add('mul',3,`${a} × ${b}`,`${a}*${b}`,v)}
for(let a=2;a<=9;a++)for(let b=2;b<=9;b++)for(const [ea,eb] of [[2,3],[3,2],[4,3],[3,3],[5,2],[4,4],[5,3],[2,5]]){if(a!==b){const v=a**ea+b**eb;if(v>=10&&v<1e5)add('mixpow',3,`${a}${sup(ea)} + ${b}${sup(eb)}`,`${a}**${ea}+${b}**${eb}`,v);const w=a**ea-b**eb;if(w>=10&&w<1e5)add('mixpow',3,`${a}${sup(ea)} − ${b}${sup(eb)}`,`${a}**${ea}-${b}**${eb}`,w)}}
for(let n=8;n<=120;n++)add('diag',3,`Nombre de diagonales d’un polygone à ${n} côtés`,`${n}*(${n}-3)/2`,n*(n-3)/2,`Number of diagonals of a ${n}-sided polygon`);
for(let n=10;n<=140;n++)add('gauss',3,`Somme des entiers de 1 à ${n}`,`${n}*(${n}+1)/2`,n*(n+1)/2,`Sum of the whole numbers from 1 to ${n}`);
for(let x=3;x<=60;x++)for(const [p,q] of [[3,5],[2,7],[5,12],[4,9],[7,1],[6,13],[3,2]])add('img',3,`Image de ${x} par f(x) = ${p}x² − ${q}`,`${p}*${x}**2-${q}`,p*x*x-q,`f(${x}) when f(x) = ${p}x² − ${q}`);
for(let a=10;a<=99;a++)for(let b=3;b<a-1&&b<=60;b+=1){if(a%2===b%2&&(a+b)%10===0)add('prodnot',3,`(${a} + ${b})(${a} − ${b})`,`(${a}+${b})*(${a}-${b})`,a*a-b*b)}
for(let n=6;n<=120;n++)add('mains',3,`Nombre de poignées de main échangées entre ${n} personnes`,`${n}*(${n}-1)/2`,n*(n-1)/2,`Number of handshakes when ${n} people each shake hands once`);
for(let n=1;n<=24;n++)for(let k of [3,5,7,9,11,13]){const N=n*8;for(const dd of [3,5,7]){const v=N*dd/8;if(Number.isInteger(v)&&v>=10&&v<10000&&N>=40)add('fracde',3,`Les ${dd}/8 de ${fmtN(N*10)}`,`${N*10}*${dd}/8`,v*10,`${dd}/8 of ${fmtE(N*10)}`)}}
for(const [N,d] of [[360,24],[720,30],[840,32],[1260,36],[2520,48],[180,18],[240,20],[504,24],[630,24],[900,27]])add('nbdiv',3,`Nombre de diviseurs positifs de ${fmtN(N)}`,`ndiv(${N})`,d,`Number of positive divisors of ${fmtE(N)}`);
for(let a=11;a<=99;a++)for(let b=11;b<=99;b++){if((a+b)%25===0&&a<b&&gcd(a,b)===1&&a*b>=1000)add('prod3',3,`${a} × ${b} − ${a}`,`${a}*${b}-${a}`,a*b-a)}
for(let a=2;a<=15;a++)for(let b=2;b<=12;b++)for(let c=1;c<=9;c++){const v=a**3*b+c**3;if(v>=100&&v<5000&&b<8&&a>3&&a!==c)add('cubemix',3,`${a}³ × ${b} + ${c}³`,`${a}**3*${b}+${c}**3`,v)}
module.exports=E;
// Fonctions auxiliaires disponibles pour les `calc`
module.exports.helpers={gcd,lcm:(a,b)=>a*b/gcd(a,b),fact:n=>n<=1?1:n*module.exports.helpers.fact(n-1),ndiv:n=>{let c=0;for(let i=1;i<=n;i++)if(n%i===0)c++;return c}};
