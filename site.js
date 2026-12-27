'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const header=$('header'), menu=$('#drawer'), viewer=$('#view'), talk=$('#talk');
const arts=all('.art'), stage=$('#stage'), big=$('#big');
let active, previousHash='', zoomed=false, dx=0,dy=0, pointer, timer;
const pad=n=>String(n).padStart(2,'0');
const names={interiors:'Интерьеры',paintings:'Картины',jewelry:'Украшения'};
function currentList(){return arts.filter(el=>!el.closest('[hidden]'))}
function pin(){header.classList.toggle('solid',scrollY>40)}
pin();addEventListener('scroll',pin,{passive:true});
$('#menu').onclick=()=>menu.showModal();
$('#endMenu').onclick=()=>menu.close();
$('#endTalk').onclick=()=>talk.close();
for(const layer of [talk,menu])layer.onclick=e=>{
 if(e.target===layer){
  const r=layer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)layer.close()
 }
};
all('.contact').forEach(el=>el.onclick=()=>{
 const training=document.body.classList.contains('training');
 const name=viewer.open?active.dataset.title:'';
 $('#subject').textContent=name?'Обсудить работу «'+name+'»':training?'Узнать подробности о курсе мозаики':'Напишите Яне в удобном мессенджере';
 const link=$('#talk a');
 link.href='https://t.me/YanaRaDari';
 if(name||training)link.href+='?text='+encodeURIComponent(name?'Здравствуйте, Яна! Меня интересует работа «'+name+'».':'Здравствуйте, Яна! Расскажите, пожалуйста, о курсе мозаики.');
 talk.showModal()
});
function filter(key){
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===key));
 all('[data-category]').forEach(el=>el.hidden=key!=='all'&&el.dataset.category!==key);
 arts.forEach(el=>el.hidden=key!=='all'&&el.dataset.cat!==key)
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));
function replaceHash(value){
 try{history.replaceState(null,'',location.pathname+location.search+value)}catch{}
}
function place(){
 const x=Math.max(0,(Math.min(stage.clientWidth,stage.clientHeight*(big.naturalWidth/big.naturalHeight))*2.4-stage.clientWidth)/2);
 const y=Math.max(0,(Math.min(stage.clientHeight,stage.clientWidth*(big.naturalHeight/big.naturalWidth))*2.4-stage.clientHeight)/2);
 dx=Math.min(x,Math.max(-x,dx))||0;dy=Math.min(y,Math.max(-y,dy))||0;
 big.style.transform=zoomed?'translate('+dx+'px,'+dy+'px) scale(2.4)':'';
}
function zoom(on,e){
 zoomed=on;dx=dy=0;
 if(on&&e){
  const r=stage.getBoundingClientRect();
  dx=(r.left+r.width/2-e.clientX)*1.4;dy=(r.top+r.height/2-e.clientY)*1.4
 }
 stage.classList.toggle('enlarged',on);
 const b=$('#zoom');b.title=on?'Уменьшить':'Увеличить';b.setAttribute('aria-label',b.title);
 b.querySelector('path').setAttribute('d',on?'m15 15 6 6M7 10h6':'m15 15 6 6M7 10h6m-3-3v6');
 place()
}
addEventListener('resize',()=>{if(viewer.open)place();if(innerWidth>940&&menu.open)menu.close()});
function display(el){
 if(!el)return;
 if(el.closest('[hidden]'))filter('all');
 const list=currentList(), i=list.indexOf(el),data=el.dataset;
 active=el;
 if(!viewer.open){
  previousHash=location.hash==='#'+data.id?'':location.hash;
  viewer.showModal();$('#endView').focus({preventScroll:true});
 }
 $('#notice').textContent='';
 $('#piece').textContent=data.title;$('#desc').textContent=data.desc;
 $('#number').textContent=pad(i+1)+' / '+pad(list.length);
 $('#collection').hidden=!data.link;
 if(data.link){$('#collection').href=data.link;$('#collection').textContent=names[data.cat]}
 big.src=el.href;big.alt=data.title;zoom(false);
 replaceHash('#'+data.id);
}
function advance(by){
 const list=currentList();
 display(list[(list.indexOf(active)+by+list.length)%list.length])
}
arts.forEach(el=>el.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();display(el)
});
$('#endView').onclick=()=>viewer.close();
viewer.onclose=()=>{replaceHash(previousHash);big.removeAttribute('src');pointer=null};
$('#prev').onclick=()=>advance(-1);$('#next').onclick=()=>advance(1);
$('#zoom').onclick=()=>zoom(!zoomed);
$('#copy').onclick=async()=>{
 let msg='Ссылка скопирована';
 try{await navigator.clipboard.writeText(location.href)}
 catch{if(navigator.share){try{await navigator.share({url:location.href,title:active.dataset.title})}catch{}return}
 window.prompt('Ссылка на работу',location.href);return}
 clearTimeout(timer);$('#notice').textContent=msg;
 timer=setTimeout(()=>$('#notice').textContent='',2400)
};
document.addEventListener('keydown',e=>{
 if(talk.open||menu.open||!viewer.open)return;
 if(e.key==='ArrowRight')advance(1);
 if(e.key==='ArrowLeft')advance(-1);
 if(e.key==='+'||e.key==='=')zoom(true);
 if(e.key==='-')zoom(false);
 if(e.key==='Escape'&&zoomed){e.preventDefault();zoom(false)}
});
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 stage.setPointerCapture(e.pointerId);
 pointer={x:e.clientX,y:e.clientY,dx,dy}
};
stage.onpointermove=e=>{
 if(!pointer||!e.isPrimary||!zoomed)return;
 dx=pointer.dx+e.clientX-pointer.x;dy=pointer.dy+e.clientY-pointer.y;place()
};
stage.onpointercancel=()=>pointer=null;
stage.onpointerup=e=>{
 if(!pointer||!e.isPrimary)return;
 const x=e.clientX-pointer.x,y=e.clientY-pointer.y;pointer=null;
 if(Math.hypot(x,y)<9)zoom(!zoomed,e);
 else if(!zoomed&&Math.abs(x)>45&&Math.abs(x)>Math.abs(y))advance(x<0?1:-1);
 else if(!zoomed&&y>110&&y>Math.abs(x))viewer.close()
};
function linked(){
 const id=location.hash.slice(1);
 const el=arts.find(a=>a.dataset.id===id);
 if(el)display(el)
}
linked();addEventListener('hashchange',linked);
const select=$('select');
if(select)select.onchange=()=>{
 const el=arts.find(a=>a.dataset.id===select.value);
 if(el){el.closest('.painting').scrollIntoView();el.focus({preventScroll:true})}
 select.selectedIndex=0
};
if($('.hero')){
 const slides=arts.slice(0,4),hero=$('.hero');
 let pos=0,origin;
 function show(by){
  pos=(pos+by+slides.length)%slides.length;
  const item=slides[pos],next=new Image(),before=$('#lead');
  next.alt=item.dataset.title;next.src=item.href;next.id='lead';
  before.removeAttribute('id');before.after(next);
  next.style.opacity=0;
  next.decode().catch(()=>{}).then(()=>{
   next.style.opacity=1;setTimeout(()=>before.remove(),600)
  });
  $('#now').textContent=pad(pos+1);
  $('.track').style.setProperty('--offset',pos*100+'%');
  $('#current').textContent=item.dataset.title;
 }
 $('#back').onclick=()=>show(-1);$('#forward').onclick=()=>show(1);
 $('#openHero').onclick=()=>display(slides[pos]);
 hero.addEventListener('touchstart',e=>origin=e.touches[0],{passive:true});
 hero.addEventListener('touchend',e=>{
  if(!origin)return;
  const x=e.changedTouches[0].clientX-origin.clientX,y=e.changedTouches[0].clientY-origin.clientY;
  if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)show(x<0?1:-1);
  origin=null
 },{passive:true})
}
