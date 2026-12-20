(() => {
  'use strict';
  const controls=document.getElementById('portfolio-filters'), secondary=document.getElementById('category-filters');
  const primaryButtons=[...controls.querySelectorAll('[data-approach-filter]')];
  const categoryButtons=[...secondary.querySelectorAll('[data-category-filter]')];
  const cards=[...document.querySelectorAll('.portfolio-grid .portfolio-card')];
  const count=document.getElementById('project-count');
  let approach='all',category='all';
  const belongs=p=>approach==='all'||p.dataset.approach===approach;
  const labelFor=(key,n)=>({all:'Усі',figma:'Figma',ai:'AI-assisted'}[key]+' ('+n+')');
  function render(){
    const set=cards.filter(belongs);
    const categories=new Set(set.map(p=>p.dataset.category));
    if(category!=='all'&&!categories.has(category))category='all';
    if(categories.size<=1)category='all';
    primaryButtons.forEach(b=>{
      const key=b.dataset.approachFilter;
      b.setAttribute('aria-pressed',String(key===approach));
      b.textContent=labelFor(key,cards.filter(p=>key==='all'||p.dataset.approach===key).length);
    });
    secondary.hidden=categories.size<=1;
    categoryButtons.forEach(b=>{
      const key=b.dataset.categoryFilter;
      b.hidden=key!=='all'&&!categories.has(key);
      b.setAttribute('aria-pressed',String(key===category));
    });
    let shown=0;
    cards.forEach(p=>{p.hidden=!belongs(p)||(category!=='all'&&p.dataset.category!==category);if(!p.hidden)shown++;});
    count.textContent='Проєктів: '+shown;
  }
  primaryButtons.forEach(b=>b.addEventListener('click',()=>{approach=b.dataset.approachFilter;category='all';render();}));
  categoryButtons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.categoryFilter;render();}));
  controls.hidden=false;render();
})();
