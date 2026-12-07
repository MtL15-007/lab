/* Carnet de dessin : canvas, pinceaux, couleurs, gomme, annuler/rétablir, effacer, enregistrer en PNG. Tout reste dans le navigateur. */
(function(){
 var root=document.getElementById('dessin');if(!root)return;
 var W=1200,H=750,COLORS=[['#141414','Noir'],['#ffffff','Blanc'],['#e03131','Rouge'],['#f08c00','Orange'],['#f2c200','Jaune'],['#2f9e44','Vert'],['#1c7ed6','Bleu'],['#7048e8','Violet'],['#e64980','Rose'],['#8d5a2b','Marron']],SIZES=[['Fin',3],['Moyen',8],['Gros',18],['Très gros',36]];
 var color='#141414',size=8,eraser=false,strokes=[],redo=[],cur=null;
 root.innerHTML='<div class="dz-bar" role="toolbar" aria-label="Outils de dessin">'+
  '<div class="dz-grp" id="dzSizes" role="group" aria-label="Taille du pinceau"><span class="lab">Pinceau</span></div>'+
  '<div class="dz-grp" id="dzCols" role="group" aria-label="Couleurs"><span class="lab">Couleur</span></div>'+
  '<div class="dz-grp"><button type="button" id="dzEr" aria-pressed="false">🧽 Gomme</button></div></div>'+
  '<div class="dz-wrap"><canvas id="dzCanvas" width="'+W+'" height="'+H+'" role="img" aria-label="Zone de dessin : dessine avec le doigt ou la souris"></canvas></div>'+
  '<div class="dz-acts"><button type="button" id="dzUndo" disabled>↶ Annuler</button><button type="button" id="dzRedo" disabled>↷ Rétablir</button><button type="button" id="dzClear">🗑 Tout effacer</button><button type="button" class="prim" id="dzSave">⬇ Enregistrer en PNG</button></div>'+
  '<p class="dz-note" id="dzMsg" role="status" aria-live="polite">Ton dessin reste sur cet appareil : rien n’est envoyé. Raccourcis : Ctrl/Cmd+Z annuler, Ctrl/Cmd+Maj+Z rétablir.</p>';
 var cv=document.getElementById('dzCanvas'),cx=cv.getContext('2d'),msg=document.getElementById('dzMsg');
 var sizesEl=document.getElementById('dzSizes'),colsEl=document.getElementById('dzCols'),erBtn=document.getElementById('dzEr'),undoB=document.getElementById('dzUndo'),redoB=document.getElementById('dzRedo');
 SIZES.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.className='dz-size';b.setAttribute('aria-pressed',s[1]===size?'true':'false');b.setAttribute('aria-label',s[0]);b.title=s[0];b.innerHTML='<i style="width:'+Math.min(26,s[1]/1.4+4)+'px;height:'+Math.min(26,s[1]/1.4+4)+'px"></i>';b.onclick=function(){size=s[1];sync()};b.dataset.s=s[1];sizesEl.appendChild(b)});
 COLORS.forEach(function(c){var b=document.createElement('button');b.type='button';b.className='dz-sw';b.style.background=c[0];b.setAttribute('aria-label',c[1]);b.title=c[1];b.dataset.c=c[0];b.onclick=function(){color=c[0];eraser=false;sync()};colsEl.appendChild(b)});
 var pick=document.createElement('input');pick.type='color';pick.className='dz-color';pick.value='#141414';pick.setAttribute('aria-label','Choisir une autre couleur');pick.title='Autre couleur';pick.oninput=function(){color=pick.value;eraser=false;sync()};colsEl.appendChild(pick);
 erBtn.onclick=function(){eraser=!eraser;sync()};
 function setCursor(){
  if(!eraser){cv.style.cursor='crosshair';return;}
  var r=cv.getBoundingClientRect(),css=Math.max(8,size*(r.width||W)/W),d=Math.ceil(css)+4,rad=css/2,hot=d/2;
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+d+'" height="'+d+'"><circle cx="'+hot+'" cy="'+hot+'" r="'+Math.max(3,rad-1)+'" fill="none" stroke="%23141414" stroke-width="1.5"/><circle cx="'+hot+'" cy="'+hot+'" r="1.2" fill="%23141414"/></svg>';
  cv.style.cursor='url("data:image/svg+xml,'+svg+'") '+Math.round(hot)+' '+Math.round(hot)+', cell';
 }
 function sync(){
  [].forEach.call(sizesEl.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.s===size))});
  [].forEach.call(colsEl.querySelectorAll('.dz-sw'),function(b){b.setAttribute('aria-pressed',String(!eraser&&b.dataset.c===color))});
  erBtn.setAttribute('aria-pressed',String(eraser));
  undoB.disabled=!strokes.length;redoB.disabled=!redo.length;
  setCursor();
 }
 function styleStroke(s){
  cx.globalCompositeOperation=s.e?'destination-out':'source-over';
  cx.strokeStyle=cx.fillStyle=s.e?'#000':s.c;
  cx.lineWidth=s.w;cx.lineCap=cx.lineJoin='round';
 }
 function paintStroke(s){
  styleStroke(s);
  var p=s.p;
  if(p.length===1){cx.beginPath();cx.arc(p[0][0],p[0][1],s.w/2,0,6.2832);cx.fill();}
  else{
   cx.beginPath();cx.moveTo(p[0][0],p[0][1]);
   for(var i=1;i<p.length-1;i++){var mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;cx.quadraticCurveTo(p[i][0],p[i][1],mx,my)}
   cx.lineTo(p[p.length-1][0],p[p.length-1][1]);cx.stroke();
  }
  cx.globalCompositeOperation='source-over';
 }
 function redraw(){
  cx.globalCompositeOperation='source-over';
  cx.clearRect(0,0,W,H);
  for(var i=0;i<strokes.length;i++){if(strokes[i].clear)cx.clearRect(0,0,W,H);else paintStroke(strokes[i])}
  if(cur)paintStroke(cur);
  cx.globalCompositeOperation='destination-over';
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
  cx.globalCompositeOperation='source-over';
 }
 function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 var ptr={passive:false};
 cv.addEventListener('pointerdown',function(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  cur={c:color,w:size,e:eraser,p:[pos(e)]};redraw();
 },ptr);
 cv.addEventListener('pointermove',function(e){
  if(!cur)return;e.preventDefault();
  var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!evs.length)evs=[e];
  evs.forEach(function(ev){cur.p.push(pos(ev))});
  redraw();
 },ptr);
 function end(e){if(!cur)return;if(e)e.preventDefault();if(cur.p.length>1000)cur.p=cur.p.filter(function(_,i){return i%2===0||i===cur.p.length-1});strokes.push(cur);cur=null;redo=[];redraw();sync()}
 cv.addEventListener('pointerup',end,ptr);cv.addEventListener('pointercancel',end,ptr);
 cv.addEventListener('contextmenu',function(e){e.preventDefault()});
 function undo(){if(!strokes.length)return;redo.push(strokes.pop());redraw();sync();msg.textContent='Action annulée.'}
 function rdo(){if(!redo.length)return;strokes.push(redo.pop());redraw();sync();msg.textContent='Action rétablie.'}
 undoB.onclick=undo;redoB.onclick=rdo;
 document.getElementById('dzClear').onclick=function(){if(!strokes.length||(strokes[strokes.length-1].clear))return;strokes.push({clear:true});redo=[];redraw();sync();msg.textContent='Page effacée. Tu peux annuler avec « Annuler ».'};
 document.getElementById('dzSave').onclick=function(){
  redraw();
  var done=function(blob){var a=document.createElement('a');a.download='dessin-du-labo.png';a.href=URL.createObjectURL(blob);document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);msg.textContent='Image enregistrée : dessin-du-labo.png (regarde dans tes téléchargements).'};
  if(cv.toBlob)cv.toBlob(function(b){b?done(b):msg.textContent='Impossible d’enregistrer l’image.'},'image/png');
  else{var u=cv.toDataURL('image/png').split(',')[1],bin=atob(u),arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);done(new Blob([arr],{type:'image/png'}))}
 };
 document.addEventListener('keydown',function(e){
  if(!(e.ctrlKey||e.metaKey)||(e.key!=='z'&&e.key!=='Z'))return;
  var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  e.preventDefault();e.shiftKey?rdo():undo();
 });
 window.addEventListener('resize',setCursor);
 window.__dz={strokes:function(){return strokes},canvas:cv};
 redraw();sync();
})();
