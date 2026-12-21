const filters=document.querySelectorAll("[data-filter]");
const projects=document.querySelectorAll(".project-grid .project");
const featured=document.querySelector(".visual-design");
function apply(value){
  filters.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===value)));
  projects.forEach(p=>p.hidden=value!=="all"&&p.dataset.category!==value);
  if(featured)featured.hidden=value==="ai";
}
filters.forEach(b=>b.addEventListener("click",()=>apply(b.dataset.filter)));
const initialFilter=new URLSearchParams(window.location.search).get("filter");
apply([...filters].some(b=>b.dataset.filter===initialFilter)?initialFilter:"landing");
