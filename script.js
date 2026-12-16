const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scrollFrame=0,wheelTarget=null;
const clampScroll=y=>Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));
function stopMotion(){
 cancelAnimationFrame(scrollFrame);
 wheelTarget=null;
}
function glide(y,duration){
 const start=scrollY,delta=clampScroll(y)-start;
 cancelAnimationFrame(scrollFrame);
 if(reduced.matches||Math.abs(delta)<2){scrollTo(0,start+delta);wheelTarget=null;return}
 const begin=performance.now();
 function step(now){
  const t=Math.max(0,Math.min(1,(now-begin)/duration));
  const eased=wheelTarget===null?t*t*(3-2*t):1-(1-t)**3;
  scrollTo(0,start+delta*eased);
  if(t<1)scrollFrame=requestAnimationFrame(step);
  else wheelTarget=null;
 }
 scrollFrame=requestAnimationFrame(step);
}
for(const type of ['touchstart','pointerdown','keydown','popstate','resize']){
 window.addEventListener(type,stopMotion,{passive:true});
}
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.deltaX||!e.deltaY||reduced.matches||document.body.classList.contains('lock')||!e.cancelable||(!e.deltaMode&&Math.abs(e.deltaY)<75)){
  stopMotion();return;
 }
 e.preventDefault();
 const amount=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
 if(wheelTarget===null||(wheelTarget-scrollY)*amount<0)wheelTarget=scrollY;
 wheelTarget=clampScroll(wheelTarget+amount);
 glide(wheelTarget,260);
},{passive:false});
$$('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
 const target=$(link.hash);
 if(!target)return;
 e.preventDefault();
 stopMotion();
 $$('nav a').forEach(a=>a.classList.toggle('current',a.hash===link.hash));
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 const distance=target.getBoundingClientRect().top;
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 glide(scrollY+distance,Math.min(1150,480+Math.abs(distance)*.15));
}));
window.addEventListener('scroll',()=>{
 if(scrollY<2)$$('nav a').forEach(a=>a.classList.toggle('current',a.hash==='#home'));
},{passive:true});
const reveal=new IntersectionObserver(items=>{
 for(const item of items)if(item.isIntersecting){
  item.target.classList.remove('awaiting');
  reveal.unobserve(item.target);
 }
},{rootMargin:'0px 0px 25px'});
function observe(selector){
 if(reduced.matches)return;
 $$(selector).forEach(el=>{
  if(el.getBoundingClientRect().top<innerHeight)return;
  el.classList.add('appeared','awaiting');
  reveal.observe(el);
 });
}
observe('.split,.bio,#work .headline,footer .wrap');
const calendars = [
  ['Sheep','Овечка'],['Goat','Козлёнок'],['Four_Seasons','Времена года'],
  ['Winter_Light','Снежинки'],['Lavender','Лаванда'],['Calendar','Фирменный градиент']
];
const gallery = {
  me:[['personal','В кафе'],['hero','На закате'],['about','Мой портрет'],['about-2','Мой портрет']],
  forest:[['logo','Логотип фестиваля'],['poster','Афиша субботника'],['event','Вход на фестиваль'],['process','Подготовка фестиваля']],
  dia:[['diastop','Фирменный знак центра'],['clinic','Работа в центре'],['IMG_9781','Анонс практического курса'],['IMG_9782','Открытие центра в Тюмени']],
  ...Object.fromEntries([['rain',16,'Прогулка под дождём'],['toy',15,'Любимая игрушка']].map(([key,day,title]) =>
   [key,[1,2,3,4].map(n=>['dogs-life-'+day+'-12-0'+n,title])])),
  ...Object.fromEntries(calendars.map(([id,title])=>[id,[[id,title+' · Обложка',id],[id+'-back',title+' · Оборот',id]]]))
};
const videos={
  reel:['Шоурил · 2026','00:16'],boss:['Начальник','00:19'],walk:['Пока ты на работе','00:33'],course:['Курс диаподологии','00:30']
};
const projects=[
 {title:'Dogs Life',label:'Работа · Сейчас',text:'Работаю в сервисе выгула собак Dogs Life. Придумываю сюжеты, монтирую короткие видео и оформляю посты. В скетче «Начальник» показываю, кто на самом деле решает, когда заканчивается рабочий день на удалёнке.',
 items:[['walk'],['boss'],['rain','Прогулка под дождём'],['toy','Любимая игрушка']]},
 {title:'Море рядом',label:'Мини-сайт в Telegram · Разработка',text:'Разработал мини-сайт для доставки морепродуктов с Камчатки. В нём можно выбрать продукты и оформить заказ прямо в Telegram.',
  bot:'moreryadom_bot',logo:'assets/more-ryadom.webp'},
 {title:'ДиаСтоп',label:'Повторная практика · 3-й курс',text:'Снова прохожу практику в московском центре подологии. Смонтировал ролик о курсе для специалистов из кадров занятий и добавил титры. На первом курсе работал здесь над рекламным роликом «Одна трещина. И всё может измениться…».',
 items:[['course'],['dia','Материалы центра',2]]},
 {title:'Календари 2027',label:'ДиаСтоп · Дизайн для печати',text:'Подготовил шесть вариантов оформления календаря. Для двух обложек выбрал символ года и пейзажи, для остальных — сезонные мотивы, типографику и фирменные цвета центра.',
 items:calendars,style:'calendar'},
 {title:'Хранители леса',label:'ООО «Бант-Плэйс» · Практика на 2-м курсе',text:'Участвовал в организации экофестиваля в Хованском лесу. Разработал логотип и готовил публикации для группы фестиваля во ВКонтакте. На фотографиях — подготовка команды и площадка субботника.',
 items:[['forest','Логотип',0],['forest','Афиша',1],['forest','Фестиваль',2],['forest','Подготовка',3]],style:'forest'}
];
function tile([key,title,index=0]){
 const video=videos[key];
 const cover=video?key:gallery[key][index][0];
 const attr=video?'data-video="'+key+'"':'data-gallery="'+key+'" data-start="'+index+'"';
 const sub=video?'Смотреть видео':calendars.some(([id])=>id===key)?'Две стороны · PDF':key==='forest'?'Открыть фото':'4 изображения';
 return '<button class="tile" '+attr+'><span class="thumb"><img loading="lazy" src="assets/'+cover+'.webp" alt="">'+(video?'<span class="play"><svg><use href="#play"/></svg></span><span class="duration">'+video[1]+'</span>':'')+'</span><b>'+(video?video[0]:title)+'</b><small>'+sub+'</small></button>';
}
function render(filter='all'){
 $$('.project').forEach(p=>reveal.unobserve(p));
 $('#projects').innerHTML=projects.map(p=>{
   if(p.bot){
    if(filter!=='all' && filter!=='web')return '';
    const link='href="https://t.me/'+p.bot+'" target="_blank" rel="noopener noreferrer"';
    return `<article id="more-ryadom" class="project seafood">
     <div><p class="label">${p.label}</p><h3>${p.title}</h3>
      <p class="desc">${p.text}</p>
      <a ${link} class="bot-link"><svg aria-hidden="true"><use href="#plane"/></svg>@${p.bot}</a>
     </div>
     <a ${link} class="bot-logo" aria-label="Открыть «Море рядом» в Telegram">
      <img src="${p.logo}" loading="lazy" alt="Логотип «Море рядом»" width="640" height="640">
     </a>
    </article>`;
   }
   const items=p.items.filter(([id])=>filter==='all'||filter===(videos[id]?'video':p.style==='calendar'?'cal':'design'));
   if(!items.length)return '';
   return '<article class="project '+(p.style||'')+'"><div><p class="label">'+p.label+'</p><h3>'+p.title+'</h3><p class="desc">'+p.text+'</p></div><div class="gallery">'+items.map(tile).join('')+'</div></article>';
 }).join('');
 observe('.project');
}
render();
let filterTimer;
$$('[data-filter]').forEach(btn=>btn.onclick=()=>{
 $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 clearTimeout(filterTimer);
 $('#projects').classList.add('switching');
 filterTimer=setTimeout(()=>{
  render(btn.dataset.filter);
  $('#projects').classList.remove('switching');
 },reduced.matches?0:180);
});
const menu=$('nav'), menuBtn=$('.menuBtn');
function toggleMenu(show){
 menu.classList.toggle('shown',show);
 menuBtn.setAttribute('aria-expanded',String(show));
}
menuBtn.onclick=()=>toggleMenu(!menu.classList.contains('shown'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const modal=$('dialog'),stage=$('.stage'),prev=$('.prev'),next=$('.next'),pdf=$('.pdf');
let entries=[],position=0,frameId=0;
function showImage(offset=0){
 position=(position+offset+entries.length)%entries.length;
 const [key,title,doc]=entries[position];
 const image=new Image();
 image.alt=title;
 image.src='assets/'+key+'.webp';
 const ticket=++frameId;
 image.onclick=()=>{
  const before=image.getBoundingClientRect();
  stage.classList.toggle('zoom');
  const after=image.getBoundingClientRect();
  if(!reduced.matches)image.animate([{transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px) scale('+before.width/after.width+')',transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:320,easing:'ease-out'});
 };
 image.decode().catch(()=>{}).then(()=>{
 if(ticket!==frameId||!modal.open)return;
 stage.classList.remove('zoom');
 stage.style.setProperty('--shift',offset*22+'px');
 stage.replaceChildren(image);
 $('#caption').textContent=title;
 $('#count').textContent=(position+1)+' / '+entries.length;
 pdf.hidden=!doc;
 if(doc)pdf.href='assets/'+doc+'.pdf';
 });
}
function showVideo(id){
 const video=document.createElement('video');
 video.playsInline=true;
 video.controls=true;
 video.src='assets/'+id+'.mp4';
 video.setAttribute('aria-label',videos[id][0]);
 stage.replaceChildren(video);
 $('#caption').textContent=videos[id][0];
 $('#count').textContent='';
 pdf.hidden=true;
 video.play().catch(()=>{});
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.menuBtn'))toggleMenu(false);
 const button=e.target.closest('button[data-video],button[data-gallery]');
 if(!button)return;
 const {video,gallery:key,start}=button.dataset;
 document.body.classList.add('lock');
 prev.hidden=next.hidden=!!video;
 modal.showModal();
 if(video)showVideo(video);
 else {entries=gallery[key];position=Number(start||0);showImage()}
});
function closeViewer(){
 if(modal.classList.contains('leaving'))return;
 stage.querySelector('video')?.pause();
 modal.classList.add('leaving');
 setTimeout(()=>modal.close(),reduced.matches?0:220);
}
modal.oncancel=e=>{e.preventDefault();closeViewer()};
$('.close').onclick=closeViewer;
modal.onclick=e=>{if(e.target===modal||e.target===stage)closeViewer()};
modal.onclose=()=>{
 frameId++;
 modal.classList.remove('leaving');
 const video=stage.querySelector('video');
 if(video){video.pause();video.removeAttribute('src');video.load()}
 stage.replaceChildren();
 stage.classList.remove('zoom');
 document.body.classList.remove('lock');
};
prev.onclick=()=>showImage(-1);
next.onclick=()=>showImage(1);
modal.onkeydown=e=>{
 if(prev.hidden)return;
 if(e.key==='ArrowRight')showImage(1);
 if(e.key==='ArrowLeft')showImage(-1);
};
let touch;
stage.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
stage.ontouchend=e=>{
 if(!touch||prev.hidden||stage.classList.contains('zoom'))return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))showImage(dx>0?-1:1);
 touch=null;
};
const clock=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'});
function tick(){$('time').textContent=clock.format(new Date())}
tick();setInterval(tick,10000);

// Keep both sides of an accordion change in motion together.
const skills=$$('.skills details');
skills.forEach(d=>{
 d.removeAttribute('name');
 d.querySelector('summary').onclick=e=>{
  e.preventDefault();
  const expand=d.dataset.state?d.dataset.state==='closing':!d.open;
  skills.forEach(item=>{
   const open=item===d&&expand;
   if(!item.open&&!open)return;
   const start=item.getBoundingClientRect().height;
   item.getAnimations().forEach(a=>a.cancel());
   item.open=open;
   const end=item.getBoundingClientRect().height;
   delete item.dataset.state;
   if(reduced.matches||start===end){item.style.overflow='';return}
   item.open=true;
   item.dataset.state=open?'opening':'closing';
   item.style.overflow='hidden';
   const slide=item.animate([{height:start+'px'},{height:end+'px'}],{duration:340,easing:'cubic-bezier(.22,.7,.25,1)'});
   slide.onfinish=()=>{
    item.open=open;
    item.style.overflow='';
    delete item.dataset.state;
   };
  });
 };
});
