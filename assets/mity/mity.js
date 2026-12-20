
(() => {
  'use strict';
  const source=window.__mityDemoSource;
  if (!source) return;
  const assetPaths={"images/Hero_01.png":"assets/mity/images/Hero_01.webp","images/Macro_shot.png":"assets/mity/images/Macro_shot.webp","images/box_01.png":"assets/mity/images/box_01.webp","images/box_02.png":"assets/mity/images/box_02.webp","images/box_03.png":"assets/mity/images/box_03.webp","images/box_04.png":"assets/mity/images/box_04.webp","images/box_05.webp":"assets/mity/images/box_05.webp","images/box_06.webp":"assets/mity/images/box_06.webp","images/box_07.webp":"assets/mity/images/box_07.webp","images/box_08.webp":"assets/mity/images/box_08.webp","images/box_09.webp":"assets/mity/images/box_09.webp","images/box_10.webp":"assets/mity/images/box_10.webp","images/box_11.webp":"assets/mity/images/box_11.webp","images/box_12.webp":"assets/mity/images/box_12.webp","images/delivery-banner.webp":"assets/mity/images/delivery-banner.webp","images/extra1.png":"assets/mity/images/extra1.webp","images/extra2.png":"assets/mity/images/extra2.webp","images/extra3.png":"assets/mity/images/extra3.webp","images/extra4.png":"assets/mity/images/extra4.webp","images/favicon.svg":"assets/mity/images/favicon.svg","images/hero.png":"assets/mity/images/hero.webp","images/icon1210.png":"assets/mity/images/icon1210.webp","images/icon1539.png":"assets/mity/images/icon1539.webp","images/icon236.png":"assets/mity/images/icon236.webp","images/icon562.png":"assets/mity/images/icon562.webp","images/icon887.png":"assets/mity/images/icon887.webp","images/logo_big_220.svg":"assets/mity/images/logo_big_220.svg","images/logo_big_220_main.svg":"assets/mity/images/logo_big_220_main.svg","images/logo_sm_100.svg":"assets/mity/images/logo_sm_100.svg","images/logo_sm_100_main.svg":"assets/mity/images/logo_sm_100_main.svg","images/macro_01.webp":"assets/mity/images/macro_01.webp","images/macro_02.webp":"assets/mity/images/macro_02.webp","images/macro_03.webp":"assets/mity/images/macro_03.webp","images/macro_04.webp":"assets/mity/images/macro_04.webp","images/moment_meeting.png":"assets/mity/images/moment_meeting.webp","images/product/01_main.webp":"assets/mity/images/product/01_main.webp","images/product/02_close-up.webp":"assets/mity/images/product/02_close-up.webp","images/product/03_lifestyle.webp":"assets/mity/images/product/03_lifestyle.webp"};
  const assetURLs=Object.fromEntries(Object.entries(assetPaths).map(([name,path])=>[name,new URL(path,document.baseURI).href]));
  document.querySelectorAll('[data-rate]').forEach(td=>{
    const scale=document.createElement('span');scale.className='rating';scale.setAttribute('aria-hidden','true');
    for(let i=0;i<10;i++){const tick=document.createElement('i');if(i<Number(td.dataset.rate))tick.className='on';scale.append(tick);}
    td.prepend(scale);
  });
  const assetPattern=new RegExp(Object.keys(assetURLs).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const assetReplace=text=>text.replace(assetPattern,m=>assetURLs[m]);
  const stages=[...document.querySelectorAll('.frame-stage')];
  const records=new Map();
  const seedCart=[{id:'box_01',quantity:1},{id:'extra3',quantity:1}];
  const orderSeed={number:'MITY-DEMO-00000000000000000000',items:[
    {id:'box_01',name:'Велике асорті «Мить» (12 шт.)',characteristics:['12 цукерок','180 г','Білий, молочний, темний шоколад','Подарункова коробка'],price:280,quantity:1},
    {id:'extra3',name:'Дизайнерська листівка',characteristics:['Доповнення до подарунка'],price:50,quantity:1},
    {id:'gift_box_01',name:'Акційні крафтові цукерки',characteristics:['Подарунок до великого асорті «Мить»'],price:0,quantity:2}
  ],delivery:{method:'rozetka',fee:49},payment:'cod',total:379};
  function storeSeed(stage){
    const result=new Map();
    if(stage.dataset.seed==='cart')result.set('mity.cart.v1',JSON.stringify(seedCart));
    if(stage.dataset.seed==='success')result.set('mity.order.v1',JSON.stringify(orderSeed));
    return result;
  }
  const allowed=new Set(['index.html','catalog.html','product.html','cart.html','success.html']);
  function resolveRoute(path,base='index.html'){
    try{
      const u=new URL(String(path),'https://mity.invalid/'+base);
      const name=u.pathname.slice(1);
      if(u.origin!=='https://mity.invalid'||!allowed.has(name))return null;
      return {name,search:u.search,hash:u.hash,full:name+u.search+u.hash};
    }catch{return null;}
  }
  function bridgeSource(id,route){
    // This is a presentation adapter, not a server or external link.
    return `const __caseId=${JSON.stringify(id)};
const __caseBridge=window.parent.__mityCase;
const caseStorage={getItem:k=>__caseBridge.get(__caseId,k),setItem:(k,v)=>__caseBridge.set(__caseId,k,String(v)),removeItem:k=>__caseBridge.remove(__caseId,k)};
let virtualURL=new URL(${JSON.stringify(route.full)},'https://mity.invalid/');
const caseLocation={get search(){return virtualURL.search},get hash(){return virtualURL.hash},get href(){return virtualURL.href},set href(value){__caseBridge.navigate(__caseId,value)},get pathname(){return virtualURL.pathname}};
const caseHistory={state:null,replaceState(state,_title,href){this.state=state;if(href!==undefined)virtualURL=new URL(href,virtualURL);},pushState(state,_title,href){this.replaceState(state,_title,href);}};
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0)return;
 const a=event.target.closest?.('a[href]');if(!a)return;
 const href=a.getAttribute('href');
 if(!href)return;
 if(href.startsWith('#')){
   event.preventDefault();const target=document.getElementById(decodeURIComponent(href.slice(1)));
   if(target){caseHistory.pushState(caseHistory.state,'',href);target.scrollIntoView({block:'start',behavior:'instant'});}
   return;
 }
 event.preventDefault();__caseBridge.navigate(__caseId,href);
},true);
`;
  }
  function focusCSS(mode){
    const common='html{scroll-behavior:auto!important}body>header,footer,.back-to-top{display:none!important}';
    if(mode==='quiz')return common+'main>*:not(#quiz){display:none!important}#quiz{min-height:100vh}#toast{z-index:50}';
    if(mode==='card')return common+'main>*:not(#gifts){display:none!important}#gifts{padding:12px 0!important;width:calc(100% - 24px)!important}#gifts>h2,#gifts article:not(#box_01){display:none!important}#gifts>.grid{display:block!important;margin:0!important}#box_01{width:100%!important}';
    if(mode==='empty')return common+'main>*:not(#catalog-empty){display:none!important}#catalog-empty{padding-top:110px!important}';
    return '';
  }
  function inlineScript(s){return '<script>'+s.replace(/<\/script/gi,'<\\/script')+'<\/script>';}
  function buildHTML(record,route,focus){
    // Remove linked scripts and styles, then reinsert them offline in load order.
    let html=source[route.name],scripts=[],styles=[];
    html=html.replace(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script\s*>/gi,(_,file)=>{scripts.push(file);return '';});
    html=html.replace(/<link\b[^>]*>/gi,tag=>{
      const href=tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
      if(href&&source[href]&&href.endsWith('.css')){styles.push(source[href]);return '';}
      if(href&&assetURLs[href])return tag;
      return '';
    });
    html=html.replace('</head>','<style>'+styles.join('\n')+'\n'+focusCSS(focus)+'</style></head>');
    // Rewrite the browser services used by the original local demo; all product,
    // visual and checkout logic stays in the source scripts.
    const adapted=scripts.map(file=>assetReplace(source[file]
      .replace(/\blocalStorage\b/g,'caseStorage')
      .replace(/\blocation\.(search|hash|href|pathname)\b/g,'caseLocation.$1')
      .replace(/\bhistory\.(state|replaceState|pushState)\b/g,'caseHistory.$1')));
    const finish=`(function(){
      document.documentElement.style.scrollBehavior='auto';
      const shell=document.querySelector('.site-scroll');if(shell)shell.style.scrollBehavior='auto';
      ${route.hash? 'const destination=document.getElementById('+JSON.stringify(decodeURIComponent(route.hash.slice(1)))+');if(destination)requestAnimationFrame(()=>destination.scrollIntoView({block:"start",behavior:"instant"}));':''}
    })();`;
    return assetReplace(html).replace('</body>',()=>inlineScript(bridgeSource(record.id,route))+adapted.map(inlineScript).join('')+inlineScript(finish)+'</body>');
  }
  function size(record){
    const w=record.stage.clientWidth;
    if(record.iframe && w>0)record.iframe.style.transform='scale('+w/record.width+')';
  }
  function render(record,path=record.initial,focus=record.focus){
    const route=resolveRoute(path,record.route?.full||record.initial);
    if(!route)return false;
    record.route=route;
    if(!record.iframe){
      const f=document.createElement('iframe');
      f.title='Інтерфейс «Мить»: '+record.id;
      f.setAttribute('allow','clipboard-write');
      f.width=record.width;f.height=record.height;
      f.style.width=record.width+'px';f.style.height=record.height+'px';
      f.style.visibility='hidden';
      if(record.stage.dataset.static==='true'){f.tabIndex=-1;f.setAttribute('aria-hidden','true');}
      record.stage.appendChild(f);record.iframe=f;
    }
    record.stage.classList.remove('ready');
    record.iframe.style.visibility='hidden';
    record.iframe.onload=()=>{record.stage.classList.add('ready');record.iframe.style.visibility='visible';size(record);mobileLoaded(record);};
    record.iframe.srcdoc=buildHTML(record,route,focus);
    size(record);
    document.querySelectorAll('[data-demo-target]').forEach(b=>{
      if(b.dataset.demoTarget===record.stage.id)b.setAttribute('aria-pressed',String(resolveRoute(b.dataset.route).name===route.name));
    });
    return true;
  }
  function init(record){if(!record.iframe)render(record);}
  window.__mityCase=Object.freeze({
    get:(id,k)=>records.get(id)?.storage.get(k)??null,
    set:(id,k,v)=>{records.get(id)?.storage.set(k,v);},
    remove:(id,k)=>{records.get(id)?.storage.delete(k);},
    navigate:(id,path)=>{
      const record=records.get(id);if(!record||record.stage.dataset.static==='true')return;
      // Wait until the original event handler has finished before replacing its document.
      const route=resolveRoute(path,record.route.full);
      if(route)setTimeout(()=>render(record,route.full,''),0);
    }
  });
  stages.forEach((stage,i)=>{
    const id=stage.id||'frame-'+i;stage.id=id;
    const width=Number(stage.dataset.width)||1320,height=Number(stage.dataset.height)||800;
    stage.style.setProperty('--fw',width);stage.style.setProperty('--fh',height);
    if(stage.dataset.static==='true')stage.style.pointerEvents='none';
    const record={id,stage,width,height,initial:stage.dataset.page,focus:stage.dataset.focus||'',storage:storeSeed(stage),iframe:null,route:null};
    records.set(id,record);
    if('ResizeObserver'in window)new ResizeObserver(()=>size(record)).observe(stage);
  });
  if('IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){init(records.get(entry.target.id));observer.unobserve(entry.target);}});
    },{rootMargin:'700px 0px'});
    stages.forEach(stage=>observer.observe(stage));
  }else records.forEach(init);
  window.addEventListener('resize',()=>records.forEach(size));
  document.querySelectorAll('.reset-demo').forEach(button=>button.addEventListener('click',()=>{
    const record=records.get(button.dataset.target);if(!record)return;
    record.storage=storeSeed(record.stage);render(record,record.initial,record.focus);
  }));
  document.querySelectorAll('[data-demo-target]').forEach(button=>button.addEventListener('click',()=>{
    const record=records.get(button.dataset.demoTarget);if(record)render(record,button.dataset.route,'');
  }));
  /* 17. Mobile demonstrations: scroll live iframe viewports only while visible. */
  const duration=25000, delay=1500;
  const mobile=[...records.values()].filter(r=>r.stage.closest('#responsive .mobile-grid'));
  const scrollToggle=document.getElementById('mobile-scroll-toggle');
  const scrollReplay=document.getElementById('mobile-scroll-replay');
  const scrollStatus=document.getElementById('mobile-scroll-status');
  const scrollControls=document.getElementById('mobile-scroll-controls');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scrollIntent=!reduced.matches, frame=0, allDone=false;
  const models=new Map(mobile.map(r=>[r,{elapsed:0,last:0,delayUntil:0,done:false,loaded:false,doc:null}]));
  function visible(record){
    if(document.hidden)return false;
    const rect=record.stage.getBoundingClientRect();
    const topbar=document.querySelector('.topbar');
    const top=topbar&&getComputedStyle(topbar).display!=='none'?Math.max(0,topbar.getBoundingClientRect().bottom):0;
    const overlap=Math.min(rect.bottom,innerHeight)-Math.max(rect.top,top);
    return overlap>=Math.min(rect.height*.12,80);
  }
  function scrollRoot(record){
    try{
      const doc=record.iframe?.contentDocument;
      if(!doc)return null;
      const shell=doc.querySelector('.site-scroll');
      if(doc.documentElement.classList.contains('ios-scroll-shell')&&shell)return shell;
      return doc.scrollingElement||doc.documentElement;
    }catch{return null;}
  }
  function syncScrollUI(){
    if(!scrollToggle||!scrollStatus)return;
    scrollToggle.textContent=allDone?'Повторити':scrollIntent?'Пауза':'Продовжити';
    scrollToggle.setAttribute('aria-label',scrollToggle.textContent);
    if(allDone)scrollStatus.textContent='Демонстрацію завершено';
    else if(!scrollIntent)scrollStatus.textContent=reduced.matches?'Зменшений рух · ручне керування':'Пауза · доступне ручне керування';
    else if(mobile.some(r=>visible(r)&&models.get(r).loaded&&!models.get(r).done))scrollStatus.textContent='Автоматична прокрутка видимих екранів';
    else scrollStatus.textContent='Автопрокрутка після появи екранів';
  }
  function pauseScroll(){
    scrollIntent=false;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    models.forEach(m=>{m.last=0;m.delayUntil=0;});
    syncScrollUI();
  }
  function updateScroll(now){
    frame=0;
    if(!scrollIntent||document.hidden)return;
    let active=false;
    for(const [record,m] of models){
      if(m.done||!m.loaded||!visible(record)){m.last=0;m.delayUntil=0;continue;}
      const root=scrollRoot(record);
      if(!root){m.last=0;continue;}
      active=true;
      if(!m.delayUntil)m.delayUntil=now+delay;
      if(now<m.delayUntil)continue;
      if(m.last)m.elapsed=Math.min(duration,m.elapsed+Math.min(now-m.last,100));
      m.last=now;
      const p=m.elapsed/duration,ease=p*p*(3-2*p);
      const max=Math.max(0,root.scrollHeight-root.clientHeight);
      root.scrollTop=Math.round(max*ease);
      if(p>=1){root.scrollTop=max;m.done=true;m.last=0;}
    }
    allDone=models.size>0&&[...models.values()].every(m=>m.done);
    if(allDone){scrollIntent=false;syncScrollUI();return;}
    if(active&&scrollIntent)frame=requestAnimationFrame(updateScroll);
  }
  function kickScroll(){
    if(!scrollIntent||frame||document.hidden)return;
    if(mobile.some(r=>visible(r)&&models.get(r).loaded&&!models.get(r).done)){
      frame=requestAnimationFrame(updateScroll);
    }
    syncScrollUI();
  }
  function mobileLoaded(record){
    const model=models.get(record);
    if(!model)return;
    try{
      const doc=record.iframe.contentDocument;
      if(!doc?.documentElement)return;
      model.loaded=true;model.doc=doc;model.last=0;model.delayUntil=0;
      const root=scrollRoot(record);if(root)root.style.scrollBehavior='auto';
      // Manual interaction belongs to the visitor; no competing automatic movement.
      ['wheel','pointerdown','touchstart','keydown'].forEach(event=>doc.addEventListener(event,pauseScroll,{passive:true,capture:true}));
      kickScroll();
    }catch{model.loaded=false;}
  }
  function replayMobile(){
    pauseScroll();
    allDone=false;
    for(const [record,m] of models){
      m.elapsed=0;m.last=0;m.delayUntil=0;m.done=false;m.loaded=false;
      record.storage=storeSeed(record.stage);
      if(record.iframe||visible(record))render(record,record.initial,record.focus);
    }
    scrollIntent=true;syncScrollUI();kickScroll();
  }
  if(scrollToggle&&scrollReplay&&scrollControls&&models.size){
    scrollControls.hidden=false;
    scrollToggle.addEventListener('click',()=>{
      if(allDone){replayMobile();return;}
      if(scrollIntent)pauseScroll();
      else{scrollIntent=true;kickScroll();syncScrollUI();}
    });
    scrollReplay.addEventListener('click',replayMobile);
    if('IntersectionObserver' in window){
      const mobileObserver=new IntersectionObserver(()=>{
        models.forEach((m,r)=>{if(!visible(r)){m.last=0;m.delayUntil=0;}});
        kickScroll();
      },{threshold:[0,0.05,0.12,0.25]});
      mobile.forEach(r=>mobileObserver.observe(r.stage));
    }
    // On a tall smartphone layout, each phone begins only in its own visible viewport.
    window.addEventListener('scroll',kickScroll,{passive:true});
    window.addEventListener('resize',kickScroll,{passive:true});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;models.forEach(m=>{m.last=0;m.delayUntil=0;});}
      else kickScroll();
    });
    reduced.addEventListener?.('change',()=>{if(reduced.matches)pauseScroll();});
    syncScrollUI();
  }


  function capture(value){
    document.body.classList.toggle('capture-mode',value);
    document.getElementById('capture').setAttribute('aria-pressed',String(value));
    if(value)records.forEach(init);
  }
  document.getElementById('capture').addEventListener('click',()=>capture(true));
  document.getElementById('exit-capture').addEventListener('click',()=>capture(false));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.classList.contains('capture-mode'))capture(false);});
})();

