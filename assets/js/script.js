
/* Local icon system: every UI icon is served from assets/icons/*.svg */
async function hydrateIcons(scope=document){
  const nodes=[...scope.querySelectorAll("[data-icon]")];
  await Promise.all(nodes.map(async node=>{
    const name=node.getAttribute("data-icon");
    if(!name) return;
    try{
      const res=await fetch(`assets/icons/${encodeURIComponent(name)}.svg`,{cache:"force-cache"});
      if(!res.ok) throw new Error(name);
      const markup=await res.text();
      const tpl=document.createElement("template");
      tpl.innerHTML=markup.trim();
      const svg=tpl.content.firstElementChild;
      if(!svg) throw new Error(name);
      svg.setAttribute("aria-hidden","true");
      svg.removeAttribute("width"); svg.removeAttribute("height");
      svg.classList.add("local-icon");
      node.replaceWith(svg);
    }catch(err){
      node.remove();
      console.warn("Local icon unavailable:",name);
    }
  }));
}
const glow=document.querySelector(".cursor-glow");window.addEventListener("pointermove",e=>{if(glow){glow.style.left=e.clientX+"px";glow.style.top=e.clientY+"px"}});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add("visible")}),{threshold:.12});document.querySelectorAll(".reveal").forEach((el,i)=>{el.style.transitionDelay=(i%4)*70+"ms";observer.observe(el)});
const links=[...document.querySelectorAll(".nav-links a")];
// Keep the nav state tied to real page sections. The old observer watched <main> for #home,
// which could make the About tab become active while the user was still on the home page.
const sectionTargets=links.map(a=>{
  const href=a.getAttribute("href");
  return href==="#home" ? document.querySelector(".hero") : document.querySelector(href);
}).filter(Boolean);
function setActive(id){
  links.forEach(a=>a.classList.toggle("active", a.getAttribute("href")===`#${id}`));
}
setActive("home");
const spy=new IntersectionObserver(entries=>{
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
  if(visible) setActive(visible.target.id || "home");
},{rootMargin:"-25% 0px -60% 0px",threshold:[0,.15,.35,.6]});
sectionTargets.forEach(s=>spy.observe(s));
window.addEventListener("scroll",()=>{
  if(window.scrollY < 120) setActive("home");
},{passive:true});
const menu=document.querySelector(".menu"),nav=document.querySelector(".nav-links");menu?.addEventListener("click",()=>nav.classList.toggle("open"));links.forEach(a=>a.addEventListener("click",()=>{
  nav.classList.remove("open");
  setActive(a.getAttribute("href").slice(1));
}));

/* Fetch the weekly-generated GitHub project list */
let allProjects=[];
function renderProjects(filter="All"){
  const grid=document.querySelector("#project-grid");
  if(!grid) return;
  const list=filter==="All" ? allProjects : allProjects.filter(p=>(p.language||"Other")===filter);
  grid.innerHTML=list.slice(0,6).map((p,i)=>`
      <a class="project reveal visible" data-repo href="${escapeHtml(p.html_url)}" target="_blank" rel="noopener noreferrer">
        <div class="project-icon ${projectTone(i)}"><i data-icon="${projectIcon(p.language)}" aria-hidden="true"></i></div>
        
        <p>${escapeHtml(p.category || "GITHUB PROJECT")}</p>
        <h3>${escapeHtml(p.name)}</h3>
        <span class="project-desc">${escapeHtml(p.description || "Open-source project by Darkstar085.")}</span>
        <div class="project-meta">
          ${p.language ? `<span>${escapeHtml(p.language)}</span>` : ""}
          <span class="repo-stars">★ ${Number(p.stargazers_count||0)}</span>
          <span>Updated ${escapeHtml(p.updated_label || "")}</span>
        </div>
      </a>`).join("");
  hydrateIcons(grid);
}
async function loadProjects(){
  const grid=document.querySelector("#project-grid");
  const filtersEl=document.querySelector("#project-filters");
  if(!grid) return;
  try{
    const res=await fetch("data/featured-projects.json", {cache:"no-store"});
    if(!res.ok) throw new Error("projects.json unavailable");
    const projects=await res.json();
    if(!Array.isArray(projects) || !projects.length) throw new Error("No projects");
    allProjects=projects;
    if(filtersEl){
      const langs=["All",...new Set(projects.map(p=>p.language||"Other"))];
      filtersEl.innerHTML=langs.map((lang,idx)=>`<button type="button" class="filter-pill${idx===0?" active":""}" data-filter="${escapeHtml(lang)}">${escapeHtml(lang)}</button>`).join("");
      filtersEl.addEventListener("click",e=>{
        const btn=e.target.closest(".filter-pill");
        if(!btn) return;
        filtersEl.querySelectorAll(".filter-pill").forEach(b=>b.classList.remove("active"));
        btn.classList.add("active");
        renderProjects(btn.getAttribute("data-filter")||"All");
      });
    }
    renderProjects("All");
  }catch(err){
    grid.innerHTML='<div class="project-loading">Projects are temporarily unavailable. The weekly GitHub sync will refresh this section automatically.</div>';
    console.warn(err);
  }
}
function escapeHtml(v){
  return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
}
function projectTone(i){return ["purple-icon","blue-icon","green-icon","orange-icon","cyan-icon"][i%5]}
function projectIcon(language){
  const map={JavaScript:"braces",TypeScript:"braces",Python:"file-code-2",Java:"coffee",Kotlin:"code-2","C++":"code-2",C:"code-2",Shell:"terminal",HTML:"file-code",CSS:"palette"};
  return map[language]||"folder-git-2";
}
loadProjects();

/* Persistent light/dark theme switcher */
(function(){
  const button = document.querySelector("#theme-toggle");
  if(!button) return;
  const saved = localStorage.getItem("darkstar-theme");
  const preferredLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  const initial = saved || (preferredLight ? "light" : "dark");

  function applyTheme(theme){
    const light = theme === "light";
    document.body.classList.toggle("light-theme", light);
    button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    button.setAttribute("title", light ? "Switch to dark theme" : "Switch to light theme");
    const icon = button.querySelector(".local-icon, [data-icon]");
    if(icon){
      icon.setAttribute("data-icon", light ? "moon" : "sun");
  
    }
    localStorage.setItem("darkstar-theme", theme);
  }

  applyTheme(initial);
  button.addEventListener("click", function(){
    applyTheme(document.body.classList.contains("light-theme") ? "dark" : "light");
  });
})();


document.addEventListener("DOMContentLoaded",()=>hydrateIcons());

/* Interactive hero terminal */
(function(){
  const form=document.querySelector("#terminal-form");
  const input=document.querySelector("#terminal-input");
  const body=document.querySelector("#terminal-body");
  if(!form || !input || !body) return;
  const history=[];
  let histIdx=-1;
  const commands={
    help:()=>["Available: whoami, skills, projects, theme, clear"],
    whoami:()=>["Sipun Ku Mahanta (Darkstar085) — Android / AOSP & Linux dev"],
    skills:()=>["C/C++, Kotlin, Java, Python, Bash, Git, Gerrit, GitHub Actions"],
    projects:()=>{
      if(!allProjects.length) return ["No projects loaded yet."];
      return allProjects.slice(0,4).map(p=>`${p.name} (${p.language||"Repo"}) ★${p.stargazers_count||0}`);
    },
    theme:()=>{
      document.querySelector("#theme-toggle")?.click();
      return [`Switched to ${document.body.classList.contains("light-theme")?"light":"dark"} theme.`];
    }
  };
  body.addEventListener("click",()=>input.focus());
  input.addEventListener("keydown",e=>{
    if(e.key==="ArrowUp" && history.length){
      e.preventDefault();
      histIdx=Math.min(histIdx+1,history.length-1);
      input.value=history[history.length-1-histIdx];
    }else if(e.key==="ArrowDown"){
      e.preventDefault();
      histIdx=Math.max(histIdx-1,-1);
      input.value=histIdx===-1?"":history[history.length-1-histIdx];
    }
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const raw=input.value.trim();
    if(!raw) return;
    history.push(raw);
    histIdx=-1;
    const cmd=raw.toLowerCase();
    if(cmd==="clear"){
      [...body.children].forEach(el=>{if(el!==form) el.remove();});
      input.value="";
      return;
    }
    const cmdLine=document.createElement("p");
    cmdLine.innerHTML=`<span class="prompt">$</span> ${escapeHtml(raw)}`;
    body.insertBefore(cmdLine,form);
    const outLines=commands[cmd]?commands[cmd]():[`Command not found: ${raw}. Try 'help'.`];
    outLines.forEach(line=>{
      const p=document.createElement("p");
      p.className="indent";
      p.textContent=line;
      body.insertBefore(p,form);
    });
    input.value="";
    body.scrollTop=body.scrollHeight;
  });
})();

/* One-click handle copy on contact cards */
(function(){
  document.querySelectorAll(".contact-card").forEach(card=>{
    const handle=card.querySelector("small")?.textContent?.trim();
    if(!handle) return;
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="contact-copy-btn";
    btn.textContent="Copy";
    btn.setAttribute("aria-label",`Copy ${handle}`);
    btn.addEventListener("click",async e=>{
      e.preventDefault();
      e.stopPropagation();
      try{
        await navigator.clipboard.writeText(handle);
        btn.textContent="Copied!";
        btn.classList.add("copied");
        setTimeout(()=>{btn.textContent="Copy";btn.classList.remove("copied");},1500);
      }catch{
        btn.textContent="Failed";
        setTimeout(()=>{btn.textContent="Copy";},1500);
      }
    });
    card.appendChild(btn);
  });
})();
