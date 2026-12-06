/* Quiz « Vocabulaire du montage vidéo » : 7 questions, correction immédiate, score final. */
(function(){
 var root=document.getElementById('quizMontage');if(!root)return;
 var Q=[
  ['Passer directement d’un plan à un autre, sans effet entre les deux, s’appelle…',['un fondu enchaîné','une coupe franche (« cut »)','un ralenti'],1,'Le « cut » est la transition la plus simple et la plus utilisée : on coupe, et le plan suivant commence.'],
  ['À quoi sert un fondu enchaîné ?',['À passer progressivement d’une image à la suivante','À agrandir l’image','À supprimer le son'],0,'Pendant un fondu enchaîné, la première image disparaît doucement pendant que la seconde apparaît.'],
  ['Le « B-roll », ce sont…',['des images d’illustration qui recouvrent ce qu’on raconte','des vidéos filmées en noir et blanc','la bande-son de fin'],0,'Le B-roll, ce sont les plans de « couverture » : ils illustrent la voix ou l’action principale et rendent le montage plus vivant.'],
  ['Que veut dire « 30 fps » ?',['30 minutes de vidéo','30 images par seconde','30 pistes audio'],1,'« fps » = frames per second, soit images par seconde. Plus il y en a, plus le mouvement est fluide.'],
  ['Pour obtenir un beau ralenti, il vaut mieux filmer…',['avec plus d’images par seconde (60 fps ou plus)','avec moins d’images par seconde','en zoomant au maximum'],0,'Avec davantage d’images par seconde, on peut ralentir la lecture sans que la vidéo devienne saccadée.'],
  ['Le format 16:9 est…',['le format vertical des vidéos de téléphone','le format horizontal classique (télévision, vidéos YouTube)','un format réservé aux photos'],1,'16:9 est le format horizontal standard. Le format vertical, lui, s’écrit 9:16.'],
  ['À quoi servent les images clés (« keyframes ») ?',['À donner une valeur (position, taille, volume…) à un instant précis, le logiciel animant ce qui est entre deux','À copier une vidéo sur une clé USB','À protéger le projet par un mot de passe'],0,'On place une image clé au début et une à la fin : le logiciel calcule tout le mouvement entre les deux.']
 ];
 var i=0,score=0,locked=false;
 function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
 function show(){
  locked=false;var q=Q[i];
  root.innerHTML='<p class="qz-prog">Question '+(i+1)+' sur '+Q.length+' · score '+score+'</p><p class="qz-q" id="qzQ">'+esc(q[0])+'</p><ul class="qz-opts" role="group" aria-labelledby="qzQ">'+q[1].map(function(o,k){return '<li><button type="button" data-k="'+k+'">'+esc(o)+'</button></li>'}).join('')+'</ul><p class="qz-fb" id="qzFb" role="status" aria-live="polite"></p><button type="button" class="prim" id="qzNext" hidden></button>';
  [].forEach.call(root.querySelectorAll('.qz-opts button'),function(b){b.onclick=function(){answer(+b.dataset.k)}});
  document.getElementById('qzNext').onclick=function(){i++;if(i<Q.length)show();else end()};
 }
 function answer(k){
  if(locked)return;locked=true;var q=Q[i],bs=root.querySelectorAll('.qz-opts button'),fb=document.getElementById('qzFb');
  [].forEach.call(bs,function(b,j){b.disabled=true;if(j===q[2])b.className='ok';else if(j===k)b.className='ko'});
  if(k===q[2]){score++;fb.textContent='✓ Bravo ! '+q[3]}else fb.textContent='✗ Pas tout à fait. '+q[3];
  var n=document.getElementById('qzNext');n.hidden=false;n.textContent=i<Q.length-1?'Question suivante →':'Voir mon score';n.focus();
 }
 function end(){
  var m=score===Q.length?'Parfait, tu parles déjà comme un monteur !':score>=5?'Très bien : tu connais l’essentiel du vocabulaire.':score>=3?'Pas mal ! Relis les explications et rejoue pour progresser.':'C’est un début : rejoue et retiens un mot nouveau à chaque question.';
  root.innerHTML='<p class="qz-score" role="status">Score : '+score+' / '+Q.length+'</p><p>'+m+'</p><button type="button" class="prim" id="qzAgain">↺ Rejouer</button>';
  document.getElementById('qzAgain').onclick=function(){i=0;score=0;show()};
  document.getElementById('qzAgain').focus();
 }
 show();
})();
