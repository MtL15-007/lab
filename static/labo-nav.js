/* Menu hamburger du Labo : bouton accessible, se ferme au clic sur un lien, à Échap, au clic extérieur */
(function(){
 var d=document,t=d.querySelector('.lb-top');if(!t)return;
 var b=t.querySelector('.lb-burger'),n=t.querySelector('.lb-nav');if(!b||!n)return;
 d.documentElement.classList.add('lb-js');
 function set(o){t.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false');}
 b.addEventListener('click',function(){set(!t.classList.contains('open'));});
 n.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a'))set(false);});
 d.addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Esc')&&t.classList.contains('open')){set(false);b.focus();}});
 d.addEventListener('click',function(e){if(t.classList.contains('open')&&!t.contains(e.target))set(false);});
 if(window.matchMedia){var m=window.matchMedia('(min-width:1181px)');var f=function(){if(m.matches)set(false);};if(m.addEventListener)m.addEventListener('change',f);else if(m.addListener)m.addListener(f);}
})();
