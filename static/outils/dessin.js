/* Carnet de dessin : canvas, pinceaux, couleurs, gomme, annuler/rétablir, effacer, enregistrer en PNG.
   Stylet (Wacom, etc.) : épaisseur selon la pression, gomme au dos du stylet, plein écran.
   Le dessin se garde tout seul dans ce navigateur (localStorage). Rien n'est envoyé. */
(function(){
 var root=document.getElementById('dessin');if(!root)return;
 var L=window.LABO?window.LABO.L:function(f){return f};
 var W=1920,H=1200,KEY='labo-dessin-v1',COLORS=[['#141414',L('Noir','Black')],['#ffffff',L('Blanc','White')],['#e03131',L('Rouge','Red')],['#f08c00',L('Orange','Orange')],['#f2c200',L('Jaune','Yellow')],['#2f9e44',L('Vert','Green')],['#1c7ed6',L('Bleu','Blue')],['#7048e8',L('Violet','Purple')],['#e64980',L('Rose','Pink')],['#8d5a2b',L('Marron','Brown')]],SIZES=[[L('Fin','Thin'),5],[L('Moyen','Medium'),13],[L('Gros','Thick'),29],[L('Très gros','Extra thick'),58]];
 var color='#141414',size=13,eraser=false,usePressure=true,strokes=[],redo=[],cur=null;
 root.innerHTML='<div class="dz-bar" role="toolbar" aria-label="'+L('Outils de dessin','Drawing tools')+'">'+
  '<div class="dz-grp" id="dzSizes" role="group" aria-label="'+L('Taille du pinceau','Brush size')+'"><span class="lab">'+L('Pinceau','Brush')+'</span></div>'+
  '<div class="dz-grp" id="dzCols" role="group" aria-label="'+L('Couleurs','Colours')+'"><span class="lab">'+L('Couleur','Colour')+'</span></div>'+
  '<div class="dz-grp"><button type="button" id="dzEr" aria-pressed="false">'+L('🧽 Gomme','🧽 Eraser')+'</button><button type="button" id="dzPr" aria-pressed="true" title="'+L('Avec un stylet, le trait s’épaissit quand tu appuies plus fort','With a stylus, the line gets thicker when you press harder')+'">'+L('✒ Pression','✒ Pressure')+'</button></div></div>'+
  '<div class="dz-wrap"><canvas id="dzCanvas" width="'+W+'" height="'+H+'" role="img" aria-label="'+L('Zone de dessin : dessine avec le stylet, le doigt ou la souris','Drawing area: draw with a stylus, your finger or the mouse')+'"></canvas></div>'+
  '<div class="dz-acts"><button type="button" id="dzUndo" disabled>'+L('↶ Annuler','↶ Undo')+'</button><button type="button" id="dzRedo" disabled>'+L('↷ Rétablir','↷ Redo')+'</button><button type="button" id="dzClear">'+L('🗑 Tout effacer','🗑 Clear all')+'</button><button type="button" id="dzFull" hidden>'+L('⛶ Plein écran','⛶ Full screen')+'</button><button type="button" class="prim" id="dzSave">'+L('⬇ Enregistrer en PNG','⬇ Save as PNG')+'</button></div>'+
  '<p class="dz-note" id="dzMsg" role="status" aria-live="polite">'+L('Ton dessin reste sur cet appareil : rien n’est envoyé. Il se garde tout seul dans ce navigateur. Raccourcis : Ctrl/Cmd+Z annuler, Ctrl/Cmd+Maj+Z rétablir.','Your drawing stays on this device: nothing is sent. It saves itself in this browser. Shortcuts: Ctrl/Cmd+Z to undo, Ctrl/Cmd+Shift+Z to redo.')+'</p>';
 var cv=document.getElementById('dzCanvas'),cx=cv.getContext('2d'),msg=document.getElementById('dzMsg');
 var bk=document.createElement('canvas');bk.width=W;bk.height=H;var bx=bk.getContext('2d');
 var sizesEl=document.getElementById('dzSizes'),colsEl=document.getElementById('dzCols'),erBtn=document.getElementById('dzEr'),prBtn=document.getElementById('dzPr'),undoB=document.getElementById('dzUndo'),redoB=document.getElementById('dzRedo'),fullB=document.getElementById('dzFull');
 SIZES.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.className='dz-size';b.setAttribute('aria-pressed',s[1]===size?'true':'false');b.setAttribute('aria-label',s[0]);b.title=s[0];var d=Math.min(26,s[1]/2.2+4);b.innerHTML='<i style="width:'+d+'px;height:'+d+'px"></i>';b.onclick=function(){size=s[1];sync()};b.dataset.s=s[1];sizesEl.appendChild(b)});
 COLORS.forEach(function(c){var b=document.createElement('button');b.type='button';b.className='dz-sw';b.style.background=c[0];b.setAttribute('aria-label',c[1]);b.title=c[1];b.dataset.c=c[0];b.onclick=function(){color=c[0];eraser=false;sync()};colsEl.appendChild(b)});
 var pick=document.createElement('input');pick.type='color';pick.className='dz-color';pick.value='#141414';pick.setAttribute('aria-label',L('Choisir une autre couleur','Pick another colour'));pick.title=L('Autre couleur','Other colour');pick.oninput=function(){color=pick.value;eraser=false;sync()};colsEl.appendChild(pick);
 erBtn.onclick=function(){eraser=!eraser;sync()};
 prBtn.onclick=function(){usePressure=!usePressure;sync();msg.textContent=usePressure?L('Pression du stylet activée.','Pen pressure on.'):L('Pression du stylet désactivée : trait d’épaisseur fixe.','Pen pressure off: the line keeps the same thickness.')};
 function setCursor(){
  if(!eraser){cv.style.cursor='crosshair';return;}
  var r=cv.getBoundingClientRect(),css=Math.max(8,size*(r.width||W)/W),d=Math.ceil(css)+4,rad=css/2,hot=d/2;
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+d+'" height="'+d+'"><circle cx="'+hot+'" cy="'+hot+'" r="'+Math.max(3,rad-1)+'" fill="none" stroke="%23141414" stroke-width="1.5"/><circle cx="'+hot+'" cy="'+hot+'" r="1.2" fill="%23141414"/></svg>';
  cv.style.cursor='url("data:image/svg+xml,'+svg+'") '+Math.round(hot)+' '+Math.round(hot)+', cell';
 }
 function sync(){
  [].forEach.call(sizesEl.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.s===size))});
  [].forEach.call(colsEl.querySelectorAll('.dz-sw'),function(b){b.setAttribute('aria-pressed',String(!eraser&&b.dataset.c===color))});
  erBtn.setAttribute('aria-pressed',String(eraser));prBtn.setAttribute('aria-pressed',String(usePressure));
  undoB.disabled=!strokes.length;redoB.disabled=!redo.length;
  setCursor();
 }
 /* épaisseur selon la pression : 10 % du pinceau au plus léger, 100 % en appuyant fort */
 function pw(s,p){return s.pr?s.w*(0.1+0.9*Math.pow(p,0.85)):s.w}
 function styleStroke(s,g){
  g.globalCompositeOperation=s.e?'destination-out':'source-over';
  g.strokeStyle=g.fillStyle=s.e?'#000':s.c;
  g.lineWidth=s.w;g.lineCap=g.lineJoin='round';
 }
 function paintStroke(s,g){
  styleStroke(s,g);
  var p=s.p,n=p.length,i;
  if(n===1){g.beginPath();g.arc(p[0][0],p[0][1],pw(s,p[0][2])/2,0,6.2832);g.fill();}
  else if(!s.pr){
   g.beginPath();g.moveTo(p[0][0],p[0][1]);
   for(i=1;i<n-1;i++){g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2)}
   g.lineTo(p[n-1][0],p[n-1][1]);g.stroke();
  }else{
   /* trait à épaisseur variable : un petit segment courbe par point, chacun avec sa largeur */
   var ax=p[0][0],ay=p[0][1];
   for(i=1;i<n-1;i++){
    var mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;
    g.lineWidth=pw(s,p[i][2]);g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(p[i][0],p[i][1],mx,my);g.stroke();
    ax=mx;ay=my;
   }
   g.lineWidth=pw(s,p[n-1][2]);g.beginPath();g.moveTo(ax,ay);g.lineTo(p[n-1][0],p[n-1][1]);g.stroke();
  }
  g.globalCompositeOperation='source-over';
 }
 /* bk garde les traits terminés ; l'écran = bk + trait en cours + fond blanc */
 function rebuild(){
  bx.globalCompositeOperation='source-over';bx.clearRect(0,0,W,H);
  for(var i=0;i<strokes.length;i++){if(strokes[i].clear)bx.clearRect(0,0,W,H);else paintStroke(strokes[i],bx)}
 }
 function show(){
  cx.globalCompositeOperation='source-over';
  cx.clearRect(0,0,W,H);cx.drawImage(bk,0,0);
  if(cur)paintStroke(cur,cx);
  cx.globalCompositeOperation='destination-over';
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
  cx.globalCompositeOperation='source-over';
 }
 var raf=0;function later(){if(!raf)raf=requestAnimationFrame(function(){raf=0;show()})}
 function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 /* stylet : pointerType « pen » ; certaines tablettes se présentent comme une souris mais donnent une vraie pression */
 function hasPressure(e){return e.pointerType==='pen'||(e.pointerType==='mouse'&&e.pressure>0&&e.pressure!==0.5)}
 function rawP(e){var v=e.pressure;if(!(v>0))v=0.5;return v>1?1:v}
 function addPt(ev){
  var q=pos(ev);
  if(cur.pr){var raw=rawP(ev),last=cur.p.length?cur.p[cur.p.length-1][2]:raw;q.push(last+(raw-last)*0.35)}else q.push(1);
  cur.p.push(q);
 }
 var ptr={passive:false};
 cv.addEventListener('pointerdown',function(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(cur)return;
  e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  /* bouton 5 = bout gomme du stylet Wacom */
  var penEraser=e.pointerType==='pen'&&(e.button===5||(e.buttons&32)===32);
  cur={c:color,w:size,e:eraser||penEraser,pr:usePressure&&hasPressure(e),p:[],id:e.pointerId};addPt(e);show();
 },ptr);
 cv.addEventListener('pointermove',function(e){
  if(!cur||e.pointerId!==cur.id)return;e.preventDefault();
  var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!evs||!evs.length)evs=[e];
  evs.forEach(addPt);
  later();
 },ptr);
 function end(e){
  if(!cur||(e&&e.pointerId!==cur.id))return;if(e)e.preventDefault();
  if(cur.p.length>1500)cur.p=cur.p.filter(function(_,i){return i%2===0||i===cur.p.length-1});
  delete cur.id;strokes.push(cur);paintStroke(cur,bx);cur=null;redo=[];show();sync();store();
 }
 cv.addEventListener('pointerup',end,ptr);cv.addEventListener('pointercancel',end,ptr);
 cv.addEventListener('contextmenu',function(e){e.preventDefault()});
 function undo(){if(!strokes.length)return;redo.push(strokes.pop());rebuild();show();sync();store();msg.textContent=L('Action annulée.','Undone.')}
 function rdo(){if(!redo.length)return;strokes.push(redo.pop());rebuild();show();sync();store();msg.textContent=L('Action rétablie.','Redone.')}
 undoB.onclick=undo;redoB.onclick=rdo;
 document.getElementById('dzClear').onclick=function(){if(!strokes.length||(strokes[strokes.length-1].clear))return;strokes.push({clear:true});redo=[];rebuild();show();sync();store();msg.textContent=L('Page effacée. Tu peux annuler avec « Annuler ».','Page cleared. You can bring it back with “Undo”.')};
 document.getElementById('dzSave').onclick=function(){
  show();
  var done=function(blob){var a=document.createElement('a');a.download=L('dessin-du-labo.png','le-labo-drawing.png');a.href=URL.createObjectURL(blob);document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);msg.textContent=L('Image enregistrée : dessin-du-labo.png (regarde dans tes téléchargements).','Image saved: le-labo-drawing.png (look in your downloads).')};
  if(cv.toBlob)cv.toBlob(function(b){b?done(b):msg.textContent=L('Impossible d’enregistrer l’image.','Could not save the image.')},'image/png');
  else{var u=cv.toDataURL('image/png').split(',')[1],bin=atob(u),arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);done(new Blob([arr],{type:'image/png'}))}
 };
 /* plein écran : la tablette couvre alors tout l'écran, donc toute la surface du stylet sert au dessin */
 var reqFS=root.requestFullscreen||root.webkitRequestFullscreen;
 function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
 if(reqFS){
  fullB.hidden=false;
  fullB.onclick=function(){
   if(fsEl()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
   try{var r=reqFS.call(root);if(r&&r.catch)r.catch(function(){msg.textContent=L('Le plein écran n’est pas disponible ici.','Full screen isn’t available here.')})}catch(_){msg.textContent=L('Le plein écran n’est pas disponible ici.','Full screen isn’t available here.')}
  };
  var onFS=function(){fullB.textContent=fsEl()===root?L('⤡ Quitter le plein écran','⤡ Exit full screen'):L('⛶ Plein écran','⛶ Full screen');setCursor()};
  document.addEventListener('fullscreenchange',onFS);document.addEventListener('webkitfullscreenchange',onFS);
 }
 /* sauvegarde automatique dans ce navigateur */
 var saveT=0,saveWarned=false;
 function store(){clearTimeout(saveT);saveT=setTimeout(function(){
  var from=0;for(var i=strokes.length-1;i>=0;i--){if(strokes[i].clear){from=i+1;break}}
  var keep=strokes.slice(from).map(function(s){return{c:s.c,w:s.w,e:s.e?1:0,pr:s.pr?1:0,p:s.p.map(function(q){return[Math.round(q[0]*10)/10,Math.round(q[1]*10)/10,Math.round(q[2]*100)/100]})}});
  try{if(keep.length)localStorage.setItem(KEY,JSON.stringify({v:1,W:W,H:H,s:keep}));else localStorage.removeItem(KEY)}
  catch(_){if(!saveWarned){saveWarned=true;msg.textContent=L('Ce dessin est trop grand pour être gardé automatiquement : pense à l’enregistrer en PNG.','This drawing is too big to be kept automatically: remember to save it as a PNG.')}}
 },400)}
 function num(x){return typeof x==='number'&&isFinite(x)}
 function restore(){
  var d;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){return}
  if(!d||d.v!==1||d.W!==W||d.H!==H||!Array.isArray(d.s))return;
  var ok=d.s.filter(function(s){return s&&/^#[0-9a-f]{6}$/i.test(s.c)&&num(s.w)&&s.w>0&&s.w<200&&Array.isArray(s.p)&&s.p.length&&s.p.every(function(q){return Array.isArray(q)&&q.length===3&&num(q[0])&&num(q[1])&&num(q[2])})});
  strokes=ok.map(function(s){return{c:s.c,w:s.w,e:!!s.e,pr:!!s.pr,p:s.p}});
  if(strokes.length){rebuild();msg.textContent=L('Ton dernier dessin a été retrouvé. « Tout effacer » pour recommencer.','Your last drawing is back. Press “Clear all” to start again.')}
 }
 document.addEventListener('keydown',function(e){
  if(!(e.ctrlKey||e.metaKey)||(e.key!=='z'&&e.key!=='Z'))return;
  var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  e.preventDefault();e.shiftKey?rdo():undo();
 });
 window.addEventListener('resize',setCursor);
 window.__dz={strokes:function(){return strokes},canvas:cv};
 restore();show();sync();
})();
