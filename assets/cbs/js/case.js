'use strict';
/* Set enabled:false to disable automatic scrolling; manual scrolling remains available. */
const SCROLL_CONFIG = Object.freeze({enabled:true,durationMs:29000,visibilityThreshold:0.2});
const $ = (id) => document.getElementById(id);
const lightbox=$('lightbox'), lightImg=$('lightbox-image'), imageArea=$('image-area'), zoom=$('zoom-image');
let opener=null;
document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{
 opener=button; lightImg.src=button.dataset.image; lightImg.alt=button.dataset.caption;
 $('lightbox-title').textContent=button.dataset.caption;
 imageArea.classList.remove('zoomed');zoom.textContent='100%';zoom.setAttribute('aria-pressed','false');lightbox.showModal();
 imageArea.scrollTop=0;imageArea.scrollLeft=0;
}));
$('close-image').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
lightbox.addEventListener('close',()=>{lightImg.removeAttribute('src');if(opener)opener.focus();});
zoom.addEventListener('click',()=>{
 const full=imageArea.classList.toggle('zoomed');
 zoom.textContent=full?'Вписати':'100%';zoom.setAttribute('aria-pressed',String(full));
 imageArea.scrollTop=0;imageArea.scrollLeft=0;
});
/* Responsive demo: both screens share normalized 0…1 scroll progress. */
const deviceDemo=$('device-demo'), screens=Array.from(deviceDemo.querySelectorAll('.screen')),
 progressBar=$('scroll-progress'), playBtn=$('play'), scrollStatus=$('scroll-status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let progress=0, running=false, startTime=0, raf=0, seen=false, visible=false, pausedByUser=false, suspended=false;
let assigned=new Map();
function maxScroll(screen){return Math.max(0,screen.scrollHeight-screen.clientHeight);}
function setProgress(value,except=null){
 progress=Math.max(0,Math.min(1,value));
 screens.forEach(screen=>{
  if(screen===except)return;
  const px=Math.round(maxScroll(screen)*progress);assigned.set(screen,px);screen.scrollTop=px;
 });
 if(except)assigned.set(except,Math.round(except.scrollTop));
 progressBar.style.width=(progress*100).toFixed(1)+'%';
}
function updateUI(message){playBtn.textContent=running?'Пауза':progress>0&&progress<1?'Продовжити':'Почати';if(message)scrollStatus.textContent=message;}
function stop(message,user=false){running=false;cancelAnimationFrame(raf);if(user){pausedByUser=true;suspended=false;}updateUI(message);}
function step(now){
 if(!running)return;
 setProgress((now-startTime)/SCROLL_CONFIG.durationMs);
 if(progress>=1){stop('Демонстрацію завершено.');return;}raf=requestAnimationFrame(step);
}
function start(reset=false,user=false){
 if(reset||progress>=1)setProgress(0);
 if(!SCROLL_CONFIG.enabled){updateUI('Доступна ручна прокрутка.');return;}
 if(user)pausedByUser=false;
 if(reduced.matches&&!user){updateUI('Автопрокрутку вимкнено: зменшення руху.');return;}
 running=true;suspended=false;startTime=performance.now()-progress*SCROLL_CONFIG.durationMs;
 cancelAnimationFrame(raf);updateUI('Синхронна прокрутка обох екранів.');raf=requestAnimationFrame(step);
}
function toggle(){if(running)stop('Пауза.',true);else start(false,true);}
playBtn.addEventListener('click',toggle);
$('restart').addEventListener('click',()=>{stop('',true);setProgress(0);start(false,true);});
function record(value){deviceDemo.classList.toggle('recording',value);if(value){stop('',true);setProgress(0);start(false,true);} }
$('record').addEventListener('click',()=>record(true));
deviceDemo.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&deviceDemo.classList.contains('recording')){record(false);$('record').focus();}
});
document.addEventListener('keydown',e=>{
 if(lightbox.open||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
 if(deviceDemo.classList.contains('recording')){
  if(e.key==='Escape'||e.key.toLowerCase()==='r'){record(false);$('record').focus();}
  if(e.key.toLowerCase()==='p'){stop('',true);setProgress(0);start(false,true);}
 }
});
screens.forEach(screen=>{
 const userStart=()=>{if(running||suspended)stop('Ручна прокрутка.',true);};
 screen.addEventListener('wheel',userStart,{passive:true});screen.addEventListener('touchstart',userStart,{passive:true});screen.addEventListener('pointerdown',userStart,{passive:true});
 screen.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))userStart();});
 screen.addEventListener('scroll',()=>{
  const expected=assigned.get(screen);
  if(expected!==undefined&&Math.abs(screen.scrollTop-expected)<=2)return;
  if(running)stop('Ручна прокрутка.',true);
  if(maxScroll(screen)>0){pausedByUser=true;setProgress(screen.scrollTop/maxScroll(screen),screen);updateUI('Ручна прокрутка синхронізована.');}
 },{passive:true});
});
const viewport=new IntersectionObserver(entries=>{
 visible=entries[0].isIntersecting;
 if(visible){
  if(!seen){seen=true;
   if(!pausedByUser)start(false,false);
  }else if(suspended&&!pausedByUser){start(false,false);}
 }else if(running){suspended=true;stop('Демонстрацію призупинено поза полем зору.');}
},{threshold:SCROLL_CONFIG.visibilityThreshold});
viewport.observe(deviceDemo);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){suspended=true;stop('Демонстрацію призупинено.');}else if(!document.hidden&&visible&&suspended&&!pausedByUser)start(false,false);});
reduced.addEventListener('change',()=>{if(reduced.matches&&running){stop('Рух зменшено відповідно до налаштувань пристрою.',true);}});
let resizeTimer=0;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>setProgress(progress),120);});
if(new URLSearchParams(location.search).get('record')==='1'){deviceDemo.classList.add('recording');}
if(!SCROLL_CONFIG.enabled||reduced.matches)updateUI('Автозапуск вимкнено. Макети доступні для ручної прокрутки.');
deviceDemo.addEventListener('dblclick',e=>{
 if(deviceDemo.classList.contains('recording')&&!e.target.closest('.screen')){record(false);$('record').focus();}
});

/* Case navigation: three links represent their respective groups of sections. */
(() => {
 const nav=document.querySelector('.toplinks');
 const bar=document.querySelector('.topbar');
 if(!nav||!bar)return;
 const links=Array.from(nav.querySelectorAll('a[href^="#"]'));
 const sections=Array.from(document.querySelectorAll('main > section[id]'));
 const groups={
  overview:'overview',challenge:'overview',audience:'overview',flow:'overview',architecture:'overview',
  'design-system':'design-system',solutions:'design-system',components:'design-system',
  responsive:'responsive'
 };
 let frame=0;
 function update(){
  frame=0;
  const readingLine=bar.getBoundingClientRect().bottom+20;
  let current=null;
  for(const section of sections){
   if(section.getBoundingClientRect().top>readingLine)break;
   current=groups[section.id]||null;
  }
  for(const link of links){
   if(current&&link.getAttribute('href')==='#'+current)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 window.addEventListener('load',schedule);
 window.addEventListener('pageshow',schedule);
 window.addEventListener('hashchange',schedule);
 update();
})();
