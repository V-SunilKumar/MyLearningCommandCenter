/* SQL Server learning workspace. Uses dashboard card id: sqlserver. */
(function(){
"use strict";
const DATA="data/roadmaps/mssql-curriculum.json",ROOT="sqlserver-learning-root",STORE="mlcc.sqlserver.notes.v1";
let curriculum=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderMarkdown(s){
 const lines=String(s??"").replace(/\r/g,"").split("\n");
 let out="",inList=false,inCode=false,code=[];
 const closeList=()=>{if(inList){out+="</ul>";inList=false;}};
 for(const raw of lines){
  const line=raw.trimEnd();
  if(line.startsWith("```")){closeList();if(!inCode){inCode=true;code=[];}else{out+="<pre><code>"+esc(code.join("\n"))+"</code></pre>";inCode=false;}continue;}
  if(inCode){code.push(raw);continue;}
  if(!line.trim()){closeList();continue;}
  if(/^---+$/.test(line.trim())){closeList();out+='<hr class="ss-note-divider">';continue;}
  let m;
  if((m=line.match(/^# (.+)$/))){closeList();out+="<h1>"+esc(m[1])+"</h1>";continue;}
  if((m=line.match(/^## (.+)$/))){closeList();out+="<h2>"+esc(m[1])+"</h2>";continue;}
  if((m=line.match(/^### (.+)$/))){closeList();out+="<h3>"+esc(m[1])+"</h3>";continue;}
  if((m=line.match(/^\s*[-*]\s+(.+)$/))){if(!inList){out+="<ul>";inList=true;}out+="<li>"+esc(m[1]).replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/`([^`]+)`/g,"<code>$1</code>")+"</li>";continue;}
  closeList();
  out+="<p>"+esc(line).replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/`([^`]+)`/g,"<code>$1</code>")+"</p>";
 }
 closeList();
 if(inCode)out+="<pre><code>"+esc(code.join("\n"))+"</code></pre>";
 return out;
}

function setActive(on){document.body.classList.toggle("sqlserver-learning-active",on);}
function close(){setActive(false);if(location.hash==="#roadmap/sqlserver")history.replaceState(null,"",location.pathname+location.search);}
async function open(){
 try{
  if(!curriculum){const r=await fetch(DATA+"?v=1.0",{cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status);curriculum=await r.json();if(!Array.isArray(curriculum.modules)||curriculum.modules.length!==12)throw Error("Expected 12 curriculum modules.");}
  const root=$("#"+ROOT);root.innerHTML=`<header class="ss-head"><div><div class="ss-brand">Microsoft <b>SQL Server</b></div><div class="ss-sub">DATABASE ADMINISTRATION · LEARNING WORKSPACE</div></div><button class="ss-back" id="ss-back">← Command Center</button></header><div class="ss-main"><aside class="ss-side"><div class="ss-side-title">LEARNING TRACKS <span id="ss-count"></span></div><p class="ss-side-hint">Select a topic to open its notes.</p><nav id="ss-nav"></nav></aside><main class="ss-doc-area"><article class="ss-doc" id="ss-doc"><div class="ss-welcome"><h1>Microsoft SQL Server DBA</h1><p>Choose a learning topic from the left panel.</p><p>Your notes are stored in this browser.</p></div></article><div class="ss-edit" id="ss-edit"></div></main></div>`;
  setActive(true);$("#ss-back").onclick=close;
  const nav=$("#ss-nav");let count=0;
  curriculum.modules.forEach((m,i)=>{const section=document.createElement("section");section.className="ss-track";const head=document.createElement("button");head.className="ss-track-head";head.innerHTML=`<span class="ss-track-no">${String(i+1).padStart(2,"0")}</span><span class="ss-track-name">${esc(m.title)}</span><span>›</span>`;head.onclick=()=>section.classList.toggle("open");const list=document.createElement("div");list.className="ss-track-topics";m.topics.forEach(t=>{count++;const b=document.createElement("button");b.className="ss-topic";b.textContent=`${t.number}. ${t.title}`;b.onclick=async()=>{document.querySelectorAll(".ss-topic").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".ss-track").forEach(x=>x.classList.remove("open"));section.classList.add("open");let md;try{const q=await fetch(t.file+"?v=1.1");if(!q.ok)throw Error("HTTP "+q.status);md=await q.text();}catch(e){md=`# ${t.title}\n\n## What We'll Learn Here\n\nUnable to load this Markdown file: ${e.message}\n\n---\n`;}const parts=md.split(/^---\s*$/m);const intro=parts[0]||`# ${t.title}\n\n## What We'll Learn Here`;let notes={};try{notes=JSON.parse(localStorage.getItem(STORE)||"{}");}catch(_){}const custom=notes[t.file]||"";$("#ss-doc").innerHTML=renderMarkdown(intro)+`<hr class="ss-note-divider"><section class="ss-personal-notes" contenteditable="true" spellcheck="true" data-note-path="${esc(t.file)}" aria-label="Personal learning notes">${esc(custom)}</section>`;const editor=$("#ss-doc .ss-personal-notes");editor.addEventListener("input",()=>{let current={};try{current=JSON.parse(localStorage.getItem(STORE)||"{}");}catch(_){}current[t.file]=editor.innerText;localStorage.setItem(STORE,JSON.stringify(current));});$("#ss-edit").innerHTML=`<a href="https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/${t.file}" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a>`;};list.appendChild(b);});section.append(head,list);nav.appendChild(section);});
  $("#ss-count").textContent=`${curriculum.modules.length} MODULES · ${count} TOPICS`;
 }catch(e){alert("Unable to load Microsoft SQL Server curriculum: "+e.message);}
}
function init(){
 if(!document.getElementById("sqlserver-learning-css")){const l=document.createElement("link");l.id="sqlserver-learning-css";l.rel="stylesheet";l.href="assets/css/learning/sqlserver-learning.css?v=1.0";document.head.appendChild(l);}
 if(!document.getElementById(ROOT)){const el=document.createElement("div");el.id=ROOT;document.body.appendChild(el);}
 document.addEventListener("click",function(e){const card=e.target.closest(".technology-card[data-tech=\"sqlserver\"]");if(card){e.preventDefault();e.stopImmediatePropagation();if(location.hash!=="#roadmap/sqlserver")history.replaceState(null,"","#roadmap/sqlserver");open();}},true);
 const original=window.openTechnology;
 if(typeof original==="function"&&!original.__sqlserverWrapped){const wrapped=function(id){if(id==="sqlserver"){if(location.hash!=="#roadmap/sqlserver")history.replaceState(null,"","#roadmap/sqlserver");open();return;}return original.apply(this,arguments);};wrapped.__sqlserverWrapped=true;window.openTechnology=wrapped;}
 window.addEventListener("hashchange",()=>{if(location.hash==="#roadmap/sqlserver")open();else if(document.body.classList.contains("sqlserver-learning-active"))setActive(false);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();