'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const data=JSON.parse($('#campaign-data').textContent);
const characters={gift:['headphones','Фоксі з подарунком та навушниками','Подарунки як спосіб висловити увагу та почуття.'],coffee:['coffee','Фоксі з двома чашками кави','Тепло, затишок і спільні ранкові ритуали.'],gaming:['gaming','Фоксі грає на дивані','Спільні захоплення, емоції та час разом.']};
let campaign='gift';
function select(group,value){$$('[data-select="'+group+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===value)))}
function drawSafe(){
 const box=$('#safe-overlay'),info=$('#safe-info'),key=$('#format').value,entry=data[campaign][key];
 box.hidden=info.hidden=!$('#safe').checked; box.replaceChildren();
 if(box.hidden)return;
 let explanation='',inset=null;
 if(key==='506x900'){inset=[24/900,24/506,24/900,24/506];explanation='За брифом: по 24 px з усіх сторін.';}
 else if(key==='256x504'){inset=[24/504,45/256,24/504,45/256];explanation='За брифом: 24 px зверху та знизу, 45 px з боків.';}
 else if(key==='1088x200'){inset=[24/entry.h,210/1088,24/entry.h,210/1088];explanation='За брифом для 1088 × 200: 24 px зверху й знизу, 210 px з боків. CTA обов’язковий.';if(entry.h!==200)explanation+=' Файл має висоту 212 px; відступи показано у фактичному розмірі експортованого зображення.';}
 else if(key==='2560x510'){for(const c of ['safe-width','safe-bottom']){let el=document.createElement('div');el.className=c;box.append(el)}explanation='За брифом: контентна зона 924 × 500 px, нижній відступ 60 px. Жовтими лініями показано умовне центральне положення зони завширшки 924 px, рожевим — окремо нижні 60 px. Точна вертикальна позиція зони не визначена у тексті брифу.';}
 else{explanation='Бриф не задає числових безпечних відступів для цього формату.';if(['1244x337','600x300'].includes(key))explanation+=' CTA не передбачено.';if(key==='359x310')explanation+=' Вимога: проста композиція та достатній розмір тексту.';const badge=document.createElement('span');badge.className='safe-unavailable';badge.textContent='Числових меж не задано';box.append(badge);}
 if(inset){const rect=document.createElement('div');rect.className='safe-rect';['top','right','bottom','left'].forEach((n,i)=>rect.style.setProperty('--'+n,inset[i]*100+'%'));box.append(rect)}
 info.textContent=explanation;
}
function updateFormat(){const key=$('#format').value,entry=data[campaign][key],img=$('.format-image');img.src=entry.src;img.width=entry.w;img.height=entry.h;img.alt='Рекламний банер '+characters[campaign][0]+' — '+entry.w+' × '+entry.h+' px';$('#format-size').textContent=entry.w+' × '+entry.h+' px · '+$('#format').selectedOptions[0].textContent.split(' · ')[1]+(key==='1088x200'&&entry.h!==200?' (фактичний розмір)':'');drawSafe();}
$$('[data-select]').forEach(b=>b.addEventListener('click',()=>{const {select:group,value}=b.dataset;select(group,value);if(group==='campaign'){campaign=value;updateFormat()}else{const [src,alt,description]=characters[value],im=$('.character-img');im.src='assets/foxtrot/images/'+src+'.webp';im.alt=alt;$('#character-description').textContent=description;im.addEventListener('load',()=>{im.width=im.naturalWidth;im.height=im.naturalHeight},{once:true})}}));
$('#format').addEventListener('change',updateFormat);$('#safe').addEventListener('change',drawSafe);
$('#annotations').addEventListener('change',e=>{$('.markers').hidden=!e.target.checked;if(!e.target.checked)$$('[data-note]').forEach(b=>b.classList.remove('active'))});
$$('[data-note]').forEach(b=>b.addEventListener('click',()=>{const active=b.classList.contains('active');$$('[data-note]').forEach(el=>el.classList.toggle('active', !active&&el.dataset.note===b.dataset.note));if(!active&&!$('#annotations').checked){$('#annotations').checked=true;$('.markers').hidden=false}}));
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const value=b.dataset.copy;let ok=false;try{await navigator.clipboard.writeText(value);ok=true}catch{const area=document.createElement('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();try{ok=document.execCommand('copy')}catch{}area.remove();b.focus()}$('#copy-status').textContent=ok?'Скопійовано: '+value:'HEX: '+value+' — скопіюйте вручну.'}));
const dialog=$('#lightbox');let previous=null;
function zoom(im){previous=document.activeElement;$('#lightbox-image').src=im.currentSrc||im.src;$('#lightbox-image').alt=im.alt;$('#lightbox-caption').textContent=im.alt;dialog.showModal();$('#close-lightbox').focus()}
document.addEventListener('click',e=>{if(e.target.matches('[data-zoom]'))zoom(e.target)});
document.addEventListener('keydown',e=>{if(e.target.matches('[data-zoom]')&&['Enter',' '].includes(e.key)){e.preventDefault();zoom(e.target)}});
$('#open-format').addEventListener('click',()=>zoom($('.format-image')));
$('#close-lightbox').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{if(previous)previous.focus();$('#lightbox-image').removeAttribute('src')});
const topButton=$('.top');window.addEventListener('scroll',()=>{topButton.hidden=window.scrollY<650},{passive:true});topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
