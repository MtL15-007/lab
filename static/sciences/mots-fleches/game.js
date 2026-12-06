/* Mots fléchés mathématiques — Le Labo. Aucune dépendance sauf canvas-confetti (vendor/). Données : grilles/*.json (voir docs/mots-fleches.md) */
(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)};
var SKEY='laboMotsFleches.v1';
var BASE='grilles/';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- sauvegarde ---------- */
var save={stars:{},best:{},sound:true};
try{var s0=JSON.parse(localStorage.getItem(SKEY)||'null');if(s0&&typeof s0==='object'){save.stars=s0.stars||{};save.best=s0.best||{};save.sound=s0.sound!==false}}catch(e){}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}}
/* ---------- outils ---------- */
function strip(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
function fmtTime(ms){var t=Math.floor(ms/1000),m=Math.floor(t/60),s=t%60;return(m<10?'0':'')+m+':'+(s<10?'0':'')+s}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
function starStr(n,max){var s='';for(var i=0;i<(max||3);i++)s+=i<n?'★':'<span class="e">☆</span>';return s}
/* ---------- données ---------- */
var MAN=null,CACHE={};
function fetchJSON(f){return fetch(BASE+f,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function gridMeta(id){return MAN.grids.filter(function(g){return g.id===id})[0]}
function loadGrid(id){if(CACHE[id])return Promise.resolve(CACHE[id]);var m=gridMeta(id);if(!m)return Promise.reject(new Error('inconnue'));return fetchJSON(m.file).then(function(d){CACHE[id]=d;return d})}
/* ---------- niveaux ---------- */
function lvStars(n){var l=MAN.levels[n-1];return l.grids.reduce(function(s,id){return s+(save.stars[id]||0)},0)}
function lvMax(n){return MAN.levels[n-1].grids.length*3}
function lvUnlocked(n){if(n<=1)return true;var l=MAN.levels[n-1];if(l.grids.some(function(id){return save.stars[id]}))return true;return lvStars(n-1)>=l.need}
function orderedIds(){var out=[];MAN.levels.forEach(function(l){l.grids.forEach(function(id){out.push(id)})});return out}
function nextId(id){var ids=orderedIds(),i=ids.indexOf(id);for(var k=i+1;k<ids.length;k++){var m=gridMeta(ids[k]);if(lvUnlocked(m.level))return ids[k]}return null}
/* ---------- état de la grille en cours ---------- */
var G=null;
var timer={t0:0,acc:0,run:false,iv:0};
function now(){return performance.now()}
function elapsed(){return timer.acc+(timer.run?now()-timer.t0:0)}
function startTimer(){if(timer.run||G.done)return;timer.run=true;timer.t0=now();clearInterval(timer.iv);timer.iv=setInterval(tick,250);tick()}
function stopTimer(){if(timer.run){timer.acc+=now()-timer.t0;timer.run=false}clearInterval(timer.iv);tick()}
function resetTimer(){clearInterval(timer.iv);timer.run=false;timer.acc=0;tick()}
function tick(){$('#mfTimer').textContent=fmtTime(elapsed())}
document.addEventListener('visibilitychange',function(){if(!timer.run)return;if(document.hidden){timer.acc+=now()-timer.t0;timer.t0=now();clearInterval(timer.iv)}else{timer.t0=now();clearInterval(timer.iv);timer.iv=setInterval(tick,250)}});

function buildState(def){
 var cells=[],r,c;
 for(r=0;r<def.rows;r++){cells.push([]);for(c=0;c<def.cols;c++){var ch=def.solution[r].charAt(c);cells[r].push({r:r,c:c,blk:ch==='#',sol:ch,val:'',hint:false,bad:false,H:-1,V:-1,num:0,el:null})}}
 var clues=def.clues.map(function(k,i){var cs=[];for(var j=0;j<k.len;j++){var rr=k.dir==='H'?k.row:k.row+j,cc=k.dir==='H'?k.col+j:k.col;cs.push(cells[rr][cc]);cells[rr][cc][k.dir]=i}
  return{i:i,dir:k.dir,row:k.row,col:k.col,len:k.len,text:k.text,cells:cs,li:null,label:''}});
 if(def.labels==='edges'){clues.forEach(function(k){k.label=k.dir==='H'?'H'+(k.row+1):'V'+(k.col+1)})}
 else{var n=0;for(r=0;r<def.rows;r++)for(c=0;c<def.cols;c++){var cell=cells[r][c];if(cell.blk)continue;var starts=clues.filter(function(k){return k.row===r&&k.col===c});if(starts.length){n++;cell.num=n;starts.forEach(function(k){k.label=String(n)})}}}
 return{def:def,cells:cells,clues:clues,rows:def.rows,cols:def.cols,type:def.type,active:null,dir:'H',hints:0,done:false,started:false}}
function firstCell(){for(var r=0;r<G.rows;r++)for(var c=0;c<G.cols;c++)if(!G.cells[r][c].blk)return G.cells[r][c]}

/* ---------- rendu de la grille ---------- */
var board,kbd;
function renderBoard(){
 var wrap=$('#mfBoardWrap');wrap.innerHTML='';
 var edges=G.def.labels==='edges';
 board=el('div','mf-board');board.setAttribute('role','grid');board.setAttribute('aria-label',G.def.title);
 var cols=(edges?'auto ':'')+'repeat('+G.cols+',var(--cs))',rows=(edges?'auto ':'')+'repeat('+G.rows+',var(--cs))';
 board.style.gridTemplateColumns=cols;board.style.gridTemplateRows=rows;
 if(edges){board.appendChild(el('span','lbl'));for(var c=0;c<G.cols;c++){var l=el('span','lbl','V'+(c+1));l.dataset.v=c;l.style.minHeight='20px';board.appendChild(l)}}
 for(var r=0;r<G.rows;r++){
  if(edges){var hl=el('span','lbl','H'+(r+1));hl.dataset.h=r;hl.style.minWidth='26px';board.appendChild(hl)}
  for(var c2=0;c2<G.cols;c2++){var cell=G.cells[r][c2];var d=el('div','mf-cell'+(cell.blk?' blk':''));d.setAttribute('role','gridcell');
   if(!cell.blk){d.dataset.r=r;d.dataset.c=c2;if(cell.num)d.appendChild(el('span','n',String(cell.num)));d.appendChild(el('span','ch'))}
   else d.setAttribute('aria-hidden','true');
   cell.el=d;board.appendChild(d)}}
 kbd=el('input','mf-kbd');kbd.type='text';kbd.id='mfKbd';kbd.autocomplete='off';kbd.setAttribute('autocorrect','off');kbd.setAttribute('autocapitalize',G.type==='letters'?'characters':'off');kbd.setAttribute('spellcheck','false');
 kbd.setAttribute('enterkeyhint','next');kbd.setAttribute('aria-label','Saisie de la case sélectionnée');
 if(G.type==='numbers'){kbd.setAttribute('inputmode','numeric');kbd.setAttribute('pattern','[0-9]*')}else{kbd.setAttribute('inputmode','text')}
 board.appendChild(kbd);wrap.appendChild(board);
 board.addEventListener('pointerdown',function(){wasFocused=document.activeElement===kbd},true);
 board.addEventListener('mousedown',function(e){if(e.target.closest('.mf-cell'))e.preventDefault()});
 board.addEventListener('click',onBoardClick);
 kbd.addEventListener('input',onInput);kbd.addEventListener('keydown',onKey);
 kbd.addEventListener('focus',function(){board.classList.add('focus')});kbd.addEventListener('blur',function(){board.classList.remove('focus')});
 sizeBoard()}
function sizeBoard(){if(!G)return;var box=$('#mf').clientWidth||360;var avail=box>860?Math.min(Math.floor(box*0.5),600):box;var edges=G.def.labels==='edges';
 var extra=edges?30:0,gap=4*(G.cols-1)+(edges?4:0);var cs=Math.floor((avail-extra-gap)/G.cols);var max=G.cols<=5?72:G.cols<=7?60:54;cs=Math.max(28,Math.min(max,cs));
 $('#mf').style.setProperty('--cs',cs+'px');placeKbd()}
window.addEventListener('resize',function(){if(G)sizeBoard()});
function placeKbd(){if(!G||!G.active||!kbd)return;var c=G.active.el;kbd.style.left=c.offsetLeft+'px';kbd.style.top=c.offsetTop+'px'}
/* ---------- rendu des définitions ---------- */
function renderClues(){
 var lh=$('#mfClH'),lv=$('#mfClV');lh.innerHTML='';lv.innerHTML='';
 G.clues.forEach(function(k){var li=el('li');var b=el('button','cl');b.type='button';b.dataset.i=k.i;
  b.innerHTML='<span class="id"></span><span class="tx"></span><span class="len"></span><span class="ck" aria-hidden="true">✓</span>';
  $('.id',b).textContent=G.def.labels==='edges'?k.label+' :':k.label+'.';
  $('.tx',b).textContent=k.text;
  $('.len',b).textContent=G.type==='letters'?'('+k.len+')':'';
  b.setAttribute('aria-label',(k.dir==='H'?'Horizontalement ':'Verticalement ')+k.label+' : '+k.text+(G.type==='letters'?', '+k.len+' lettres':''));
  li.appendChild(b);(k.dir==='H'?lh:lv).appendChild(li);k.li=b});
 $('#mfClues').onclick=function(e){var b=e.target.closest('.cl');if(!b||!G)return;selectClue(G.clues[+b.dataset.i],true)}}
/* ---------- sélection & navigation ---------- */
function activeClue(){if(!G.active)return null;var i=G.active[G.dir];return i>=0?G.clues[i]:null}
function setActive(cell,dir){if(cell.blk)return;if(dir&&cell[dir]>=0)G.dir=dir;else if(cell[G.dir]<0)G.dir=G.dir==='H'?'V':'H';G.active=cell;refresh();placeKbd()}
function selectClue(k,focus){var target=k.cells.filter(function(c){return c.val!==c.sol})[0]||k.cells[0];G.dir=k.dir;setActive(target,k.dir);if(focus)focusKbd()}
function focusKbd(){if(!kbd||G.done)return;try{kbd.focus({preventScroll:true})}catch(e){kbd.focus()}ensureAudio()}
var wasFocused=false;
function onBoardClick(e){var d=e.target.closest('.mf-cell');if(!d||d.classList.contains('blk')||G.done)return;var cell=G.cells[+d.dataset.r][+d.dataset.c];
 if(G.active===cell&&wasFocused&&cell.H>=0&&cell.V>=0)G.dir=G.dir==='H'?'V':'H';
 setActive(cell,G.active===cell?G.dir:(cell[G.dir]>=0?G.dir:null));focusKbd()}
function step(cell,dir,delta){var r=cell.r,c=cell.c;do{if(dir==='H')c+=delta;else r+=delta;if(r<0||c<0||r>=G.rows||c>=G.cols)return null}while(G.cells[r][c].blk);return G.cells[r][c]}
function nextInWord(cell,delta){var k=activeClue();if(!k)return null;var i=k.cells.indexOf(cell)+delta;return i>=0&&i<k.cells.length?k.cells[i]:null}
function moveClue(delta){var k=activeClue();var list=G.clues;var i=k?k.i:0;var j=(i+delta+list.length)%list.length;selectClue(list[j],false)}
/* ---------- saisie ---------- */
function allowed(ch){return G.type==='numbers'?/^[0-9]$/.test(ch):/^[A-Z]$/.test(ch)}
function onInput(e){var v=kbd.value;kbd.value='';if(!v||G.done)return;var s=strip(v);for(var i=0;i<s.length;i++)typeChar(s.charAt(i))}
function typeChar(ch){if(!allowed(ch)||!G.active)return;var cell=G.active;
 if(cell.hint){var nx=nextInWord(cell,1);if(nx)setActive(nx);return}
 startTimer();G.started=true;cell.val=ch;cell.bad=false;
 var nx2=nextInWord(cell,1);
 // saute les cases révélées par un indice
 while(nx2&&nx2.hint)nx2=nextInWord(nx2,1);
 afterChange();
 if(G.done)return;
 if(nx2){G.active=nx2;refresh();placeKbd()}}
function onKey(e){if(G.done)return;var k=e.key;
 if(k==='Backspace'||k==='Delete'){e.preventDefault();var cell=G.active;if(!cell)return;
  if(cell.val&&!cell.hint){cell.val='';cell.bad=false;afterChange()}
  else if(k==='Backspace'){var p=nextInWord(cell,-1);while(p&&p.hint)p=nextInWord(p,-1);if(p){G.active=p;if(!p.hint){p.val='';p.bad=false}afterChange();refresh();placeKbd()}}
  return}
 if(k==='ArrowRight'||k==='ArrowLeft'||k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();var dir=(k==='ArrowRight'||k==='ArrowLeft')?'H':'V',delta=(k==='ArrowRight'||k==='ArrowDown')?1:-1;
  var t=step(G.active,dir,delta);if(t){G.dir=dir;if(t[dir]<0)G.dir=dir==='H'?'V':'H';G.active=t;refresh();placeKbd()}else if(G.active[dir]>=0){G.dir=dir;refresh()}return}
 if(k===' '||k==='Enter'){e.preventDefault();if(G.active.H>=0&&G.active.V>=0){G.dir=G.dir==='H'?'V':'H';refresh()}return}
 if(k==='Tab'){e.preventDefault();moveClue(e.shiftKey?-1:1);return}
 if(k==='Escape'){kbd.blur();return}}
function afterChange(){updateClueStates();refresh();checkWin()}
/* ---------- affichage ---------- */
function clueDone(k){return k.cells.every(function(c){return c.val===c.sol})}
function updateClueStates(){G.clues.forEach(function(k){var d=clueDone(k);k.li.classList.toggle('done',d)})}
function refresh(){if(!G)return;var ac=activeClue();var inW=ac?ac.cells:[];
 for(var r=0;r<G.rows;r++)for(var c=0;c<G.cols;c++){var cell=G.cells[r][c];if(cell.blk)continue;var e=cell.el;
  var ch=e.querySelector('.ch');if(ch.textContent!==cell.val)ch.textContent=cell.val;
  e.classList.toggle('act',G.active===cell&&!G.done);e.classList.toggle('inw',inW.indexOf(cell)>=0&&G.active!==cell&&!G.done);
  e.classList.toggle('hint',cell.hint&&!G.done);e.classList.toggle('bad',cell.bad&&!G.done);
  e.setAttribute('aria-label','Ligne '+(r+1)+', colonne '+(c+1)+(cell.val?' : '+cell.val:' : vide'));
  e.setAttribute('aria-selected',G.active===cell?'true':'false')}
 G.clues.forEach(function(k){k.li.classList.toggle('cur',k===ac&&!G.done)});
 board.querySelectorAll('.lbl').forEach(function(l){var on=ac&&((l.dataset.h!==undefined&&ac.dir==='H'&&ac.row===+l.dataset.h)||(l.dataset.v!==undefined&&ac.dir==='V'&&ac.col===+l.dataset.v));l.classList.toggle('act',!!on&&!G.done)});
 var cur=$('#mfCur');if(ac){$('.lab',cur).textContent=(G.def.labels==='edges'?ac.label:ac.label+(ac.dir==='H'?' →':' ↓'));$('.tx',cur).textContent=ac.text+(G.type==='letters'?'  ('+ac.len+' lettres)':'')}
 $('#mfHints').textContent=G.hints}
/* ---------- boutons ---------- */
function setMsg(t,cls){var m=$('#mfMsg');m.textContent=t||'';m.className='mf-msg'+(cls?' '+cls:'')}
function verify(){if(G.done)return;var bad=0,empty=0;G.cells.forEach(function(row){row.forEach(function(c){if(c.blk)return;c.bad=false;if(!c.val)empty++;else if(c.val!==c.sol){c.bad=true;bad++}})});
 refresh();
 if(bad)setMsg(bad+(bad>1?' cases sont incorrectes (en rouge).':' case est incorrecte (en rouge).')+(empty?' Il en reste '+empty+' à remplir.':''),'bad');
 else if(empty)setMsg('Aucune erreur pour l’instant ! Il reste '+empty+(empty>1?' cases':' case')+' à remplir.','good');
 else checkWin()}
function hint(){if(G.done)return;var ac=activeClue(),t=null;
 if(ac)t=ac.cells.filter(function(c){return c.val!==c.sol})[0]||null;
 if(!t){outer:for(var r=0;r<G.rows;r++)for(var c=0;c<G.cols;c++){var x=G.cells[r][c];if(!x.blk&&x.val!==x.sol){t=x;break outer}}}
 if(!t){setMsg('Tout est déjà juste : rien à révéler.');return}
 startTimer();G.hints++;t.val=t.sol;t.hint=true;t.bad=false;G.active=t;setMsg('Indice utilisé : une case a été révélée.');afterChange();placeKbd();focusKbd()}
function reset(){hideWin();G.cells.forEach(function(row){row.forEach(function(c){c.val='';c.hint=false;c.bad=false;c.el.classList.remove('win','ok-instant');c.el.style.removeProperty('--d')})});
 G.hints=0;G.done=false;G.started=false;resetTimer();setMsg('');G.dir='H';var f=firstCell();G.active=f;if(f[G.dir]<0)G.dir='V';
 board.classList.remove('won');$('#mfCheck').disabled=false;$('#mfHint').disabled=false;
 updateClueStates();refresh();placeKbd()}
/* ---------- victoire ---------- */
var AC=null;
function ensureAudio(){if(AC||!save.sound)return;try{var C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C();if(AC&&AC.state==='suspended')AC.resume()}catch(e){AC=null}}
function playTone(){if(!save.sound)return;ensureAudio();if(!AC)return;try{if(AC.state==='suspended')AC.resume();var t0=AC.currentTime+.05;[523.25,659.25,783.99,1046.5].forEach(function(f,i){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;var t=t0+i*.14;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+1.2)})}catch(e){}}
var confettiFn=null;
function confettiBurst(){if(RM||!window.confetti)return;try{
 var cv=$('#mfConfetti');if(!confettiFn)confettiFn=window.confetti.create(cv,{resize:true,useWorker:false,disableForReducedMotion:true});
 var colors=['#141414','#e8a33d','#1f3fbf','#10b981','#ffffff','#14532d'];var end=Date.now()+2000;
 (function frame(){confettiFn({particleCount:3,angle:60,spread:55,origin:{x:0,y:.75},colors:colors,ticks:140,scalar:.9});confettiFn({particleCount:3,angle:120,spread:55,origin:{x:1,y:.75},colors:colors,ticks:140,scalar:.9});if(Date.now()<end)requestAnimationFrame(frame)})();
 confettiFn({particleCount:40,spread:80,origin:{y:.45},colors:colors,scalar:.9,ticks:150})}catch(e){}}
function checkWin(){if(G.done)return;var ok=G.cells.every(function(row){return row.every(function(c){return c.blk||c.val===c.sol})});if(ok)win()}
function starsFor(h){return h===0?3:h===1?2:1}
function win(){G.done=true;stopTimer();if(kbd)kbd.blur();setMsg('');
 var ms=elapsed(),stars=starsFor(G.hints),id=G.def.id;
 var prevBest=save.best[id],rec=prevBest===undefined||ms<prevBest;
 var before=MAN.levels.map(function(l){return lvUnlocked(l.n)});
 if((save.stars[id]||0)<stars)save.stars[id]=stars;if(rec)save.best[id]=Math.round(ms);persist();
 var after=MAN.levels.map(function(l){return lvUnlocked(l.n)});var newly=MAN.levels.filter(function(l,i){return !before[i]&&after[i]});
 G.clues.forEach(function(k){k.li.classList.add('done');k.li.classList.remove('cur')});
 // vague : cases qui passent au vert l'une après l'autre sur ~0,5 s
 var list=[];G.cells.forEach(function(row){row.forEach(function(c){if(!c.blk)list.push(c)})});list.sort(function(a,b){return(a.r+a.c)-(b.r+b.c)||a.r-b.r});
 list.forEach(function(c,i){c.bad=false;c.hint=false;c.el.classList.remove('act','inw','hint','bad');
  if(RM){c.el.classList.add('ok-instant')}else{c.el.style.setProperty('--d',(i/Math.max(1,list.length-1)*.5).toFixed(3)+'s');c.el.classList.add('win')}});
 board.classList.add('won');$('#mfCheck').disabled=true;$('#mfHint').disabled=true;
 setTimeout(function(){confettiBurst();playTone()},RM?0:350);
 showWin(ms,stars,rec,prevBest,newly);refresh();var cb=$('#mfCur');$('.lab',cb).textContent='✓';$('.tx',cb).textContent='Grille réussie !'}
function shareText(ms,stars,hints){var m=gridMeta(G.def.id),lv=MAN.levels[G.def.level-1];
 var s='';for(var i=0;i<stars;i++)s+='⭐';
 var url=location.origin+location.pathname+'#'+G.def.id;
 return 'Le Labo · '+G.def.title+' (niveau '+G.def.level+')\n'+s+' – '+fmtTime(ms)+' ('+hints+(hints>1?' indices':' indice')+')\n'+new Array(G.clues.length+1).join('🟩')+'\n'+url}
function showWin(ms,stars,rec,prevBest,newly){var w=$('#mfWin');w.hidden=false;w.classList.toggle('rm',RM);
 var st='';for(var i=0;i<3;i++)st+='<span class="'+(i<stars?'on':'off')+'">⭐</span>';
 var nx=nextId(G.def.id);
 var un=newly.map(function(l){return'<p class="unlock">🔓 Niveau '+l.n+' débloqué : '+l.name+' !</p>'}).join('');
 w.innerHTML='<h2>Bravo, grille réussie !</h2><div class="stars" aria-label="'+stars+' étoile'+(stars>1?'s':'')+' sur 3">'+st+'</div>'+un+
  '<dl><div><dt>Temps</dt><dd>'+fmtTime(ms)+(rec?'<span class="rec">RECORD</span>':'')+'</dd></div><div><dt>Indices</dt><dd>'+G.hints+'</dd></div>'+(!rec&&prevBest!==undefined?'<div><dt>Meilleur</dt><dd>'+fmtTime(prevBest)+'</dd></div>':'')+'</dl>'+
  '<div class="row"><button type="button" class="btn-mf line" id="mfShare">Partager</button>'+(nx?'<a class="btn-mf green" id="mfNext2" href="#'+nx+'">Grille suivante →</a>':'<a class="btn-mf green" href="#niveaux">Choisir un niveau →</a>')+'</div>';
 $('#mfShare').onclick=function(){share(ms)};
 var delay=RM?0:650;setTimeout(function(){w.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})},delay)}
function hideWin(){var w=$('#mfWin');w.hidden=true;w.innerHTML=''}
function share(ms){var text=shareText(ms,starsFor(G.hints),G.hints);var b=$('#mfShare');
 function copied(){var o=b.textContent;b.textContent='Copié !';setTimeout(function(){b.textContent='Partager'},2000)}
 function clip(){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text).then(copied).catch(legacy);return legacy()}
 function legacy(){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');copied()}catch(e){}document.body.removeChild(t)}
 window.__mfLastShare=text;
 var coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
 if(navigator.share&&coarse){navigator.share({text:text}).catch(function(e){if(e&&e.name==='AbortError')return;clip()})}else clip()}
/* ---------- écrans ---------- */
function showView(v){$('#mfLevels').hidden=v!=='levels';$('#mfGame').hidden=v!=='game'}
function renderLevels(){
 var host=$('#mfLevelList');host.innerHTML='';var total=0,tmax=0;
 MAN.levels.forEach(function(l){var un=lvUnlocked(l.n),prev=l.n>1?lvStars(l.n-1):0;total+=lvStars(l.n);tmax+=lvMax(l.n);
  var sec=el('section','mf-lv'+(un?'':' locked'));sec.dataset.level=l.n;
  sec.innerHTML='<header><div class="num">'+(un?l.n:'🔒')+'</div><div><b>'+l.icon+' Niveau '+l.n+' · '+l.name+'</b><small>'+l.topics+'</small></div><span class="tot">★ '+lvStars(l.n)+'/'+lvMax(l.n)+'</span></header>'+(un?'':'<p class="lockmsg">Débloqué avec '+l.need+' ★ au niveau '+(l.n-1)+' (tu en as '+prev+').</p>');
  var ul=el('ul','mf-tiles');
  l.grids.forEach(function(id){var g=gridMeta(id),s=save.stars[id]||0,b=save.best[id];var li=el('li');var a=el('a','mf-tile'+(un?'':' off'));a.href='#'+id;a.dataset.grid=id;if(!un)a.setAttribute('aria-disabled','true'),a.tabIndex=-1;
   a.innerHTML='<span class="ic" aria-hidden="true">'+(g.type==='numbers'?'🔢':'🔤')+'</span><span><b>'+g.title+'</b><small>'+g.rows+'×'+g.cols+' · '+g.clues+' définitions'+(b?' · '+fmtTime(b):'')+'</small></span><span class="st" aria-label="'+s+' étoile(s) sur 3">'+starStr(s)+'</span>';li.appendChild(a);ul.appendChild(li)});
  sec.appendChild(ul);host.appendChild(sec)});
 $('#mfTotal').textContent='★ '+total+'/'+tmax}
function openLevels(){G=null;clearInterval(timer.iv);timer.run=false;showView('levels');renderLevels();document.title='Mots fléchés mathématiques · Le Labo'}
function openGrid(id){var m=gridMeta(id);if(!m||!lvUnlocked(m.level)){location.hash='#niveaux';return}
 loadGrid(id).then(function(def){
  G=buildState(def);hideWin();resetTimer();setMsg('');$('#mfCheck').disabled=false;$('#mfHint').disabled=false;
  var lv=MAN.levels[def.level-1];
  $('#mfTitle').textContent=def.title;$('#mfLvl').textContent='Niveau '+lv.n+' · '+lv.name;
  var nx=nextId(id);var nb=$('#mfNext');nb.textContent=nx?'Grille suivante →':'Niveaux →';nb.setAttribute('href','#'+(nx||'niveaux'));
  $('#mfHowTo').innerHTML=def.type==='numbers'?'<strong>Comment jouer :</strong> Tapez un chiffre (0 à 9) par case. Les réponses horizontales et verticales se croisent.':'<strong>Comment jouer :</strong> Tapez une lettre par case (sans accent). Les mots horizontaux et verticaux se croisent.';
  showView('game');renderBoard();renderClues();
  var f=firstCell();G.dir=f.H>=0?'H':'V';G.active=f;updateClueStates();refresh();sizeBoard();
  document.title=def.title+' · Le Labo';window.scrollTo(0,0)
 }).catch(function(){showView('levels');renderLevels();$('#mfErr').hidden=false})}
function route(){if(!MAN)return;var h=decodeURIComponent(location.hash.replace(/^#/,''));$('#mfErr').hidden=true;
 if(h&&h!=='niveaux'&&gridMeta(h))openGrid(h);else{if(h&&h!=='niveaux')history.replaceState(null,'',location.pathname);openLevels()}}
window.addEventListener('hashchange',route);
/* ---------- init ---------- */
function updSound(){var b=$('#mfSnd');b.textContent=save.sound?'🔊':'🔇';b.setAttribute('aria-pressed',save.sound?'true':'false');b.setAttribute('aria-label',save.sound?'Son activé : couper le son':'Son coupé : activer le son');b.title=b.getAttribute('aria-label')}
function init(){
 $('#mfSnd').addEventListener('click',function(){save.sound=!save.sound;persist();updSound();if(save.sound){ensureAudio();playTone()}});updSound();
 $('#mfCheck').onclick=function(){verify();focusKbdSoft()};$('#mfHint').onclick=hint;$('#mfReset').onclick=reset;
 $('#mfCur .prev').onclick=function(){if(G){moveClue(-1);focusKbd()}};$('#mfCur .next').onclick=function(){if(G){moveClue(1);focusKbd()}};
 $('#mfResetAll').onclick=function(){if(confirm('Effacer toutes les étoiles et tous les records de ce jeu ?')){save.stars={};save.best={};persist();renderLevels()}};
 fetchJSON('index.json').then(function(m){MAN=m;$('#mfLoading').hidden=true;route()}).catch(function(){$('#mfLoading').hidden=true;$('#mfErr').hidden=false;showView('levels')})}
function focusKbdSoft(){}
// pour les tests automatiques
window.__mf={get G(){return G},get save(){return save},shareText:function(){return G&&G.done?window.__mfLastShare:null},lvUnlocked:function(n){return lvUnlocked(n)}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
