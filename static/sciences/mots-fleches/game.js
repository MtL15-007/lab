/* Nombres fléchés — Le Labo. Aucune dépendance sauf canvas-confetti (vendor/). Données : grilles/*.json (voir docs/mots-fleches.md) */
(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)};
/* ---------- langue (labo-lang.js) : français par défaut, anglais si LABO.en ---------- */
var LABO_=window.LABO||{en:false,L:function(f){return f}};
var EN=!!LABO_.en;
function T(fr,en){return LABO_.L(fr,en)}
var SKEY='laboMotsFleches.v1';
var BASE='grilles/';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- sauvegarde ---------- */
var save={stars:{},best:{},sound:true,native:false};
try{var s0=JSON.parse(localStorage.getItem(SKEY)||'null');if(s0&&typeof s0==='object'){save.stars=s0.stars||{};save.best=s0.best||{};save.sound=s0.sound!==false;save.native=s0.native===true}}catch(e){}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}}
/* ---------- appareil tactile ---------- */
// TOUCH : téléphone / tablette (pointeur principal grossier). Sur ces appareils on affiche un clavier intégré au jeu (sauf si le joueur préfère celui du système).
var TOUCH=false;try{TOUCH=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(hover:hover)').matches)}catch(e){}
function padMode(){return TOUCH&&!save.native}
/* ---------- outils ---------- */
function strip(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
function fmtTime(ms){var t=Math.floor(ms/1000),m=Math.floor(t/60),s=t%60;return(m<10?'0':'')+m+':'+(s<10?'0':'')+s}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e}
function starStr(n,max){var s='';for(var i=0;i<(max||3);i++)s+=i<n?'★':'<span class="e">☆</span>';return s}
/* ---------- données ---------- */
var MAN=null,CACHE={};
function fetchJSON(f){return fetch(BASE+f,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
// grilles de la langue courante : niveaux[].grids (français) ou niveaux[].grids_en (anglais : mêmes grilles de nombres, grilles de lettres anglaises)
function lvGrids(l){return EN&&l.grids_en?l.grids_en:l.grids}
function lvName(l){return EN&&l.name_en||l.name}
function lvTopics(l){return EN&&l.topics_en||l.topics}
function gTitle(g){return EN&&g.title_en||g.title}
function inLang(id){return MAN.levels.some(function(l){return lvGrids(l).indexOf(id)>=0})}
function gridMeta(id){return MAN.grids.filter(function(g){return g.id===id&&inLang(id)})[0]}
function loadGrid(id){if(CACHE[id])return Promise.resolve(CACHE[id]);var m=gridMeta(id);if(!m)return Promise.reject(new Error('inconnue'));return fetchJSON(m.file).then(function(d){CACHE[id]=d;return d})}
/* ---------- niveaux ---------- */
function lvStars(n){var l=MAN.levels[n-1];return lvGrids(l).reduce(function(s,id){return s+(save.stars[id]||0)},0)}
function lvMax(n){return lvGrids(MAN.levels[n-1]).length*3}
function lvUnlocked(n){if(n<=1)return true;var l=MAN.levels[n-1];if(lvGrids(l).some(function(id){return save.stars[id]}))return true;return lvStars(n-1)>=l.need}
function orderedIds(){var out=[];MAN.levels.forEach(function(l){lvGrids(l).forEach(function(id){out.push(id)})});return out}
function nextId(id){var ids=orderedIds(),i=ids.indexOf(id);for(var k=i+1;k<ids.length;k++){var m=gridMeta(ids[k]);if(lvUnlocked(m.level))return ids[k]}return null}
/* ---------- état de la grille en cours ---------- */
var G=null;
var timer={t0:0,acc:0,run:false,iv:0};
function now(){return performance.now()}
function elapsed(){return timer.acc+(timer.run?now()-timer.t0:0)}
function startTimer(){if(timer.run||G.done)return;timer.run=true;timer.t0=now();clearInterval(timer.iv);timer.iv=setInterval(tick,250);tick()}
function stopTimer(){if(timer.run){timer.acc+=now()-timer.t0;timer.run=false}clearInterval(timer.iv);tick()}
function resetTimer(){clearInterval(timer.iv);timer.run=false;timer.acc=0;tick()}
var tmEl=null,tmLast='';
function tick(){var s=fmtTime(elapsed());if(s===tmLast)return;tmLast=s;(tmEl||(tmEl=$('#mfTimer'))).textContent=s}
document.addEventListener('visibilitychange',function(){if(!timer.run)return;if(document.hidden){timer.acc+=now()-timer.t0;timer.t0=now();clearInterval(timer.iv)}else{timer.t0=now();clearInterval(timer.iv);timer.iv=setInterval(tick,250)}});

function buildState(def){
 var cells=[],r,c;
 for(r=0;r<def.rows;r++){cells.push([]);for(c=0;c<def.cols;c++){var ch=def.solution[r].charAt(c);cells[r].push({r:r,c:c,blk:ch==='#',sol:ch,val:'',hint:false,bad:false,H:-1,V:-1,num:0,el:null})}}
 var clues=def.clues.map(function(k,i){var cs=[];for(var j=0;j<k.len;j++){var rr=k.dir==='H'?k.row:k.row+j,cc=k.dir==='H'?k.col+j:k.col;cs.push(cells[rr][cc]);cells[rr][cc][k.dir]=i}
  return{i:i,dir:k.dir,row:k.row,col:k.col,len:k.len,text:EN&&k.text_en||k.text,cells:cs,li:null,label:''}});
 if(def.labels==='edges'){clues.forEach(function(k){k.label=k.dir==='H'?'H'+(k.row+1):'V'+(k.col+1)})}
 else{var n=0;for(r=0;r<def.rows;r++)for(c=0;c<def.cols;c++){var cell=cells[r][c];if(cell.blk)continue;var starts=clues.filter(function(k){return k.row===r&&k.col===c});if(starts.length){n++;cell.num=n;starts.forEach(function(k){k.label=String(n)})}}}
 return{def:def,cells:cells,clues:clues,rows:def.rows,cols:def.cols,type:def.type,active:null,dir:'H',hints:0,done:false,started:false}}
function firstCell(){for(var r=0;r<G.rows;r++)for(var c=0;c<G.cols;c++)if(!G.cells[r][c].blk)return G.cells[r][c]}

/* ---------- rendu de la grille ---------- */
var board,kbd;
function renderBoard(){
 var wrap=$('#mfBoardWrap');wrap.innerHTML='';
 var edges=G.def.labels==='edges';
 board=el('div','mf-board');board.setAttribute('role','grid');board.setAttribute('aria-label',gTitle(G.def));
 var cols=(edges?'auto ':'')+'repeat('+G.cols+',var(--cs))',rows=(edges?'auto ':'')+'repeat('+G.rows+',var(--cs))';
 board.style.gridTemplateColumns=cols;board.style.gridTemplateRows=rows;
 if(edges){board.appendChild(el('span','lbl'));for(var c=0;c<G.cols;c++){var l=el('span','lbl','V'+(c+1));l.dataset.v=c;l.style.minHeight='20px';board.appendChild(l)}}
 for(var r=0;r<G.rows;r++){
  if(edges){var hl=el('span','lbl','H'+(r+1));hl.dataset.h=r;hl.style.minWidth='26px';board.appendChild(hl)}
  for(var c2=0;c2<G.cols;c2++){var cell=G.cells[r][c2];var d=el('div','mf-cell'+(cell.blk?' blk':''));d.setAttribute('role','gridcell');
   if(!cell.blk){d.dataset.r=r;d.dataset.c=c2;if(cell.num)d.appendChild(el('span','n',String(cell.num)));cell.ch=el('span','ch');d.appendChild(cell.ch)}
   else d.setAttribute('aria-hidden','true');
   cell.el=d;board.appendChild(d)}}
 if(kbd&&kbd.parentNode)kbd.parentNode.removeChild(kbd);
 kbd=el('input','mf-kbd');kbd.type='text';kbd.id='mfKbd';kbd.autocomplete='off';kbd.setAttribute('autocorrect','off');kbd.setAttribute('autocapitalize',G.type==='letters'?'characters':'off');kbd.setAttribute('spellcheck','false');
 kbd.setAttribute('enterkeyhint','next');kbd.setAttribute('aria-label',T('Saisie de la case sélectionnée','Entry for the selected square'));
 applyKbdMode();resetKbd();
 // sur téléphone le champ vit dans la barre du bas (fixe) : il ne bouge jamais, donc aucun saut de page quand il prend le focus
 if(dock)dock.appendChild(kbd);else board.appendChild(kbd);
 wrap.appendChild(board);
 board.addEventListener('pointerdown',function(){wasFocused=document.activeElement===kbd},true);
 board.addEventListener('mousedown',function(e){if(e.target.closest('.mf-cell'))e.preventDefault()});
 board.addEventListener('click',onBoardClick);
 kbd.addEventListener('input',onInput);kbd.addEventListener('keydown',onKey);
 kbd.addEventListener('focus',function(){board.classList.add('focus')});kbd.addEventListener('blur',function(){board.classList.remove('focus')});
 buildPad();
 sizeBoard()}
function applyKbdMode(){if(!kbd||!G)return;
 if(padMode())kbd.setAttribute('inputmode','none');
 else if(G.type==='numbers'){kbd.setAttribute('inputmode','numeric');kbd.setAttribute('pattern','[0-9]*')}else{kbd.setAttribute('inputmode','text');kbd.removeAttribute('pattern')}}
var lastW=0;
function sizeBoard(){if(!G)return;var box=$('#mf').clientWidth||360;lastW=box;var avail=box>860?Math.min(Math.floor(box*0.5),600):box;var edges=G.def.labels==='edges';
 var extra=edges?30:0,gap=4*(G.cols-1)+(edges?4:0);var cs=Math.floor((avail-extra-gap)/G.cols);var max=G.cols<=5?72:G.cols<=7?60:54;cs=Math.max(28,Math.min(max,cs));
 $('#mf').style.setProperty('--cs',cs+'px');placeKbd()}
// le clavier du système et la barre d'adresse déclenchent « resize » sans changer la largeur : on ne redimensionne la grille que si elle change
window.addEventListener('resize',function(){if(G&&$('#mf').clientWidth!==lastW)sizeBoard()});
function placeKbd(){if(!G||!G.active||!kbd||kbd.parentNode!==board)return;var c=G.active.el;kbd.style.left=c.offsetLeft+'px';kbd.style.top=c.offsetTop+'px'}
/* ---------- rendu des définitions ---------- */
function renderClues(){
 var lh=$('#mfClH'),lv=$('#mfClV');lh.innerHTML='';lv.innerHTML='';
 G.clues.forEach(function(k){var li=el('li');var b=el('button','cl');b.type='button';b.dataset.i=k.i;
  b.innerHTML='<span class="id"></span><span class="tx"></span><span class="len"></span><span class="ck" aria-hidden="true">✓</span>';
  $('.id',b).textContent=G.def.labels==='edges'?k.label+' :':k.label+'.';
  $('.tx',b).textContent=k.text;
  $('.len',b).textContent=G.type==='letters'?'('+k.len+')':'';
  b.setAttribute('aria-label',(k.dir==='H'?T('Horizontalement ','Across '):T('Verticalement ','Down '))+k.label+T(' : ',': ')+k.text+(G.type==='letters'?', '+k.len+T(' lettres',' letters'):''));
  li.appendChild(b);(k.dir==='H'?lh:lv).appendChild(li);k.li=b});
 $('#mfClues').onclick=function(e){var b=e.target.closest('.cl');if(!b||!G)return;selectClue(G.clues[+b.dataset.i],true)}}
/* ---------- sélection & navigation ---------- */
function activeClue(){if(!G.active)return null;var i=G.active[G.dir];return i>=0?G.clues[i]:null}
function setActive(cell,dir){if(cell.blk)return;if(dir&&cell[dir]>=0)G.dir=dir;else if(cell[G.dir]<0)G.dir=G.dir==='H'?'V':'H';G.active=cell;G.userSel=true;paintSel();placeKbd();ensureVisible()}
function selectClue(k,focus){var target=k.cells.filter(function(c){return c.val!==c.sol})[0]||k.cells[0];G.dir=k.dir;setActive(target,k.dir);if(focus)focusKbd()}
// Le champ de saisie garde le focus : on ne le refocalise que s'il l'a perdu (pas de clignotement du clavier).
function focusKbd(){if(!G||G.done)return;ensureAudio();if(!kbd||padMode()||document.activeElement===kbd)return;try{kbd.focus({preventScroll:true})}catch(e){kbd.focus()}}
var wasFocused=false;
function onBoardClick(e){var d=e.target.closest('.mf-cell');if(!d||d.classList.contains('blk')||G.done)return;var cell=G.cells[+d.dataset.r][+d.dataset.c];
 // re-toucher la case active change le sens (clavier du jeu : toujours ; clavier du système : si le champ avait le focus)
 if(G.active===cell&&(padMode()?G.userSel:wasFocused)&&cell.H>=0&&cell.V>=0)G.dir=G.dir==='H'?'V':'H';
 setActive(cell,G.active===cell?G.dir:(cell[G.dir]>=0?G.dir:null));focusKbd()}
function step(cell,dir,delta){var r=cell.r,c=cell.c;do{if(dir==='H')c+=delta;else r+=delta;if(r<0||c<0||r>=G.rows||c>=G.cols)return null}while(G.cells[r][c].blk);return G.cells[r][c]}
function nextInWord(cell,delta){var k=activeClue();if(!k)return null;var i=k.cells.indexOf(cell)+delta;return i>=0&&i<k.cells.length?k.cells[i]:null}
function moveClue(delta){var k=activeClue();var list=G.clues;var i=k?k.i:0;var j=(i+delta+list.length)%list.length;selectClue(list[j],false)}
function toggleDir(){var a=G.active;if(a&&a.H>=0&&a.V>=0){G.dir=G.dir==='H'?'V':'H';paintSel();ensureVisible()}}
function firstGap(k){for(var i=0;i<k.cells.length;i++){var c=k.cells[i];if(!c.hint&&c.val==='')return c}return null}
// fin de mot : on passe à la définition suivante qui a encore une case vide
function goNextClue(){var k=activeClue(),n=G.clues.length,i=k?k.i:-1;
 for(var j=1;j<=n;j++){var q=G.clues[(i+j+n)%n],g=firstGap(q);if(g){G.dir=q.dir;setActive(g,q.dir);return true}}return false}
/* ---------- saisie ---------- */
function allowed(ch){return G.type==='numbers'?/^[0-9]$/.test(ch):/^[A-Z]$/.test(ch)}
// Sur téléphone, le champ contient toujours un caractère invisible : ainsi « effacer » produit un événement même quand il est vide (Android, iOS).
var SENT='\u200b';
function resetKbd(){if(kbd)kbd.value=TOUCH?SENT:''}
function onInput(){var v=kbd.value;resetKbd();if(!G||G.done)return;
 if(TOUCH){var t=v.split(SENT).join('');if(!t){if(v.indexOf(SENT)<0)doBackspace(false);return}v=t}
 if(!v)return;var s=strip(v);for(var i=0;i<s.length;i++)typeChar(s.charAt(i))}
function typeChar(ch){if(!allowed(ch)||!G.active)return;var cell=G.active;
 if(cell.hint){var nx=nextInWord(cell,1);while(nx&&nx.hint)nx=nextInWord(nx,1);if(nx)setActive(nx);else goNextClue();return}
 startTimer();G.started=true;cell.val=ch;cell.bad=false;
 afterChange(cell);
 if(G.done)return;
 var nx2=nextInWord(cell,1);
 // saute les cases révélées par un indice
 while(nx2&&nx2.hint)nx2=nextInWord(nx2,1);
 if(nx2){setActive(nx2);return}
 // fin du mot : d'abord une éventuelle case vide restante, sinon la définition suivante
 var k=activeClue(),gap=k?firstGap(k):null;
 if(gap)setActive(gap);else goNextClue()}
function doBackspace(del){var cell=G.active;if(!cell)return;
 if(cell.val&&!cell.hint){cell.val='';cell.bad=false;afterChange(cell)}
 else if(!del){var p=nextInWord(cell,-1);while(p&&p.hint)p=nextInWord(p,-1);if(p){if(!p.hint){p.val='';p.bad=false}setActive(p);afterChange(p)}}}
function onKey(e){if(G.done)return;var k=e.key;
 if(k==='Backspace'||k==='Delete'){e.preventDefault();doBackspace(k==='Delete');return}
 if(k==='ArrowRight'||k==='ArrowLeft'||k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();var dir=(k==='ArrowRight'||k==='ArrowLeft')?'H':'V',delta=(k==='ArrowRight'||k==='ArrowDown')?1:-1;
  var t=step(G.active,dir,delta);if(t){G.dir=dir;if(t[dir]<0)G.dir=dir==='H'?'V':'H';G.active=t;paintSel();placeKbd();ensureVisible()}else if(G.active[dir]>=0){G.dir=dir;paintSel()}return}
 if(k===' '||k==='Enter'){e.preventDefault();toggleDir();return}
 if(k==='Tab'){e.preventDefault();moveClue(e.shiftKey?-1:1);return}
 if(k==='Escape'){kbd.blur();return}}
/* ---------- affichage : mises à jour ciblées (pas de rendu complet de la grille à chaque frappe) ---------- */
function clueDone(k){return k.cells.every(function(c){return c.val===c.sol})}
function setClueDone(k){var d=clueDone(k);if(k._d!==d){k._d=d;k.li.classList.toggle('done',d)}}
function updateClueStates(){G.clues.forEach(setClueDone)}
function clueFor(cell){if(cell.H>=0)setClueDone(G.clues[cell.H]);if(cell.V>=0)setClueDone(G.clues[cell.V])}
function paintCell(cell){if(cell.blk)return;var e=cell.el;if(cell.ch.textContent!==cell.val)cell.ch.textContent=cell.val;
 var h=!!cell.hint&&!G.done,b=!!cell.bad&&!G.done;
 if(cell._h!==h){cell._h=h;e.classList.toggle('hint',h)}
 if(cell._b!==b){cell._b=b;e.classList.toggle('bad',b)}
 var al=T('Ligne ','Row ')+(cell.r+1)+T(', colonne ',', column ')+(cell.c+1)+(cell.val?T(' : ',': ')+cell.val:T(' : vide',': empty'));if(cell._al!==al){cell._al=al;e.setAttribute('aria-label',al)}}
var curEl=null;
function paintSel(){var ac=activeClue(),act=G.active,done=G.done,i;
 if(G.sel)for(i=0;i<G.sel.length;i++)G.sel[i].el.classList.remove('act','inw');
 G.sel=[];
 if(!done&&ac)ac.cells.forEach(function(c){if(c!==act){c.el.classList.add('inw');G.sel.push(c)}});
 if(!done&&act){act.el.classList.add('act');G.sel.push(act)}
 if(G.selA&&G.selA!==act)G.selA.el.setAttribute('aria-selected','false');
 if(act&&G.selA!==act){act.el.setAttribute('aria-selected','true');G.selA=act}
 var nk=(!done&&ac)?ac:null;if(G.curK!==nk){if(G.curK)G.curK.li.classList.remove('cur');if(nk)nk.li.classList.add('cur');G.curK=nk}
 var lw=nk?(nk.dir==='H'?'h'+nk.row:'v'+nk.col):null;
 if(G.lblKey!==lw){if(G.lblEl)G.lblEl.classList.remove('act');G.lblEl=lw?board.querySelector('.lbl[data-'+lw.charAt(0)+'="'+lw.slice(1)+'"]'):null;if(G.lblEl)G.lblEl.classList.add('act');G.lblKey=lw}
 if(ac){var a=G.def.labels==='edges'?ac.label:ac.label+(ac.dir==='H'?' →':' ↓'),b=ac.text+(G.type==='letters'?'  ('+ac.len+T(' lettres)',' letters)'):'');
  curEl=curEl||$('#mfCur');
  if(G._a!==a){G._a=a;$('.lab',curEl).textContent=a}if(G._b!==b){G._b=b;$('.tx',curEl).textContent=b}}}
// rendu complet : uniquement pour l'ouverture, Vérifier, Indice, Réinitialiser et la victoire
function refresh(){if(!G)return;
 for(var r=0;r<G.rows;r++)for(var c=0;c<G.cols;c++){var cell=G.cells[r][c];if(cell.blk)continue;cell._h=cell._b=cell._al=undefined;
  cell.el.classList.remove('act','inw');cell.el.setAttribute('aria-selected','false');paintCell(cell)}
 G.clues.forEach(function(k){k.li.classList.remove('cur')});
 board.querySelectorAll('.lbl.act').forEach(function(l){l.classList.remove('act')});
 G.sel=null;G.selA=null;G.curK=null;G.lblKey=undefined;G.lblEl=null;G._a=G._b=null;
 paintSel();$('#mfHints').textContent=G.hints}
function afterChange(cell){if(cell){paintCell(cell);clueFor(cell)}else{updateClueStates();refresh()}checkWin()}
/* ---------- défilement : la case active reste visible au-dessus du clavier / de la barre du bas ---------- */
function ensureVisible(){if(!TOUCH||!G||!G.active||!G.active.el)return;
 var r=G.active.el.getBoundingClientRect();
 var top=(vv?vv.offsetTop:0)+8,bottom=(vv?vv.offsetTop+vv.height:window.innerHeight)-8;
 if(dock&&!dock.hidden)bottom=Math.min(bottom,dock.getBoundingClientRect().top-8);
 var dy=0;if(r.bottom>bottom)dy=r.bottom-bottom;else if(r.top<top)dy=r.top-top;
 if(dy)window.scrollBy(0,dy)}
/* ---------- barre du bas (téléphone) : définition active + clavier du jeu ---------- */
var dock=null,padEl=null,natBtn=null,vv=window.visualViewport||null,dockKb=-1,dockPad=-1,dockRaf=0;
function initDock(){if(!TOUCH||dock)return;
 dock=el('div','mf-dock');dock.id='mfDock';dock.hidden=true;
 var cur=$('#mfCur');natBtn=el('button','nat','⌨');natBtn.type='button';cur.appendChild(natBtn);
 var inner=el('div','mf-dock-in');inner.appendChild(cur);
 padEl=el('div','mf-pad');padEl.setAttribute('role','group');padEl.setAttribute('aria-label',T('Clavier de saisie','On-screen keyboard'));inner.appendChild(padEl);
 dock.appendChild(inner);$('#mf').appendChild(dock);
 padEl.addEventListener('pointerdown',padDown);
 padEl.addEventListener('click',function(e){if(e.detail!==0)return;var b=e.target.closest('.k');if(b)press(b.dataset.k)}); // activation au clavier (Entrée/Espace sur une touche)
 natBtn.addEventListener('click',toggleNative);
 dock.addEventListener('mousedown',function(e){e.preventDefault()}); // jamais de perte de focus
 if(vv){vv.addEventListener('resize',dockSoon);vv.addEventListener('scroll',dockSoon)}
 window.addEventListener('resize',dockSoon);window.addEventListener('orientationchange',dockSoon);
 if(window.ResizeObserver)new ResizeObserver(dockSoon).observe(dock);
 updNative()}
function dockSoon(){if(!dockRaf)dockRaf=requestAnimationFrame(dockLayout)}
function dockLayout(){dockRaf=0;if(!dock||dock.hidden)return;
 // clavier du système ouvert : la barre se pose juste au-dessus (visualViewport)
 var kb=0;if(!padMode()&&vv)kb=Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop));
 if(kb!==dockKb){dockKb=kb;dock.style.transform=kb?'translate3d(0,'+(-kb)+'px,0)':''}
 var h=dock.offsetHeight+kb;if(h!==dockPad){dockPad=h;$('#mf').style.paddingBottom=(h+8)+'px'}
 if(G&&!G.done&&(kb||padMode()))ensureVisible()}
function dockShow(on){if(!dock)return;dock.hidden=!on;dockKb=-1;dockPad=-1;if(on)dockLayout();else{dock.style.transform='';$('#mf').style.paddingBottom=''}}
function updNative(){if(!dock)return;dock.classList.toggle('native',!padMode());natBtn.setAttribute('aria-pressed',save.native?'true':'false');
 var l=save.native?T('Revenir au clavier du jeu','Back to the game keyboard'):T('Utiliser le clavier du téléphone','Use the phone keyboard');natBtn.setAttribute('aria-label',l);natBtn.title=l}
function toggleNative(){save.native=!save.native;persist();updNative();
 if(kbd){applyKbdMode();if(padMode())kbd.blur();else focusKbd()}
 dockLayout();if(G)ensureVisible()}
// lettres : AZERTY en français, QWERTY en anglais
var PADROWS={numbers:[['1','2','3','4','5'],['6','7','8','9','0'],['DIR','HINT','BS']],
 letters:EN?[['Q','W','E','R','T','Y','U','I','O','P'],['A','S','D','F','G','H','J','K','L'],['DIR','HINT','Z','X','C','V','B','N','M','BS']]
  :[['A','Z','E','R','T','Y','U','I','O','P'],['Q','S','D','F','G','H','J','K','L','M'],['DIR','HINT','W','X','C','V','B','N','BS']]};
var PADLAB={DIR:['⇄',T('Changer de sens','Change direction')],HINT:['💡',T('Indice','Hint')],BS:['⌫',T('Effacer','Delete')]};
function buildPad(){if(!padEl||!G)return;padEl.innerHTML='';padEl.className='mf-pad '+(G.type==='numbers'?'num':'let');
 PADROWS[G.type==='numbers'?'numbers':'letters'].forEach(function(row){var d=el('div','r'+(row.length===9?' ind':''));
  row.forEach(function(k){var b=el('button','k'+(PADLAB[k]?' fn fn-'+k.toLowerCase():''));b.type='button';b.dataset.k=k;
   if(PADLAB[k]){b.textContent=PADLAB[k][0];b.setAttribute('aria-label',PADLAB[k][1])}else b.textContent=k;d.appendChild(b)});
  padEl.appendChild(d)})}
function padDown(e){var b=e.target.closest('.k');if(!b||!G||G.done)return;e.preventDefault();var k=b.dataset.k,t=0,iv=0;
 b.classList.add('on');press(k);
 function end(){b.classList.remove('on');clearTimeout(t);clearInterval(iv);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);b.removeEventListener('pointerleave',end)}
 b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('pointerleave',end);
 if(k==='BS')t=setTimeout(function(){iv=setInterval(function(){if(!G||G.done)end();else press('BS')},90)},450)}
function press(k){if(!G||G.done)return;ensureAudio();
 if(k==='BS')doBackspace(false);else if(k==='DIR')toggleDir();else if(k==='HINT')hint();else typeChar(k)}
// clavier physique (iPad + clavier, etc.) quand le clavier du jeu est actif : pas de champ focalisé
document.addEventListener('keydown',function(e){if(!G||!padMode()||G.done||$('#mfGame').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
 var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;var k=e.key;
 if(k==='Backspace'||k==='Delete'){e.preventDefault();doBackspace(k==='Delete')}
 else if(k&&k.length===1&&/[0-9A-Za-zÀ-ÿ]/.test(k)){e.preventDefault();var s=strip(k);for(var i=0;i<s.length;i++)typeChar(s.charAt(i))}
 else if(tag!=='BUTTON'&&tag!=='A'&&(k==='ArrowRight'||k==='ArrowLeft'||k==='ArrowDown'||k==='ArrowUp'||k===' '||k==='Enter'))onKey(e)});
/* ---------- boutons ---------- */
function setMsg(t,cls){var m=$('#mfMsg');m.textContent=t||'';m.className='mf-msg'+(cls?' '+cls:'')}
function verify(){if(G.done)return;var bad=0,empty=0;G.cells.forEach(function(row){row.forEach(function(c){if(c.blk)return;c.bad=false;if(!c.val)empty++;else if(c.val!==c.sol){c.bad=true;bad++}})});
 refresh();
 if(bad)setMsg(EN?bad+(bad>1?' squares are wrong (in red).':' square is wrong (in red).')+(empty?' '+empty+' still to fill in.':'')
  :bad+(bad>1?' cases sont incorrectes (en rouge).':' case est incorrecte (en rouge).')+(empty?' Il en reste '+empty+' à remplir.':''),'bad');
 else if(empty)setMsg(EN?'No mistakes so far! '+empty+(empty>1?' squares':' square')+' still to fill in.':'Aucune erreur pour l’instant ! Il reste '+empty+(empty>1?' cases':' case')+' à remplir.','good');
 else checkWin()}
function hint(){if(G.done)return;var ac=activeClue(),t=null;
 if(ac)t=ac.cells.filter(function(c){return c.val!==c.sol})[0]||null;
 if(!t){outer:for(var r=0;r<G.rows;r++)for(var c=0;c<G.cols;c++){var x=G.cells[r][c];if(!x.blk&&x.val!==x.sol){t=x;break outer}}}
 if(!t){setMsg(T('Tout est déjà juste : rien à révéler.','Everything is already right: nothing to reveal.'));return}
 startTimer();G.hints++;t.val=t.sol;t.hint=true;t.bad=false;G.active=t;setMsg(T('Indice utilisé : une case a été révélée.','Hint used: one square has been revealed.'));afterChange();placeKbd();ensureVisible();focusKbd()}
function reset(){hideWin();G.cells.forEach(function(row){row.forEach(function(c){c.val='';c.hint=false;c.bad=false;c.el.classList.remove('win','ok-instant');c.el.style.removeProperty('--d')})});
 G.hints=0;G.done=false;G.started=false;resetTimer();setMsg('');G.dir='H';var f=firstCell();G.active=f;G.userSel=false;if(f[G.dir]<0)G.dir='V';
 board.classList.remove('won');$('#mfCheck').disabled=false;$('#mfHint').disabled=false;
 updateClueStates();refresh();placeKbd();dockShow(true);ensureVisible()}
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
function win(){G.done=true;stopTimer();if(kbd)kbd.blur();dockShow(false);setMsg('');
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
 showWin(ms,stars,rec,prevBest,newly);refresh();var cb=$('#mfCur');$('.lab',cb).textContent='✓';$('.tx',cb).textContent=T('Grille réussie !','Grid solved!')}
var MF_URL='https://lab.laatigue.com/sciences/mots-fleches/';
function shareText(ms,stars,hints){
 var s='';for(var i=0;i<stars;i++)s+='⭐';
 if(EN)return '🤝 I challenge you! I solved “'+gTitle(G.def)+'” (level '+G.def.level+') in Number Crosswords on Le Labo: '+s+' in '+fmtTime(ms)+' ('+hints+(hints===1?' hint':' hints')+'). Can you do better?';
 return '🤝 Je te défie ! J’ai réussi la grille « '+G.def.title+' » (niveau '+G.def.level+') des Nombres fléchés du Labo : '+s+' en '+fmtTime(ms)+' ('+hints+(hints>1?' indices':' indice')+'). Tu fais mieux ?'}
function shareChallengeText(){
 if(G&&G.def&&G.done)return shareText(elapsed(),starsFor(G.hints),G.hints);
 var tot=0,all=0;MAN.levels.forEach(function(l){tot+=lvStars(l.n);all+=lvMax(l.n)});
 if(G&&G.def)return EN?'🤝 I challenge you in “'+gTitle(G.def)+'” (level '+G.def.level+'), a Number Crosswords grid on Le Labo! Can you solve it?':'🤝 Je te défie dans la grille « '+G.def.title+' » (niveau '+G.def.level+') des Nombres fléchés du Labo ! Sauras-tu la résoudre ?';
 return tot?(EN?'🤝 I challenge you in Number Crosswords on Le Labo! I have '+tot+'/'+all+' ★. Can you do better?':'🤝 Je te défie dans les Nombres fléchés du Labo ! J’ai '+tot+'/'+all+' ★. Tu fais mieux ?')
  :(EN?'🤝 I challenge you in Number Crosswords on Le Labo! Can you solve the grids?':'🤝 Je te défie dans les Nombres fléchés du Labo ! Sauras-tu résoudre les grilles ?')}
function shareNow(){if(window.ShareChallenge)ShareChallenge.share({text:shareChallengeText(),url:MF_URL,lang:EN?'en':'fr'})}
function showWin(ms,stars,rec,prevBest,newly){var w=$('#mfWin');w.hidden=false;w.classList.toggle('rm',RM);
 var st='';for(var i=0;i<3;i++)st+='<span class="'+(i<stars?'on':'off')+'">⭐</span>';
 var nx=nextId(G.def.id);
 var un=newly.map(function(l){return'<p class="unlock">🔓 '+T('Niveau '+l.n+' débloqué : '+l.name+' !','Level '+l.n+' unlocked: '+lvName(l)+'!')+'</p>'}).join('');
 w.innerHTML='<h2>'+T('Bravo, grille réussie !','Well done, grid solved!')+'</h2><div class="stars" aria-label="'+(EN?stars+' star'+(stars>1?'s':'')+' out of 3':stars+' étoile'+(stars>1?'s':'')+' sur 3')+'">'+st+'</div>'+un+
  '<dl><div><dt>'+T('Temps','Time')+'</dt><dd>'+fmtTime(ms)+(rec?'<span class="rec">'+T('RECORD','BEST')+'</span>':'')+'</dd></div><div><dt>'+T('Indices','Hints')+'</dt><dd>'+G.hints+'</dd></div>'+(!rec&&prevBest!==undefined?'<div><dt>'+T('Meilleur','Best')+'</dt><dd>'+fmtTime(prevBest)+'</dd></div>':'')+'</dl>'+
  '<div class="row"><button type="button" class="btn-mf line" id="mfShare">'+T('🤝 Défier un ami','🤝 Challenge a friend')+'</button>'+(nx?'<a class="btn-mf green" id="mfNext2" href="#'+nx+'">'+T('Grille suivante →','Next grid →')+'</a>':'<a class="btn-mf green" href="#niveaux">'+T('Choisir un niveau →','Choose a level →')+'</a>')+'</div>';
 $('#mfShare').onclick=shareNow;
 var delay=RM?0:650;setTimeout(function(){w.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})},delay)}
(function(){var top=$('#mfShareTop');if(top)top.onclick=shareNow})();
function hideWin(){var w=$('#mfWin');w.hidden=true;w.innerHTML=''}
/* ---------- écrans ---------- */
function showView(v){$('#mfLevels').hidden=v!=='levels';$('#mfGame').hidden=v!=='game';dockShow(v==='game'&&!!G&&!G.done)}
function renderLevels(){
 var host=$('#mfLevelList');host.innerHTML='';var total=0,tmax=0;
 MAN.levels.forEach(function(l){var un=lvUnlocked(l.n),prev=l.n>1?lvStars(l.n-1):0;total+=lvStars(l.n);tmax+=lvMax(l.n);
  var sec=el('section','mf-lv'+(un?'':' locked'));sec.dataset.level=l.n;
  sec.innerHTML='<header><div class="num">'+(un?l.n:'🔒')+'</div><div><b>'+l.icon+T(' Niveau ',' Level ')+l.n+' · '+lvName(l)+'</b><small>'+lvTopics(l)+'</small></div><span class="tot">★ '+lvStars(l.n)+'/'+lvMax(l.n)+'</span></header>'+(un?'':'<p class="lockmsg">'+T('Débloqué avec '+l.need+' ★ au niveau '+(l.n-1)+' (tu en as '+prev+').','Unlocked with '+l.need+' ★ in level '+(l.n-1)+' (you have '+prev+').')+'</p>');
  var ul=el('ul','mf-tiles');
  lvGrids(l).forEach(function(id){var g=gridMeta(id),s=save.stars[id]||0,b=save.best[id];var li=el('li');var a=el('a','mf-tile'+(un?'':' off'));a.href='#'+id;a.dataset.grid=id;if(!un)a.setAttribute('aria-disabled','true'),a.tabIndex=-1;
   a.innerHTML='<span class="ic" aria-hidden="true">'+(g.type==='numbers'?'🔢':'🔤')+'</span><span><b>'+gTitle(g)+'</b><small>'+g.rows+'×'+g.cols+' · '+g.clues+T(' définitions',' clues')+(b?' · '+fmtTime(b):'')+'</small></span><span class="st" aria-label="'+T(s+' étoile(s) sur 3',s+' star'+(s===1?'':'s')+' out of 3')+'">'+starStr(s)+'</span>';li.appendChild(a);ul.appendChild(li)});
  sec.appendChild(ul);host.appendChild(sec)});
 $('#mfTotal').textContent='★ '+total+'/'+tmax}
function openLevels(){G=null;clearInterval(timer.iv);timer.run=false;showView('levels');renderLevels();document.title=T('Nombres fléchés','Number Crosswords')+' · Le Labo'}
function openGrid(id){var m=gridMeta(id);if(!m||!lvUnlocked(m.level)){location.hash='#niveaux';return}
 loadGrid(id).then(function(def){
  G=buildState(def);hideWin();resetTimer();setMsg('');$('#mfCheck').disabled=false;$('#mfHint').disabled=false;
  var lv=MAN.levels[def.level-1];
  $('#mfTitle').textContent=gTitle(def);$('#mfLvl').textContent=T('Niveau ','Level ')+lv.n+' · '+lvName(lv);
  var nx=nextId(id);var nb=$('#mfNext');nb.textContent=nx?T('Grille suivante →','Next grid →'):T('Niveaux →','Levels →');nb.setAttribute('href','#'+(nx||'niveaux'));
  $('#mfHowTo').innerHTML=EN?(def.type==='numbers'?'<strong>How to play:</strong> Type one digit (0 to 9) per square. The across and down answers cross each other.':'<strong>How to play:</strong> Type one letter per square. The across and down words cross each other.')
  :def.type==='numbers'?'<strong>Comment jouer :</strong> Tapez un chiffre (0 à 9) par case. Les réponses horizontales et verticales se croisent.':'<strong>Comment jouer :</strong> Tapez une lettre par case (sans accent). Les mots horizontaux et verticaux se croisent.';
  showView('game');renderBoard();renderClues();
  var f=firstCell();G.dir=f.H>=0?'H':'V';G.active=f;updateClueStates();refresh();sizeBoard();
  document.title=gTitle(def)+' · Le Labo';window.scrollTo(0,0)
 }).catch(function(){showView('levels');renderLevels();$('#mfErr').hidden=false})}
function route(){if(!MAN)return;var h=decodeURIComponent(location.hash.replace(/^#/,''));$('#mfErr').hidden=true;
 // lien partagé dans l’autre langue : m01 ⇄ m01-en (même place dans le même niveau)
 var alt=EN?(/^m\d+$/.test(h)?h+'-en':null):(/-en$/.test(h)?h.slice(0,-3):null);
 if(alt&&!gridMeta(h)&&gridMeta(alt)){history.replaceState(null,'','#'+alt);h=alt}
 if(h&&h!=='niveaux'&&gridMeta(h))openGrid(h);else{if(h&&h!=='niveaux')history.replaceState(null,'',location.pathname);openLevels()}}
window.addEventListener('hashchange',route);
/* ---------- init ---------- */
function updSound(){var b=$('#mfSnd');b.textContent=save.sound?'🔊':'🔇';b.setAttribute('aria-pressed',save.sound?'true':'false');b.setAttribute('aria-label',save.sound?T('Son activé : couper le son','Sound on: mute'):T('Son coupé : activer le son','Sound off: turn on'));b.title=b.getAttribute('aria-label')}
function init(){
 initDock();
 $('#mfSnd').addEventListener('click',function(){save.sound=!save.sound;persist();updSound();if(save.sound){ensureAudio();playTone()}});updSound();
 $('#mfCheck').onclick=function(){verify()};
 // le clavier ne se ferme pas en touchant un bouton
 if(TOUCH)$('#mfGame').addEventListener('mousedown',function(e){if(kbd&&document.activeElement===kbd&&e.target.closest('button,.cl'))e.preventDefault()});
 $('#mfHint').onclick=hint;$('#mfReset').onclick=reset;
 $('#mfCur .prev').onclick=function(){if(G){moveClue(-1);focusKbd()}};$('#mfCur .next').onclick=function(){if(G){moveClue(1);focusKbd()}};
 $('#mfResetAll').onclick=function(){if(confirm(T('Effacer toutes les étoiles et tous les records de ce jeu ?','Clear all the stars and best times for this game?'))){save.stars={};save.best={};persist();renderLevels()}};
 fetchJSON('index.json').then(function(m){MAN=m;$('#mfLoading').hidden=true;route()}).catch(function(){$('#mfLoading').hidden=true;$('#mfErr').hidden=false;showView('levels')})}
// pour les tests automatiques
window.__mf={get G(){return G},get save(){return save},shareText:function(){return G&&G.done?shareText(elapsed(),starsFor(G.hints),G.hints):null},lvUnlocked:function(n){return lvUnlocked(n)},get TOUCH(){return TOUCH},get padMode(){return padMode()},get kbd(){return kbd}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
