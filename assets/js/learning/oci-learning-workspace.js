/* OCI Learning Workspace — reuses the approved Oracle two-panel theme */
(() => {
  'use strict';
  const DATA_URL = 'data/roadmaps/oci-curriculum.json';
  const NOTES_KEY = 'mlcc.oci.notes.v1';
  const REPO = 'https://github.com/V-SunilKumar/MyLearningCommandCenter';
  const EDIT_ROOT = 'https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/oci/';
  let curriculum = null, notes = loadNotes(), activeId = null;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const host = () => document.querySelector('#contentView');
  function loadNotes(){ try{return JSON.parse(localStorage.getItem(NOTES_KEY)||'{}')}catch(_){return {}} }
  function saveNotes(){try{localStorage.setItem(NOTES_KEY,JSON.stringify(notes))}catch(_){}}
  async function loadData(){
    if(curriculum)return curriculum;
    const r=await fetch(DATA_URL,{cache:'no-cache'});
    if(!r.ok)throw new Error(`Unable to load OCI curriculum (${r.status}).`);
    const data=await r.json();
    const count=(data.modules||[]).reduce((n,m)=>n+(m.objectives||[]).length,0);
    if(data.modules?.length!==19||count!==162)throw new Error(`OCI curriculum validation failed: expected 19 modules and 162 listed items; found ${data.modules?.length} modules and ${count} items.`);
    curriculum=data;return data;
  }
  function shell(){
    return `<section class="oracle-fresh" aria-label="Oracle Cloud Infrastructure Curriculum">
      <header class="of-header"><div class="of-brand"><span class="of-oracle-mark" aria-hidden="true">O</span><div>
        <div class="of-eyebrow">ORACLE CLOUD LEARNING PATH</div><h1>Oracle Cloud Infrastructure Curriculum</h1>
        <p>OCI Architecture · IAM · VCN · Compute · Storage · Databases · HA/DR · Automation</p></div></div>
        <div class="of-actions"><a class="of-action of-resource" href="${REPO}" target="_blank" rel="noopener">GitHub Resource ↗</a>
        <button class="of-action of-back" type="button">← Command Center</button></div></header>
      <div class="of-main"><aside class="of-sidebar"><div class="of-sidebar-title">LEARNING TRACKS <span>19</span></div>
        <div class="of-sidebar-hint">Expand a track and choose a topic.</div><nav class="of-tree" aria-label="OCI learning tracks"></nav></aside>
        <main class="of-notes-panel"><div class="of-topic-meta" id="of-topic-meta">ORACLE CLOUD INFRASTRUCTURE CURRICULUM</div>
          <h2 class="of-topic-title" id="of-topic-title">Choose a learning track</h2>
          <p class="of-topic-description" id="of-topic-description">Select a topic from the Learning Tracks panel. Available source objectives will appear here.</p>
          <section class="of-objectives" id="of-objectives" hidden><div class="of-objectives-title">✦ SOURCE SYLLABUS ITEM</div><ul id="of-objective-list"></ul></section>
          <hr class="of-divider" id="of-divider"><div class="of-writing" id="of-writing" contenteditable="true" role="textbox" aria-label="Personal learning notes" aria-multiline="true" spellcheck="true"></div>
          <p class="of-edit-row"><a id="of-edit-markdown" class="of-edit-link" href="#" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a></p>
        </main></div></section>`;
  }
  function saveCurrent(){if(!activeId)return;const el=host()?.querySelector('#of-writing');if(el){notes[activeId]=el.innerText;saveNotes();}}
  function showModule(m){
    saveCurrent();activeId=null;
    host().querySelector('#of-topic-meta').textContent=`MODULE ${m.number} / OCI CURRICULUM`;
    host().querySelector('#of-topic-title').textContent=m.title;
    host().querySelector('#of-topic-description').textContent=m.description;
    host().querySelector('#of-objectives').hidden=true;
    host().querySelector('#of-writing').innerText='';
    host().querySelector('#of-edit-markdown').href=REPO;
  }
  function showObjective(m,o,index){
    saveCurrent();activeId=o.id;
    host().querySelector('#of-topic-meta').textContent=`MODULE ${m.number} / ITEM ${index+1}`;
    host().querySelector('#of-topic-title').textContent=o.title;
    host().querySelector('#of-topic-description').textContent=m.title;
    host().querySelector('#of-objective-list').innerHTML=`<li>${esc(o.title)}</li>`;
    host().querySelector('#of-objectives').hidden=false;
    host().querySelector('#of-writing').innerText=notes[o.id]||'';
    host().querySelector('#of-edit-markdown').href=EDIT_ROOT+o.markdownPath;
  }
  function renderTree(){
    const tree=host().querySelector('.of-tree');tree.innerHTML='';
    curriculum.modules.forEach(m=>{
      const group=document.createElement('section');group.className='of-track-group';
      const btn=document.createElement('button');btn.type='button';btn.className='of-track-button';btn.setAttribute('aria-expanded','false');
      btn.innerHTML=`<span class="of-track-number">${esc(m.number)}</span><span class="of-track-name">${esc(m.title)}</span><span class="of-chevron">›</span>`;
      const children=document.createElement('div');children.className='of-track-children';
      m.objectives.forEach((o,i)=>{
        const b=document.createElement('button');b.type='button';b.className='of-topic-button';
        b.textContent=o.title;b.addEventListener('click',()=>{tree.querySelectorAll('.of-topic-button').forEach(x=>x.classList.remove('is-active'));b.classList.add('is-active');showObjective(m,o,i)});
        children.appendChild(b);
      });
      btn.addEventListener('click',()=>{
        const opening=!group.classList.contains('is-open');
        tree.querySelectorAll('.of-track-group').forEach(g=>{g.classList.remove('is-open');g.querySelector('.of-track-button').setAttribute('aria-expanded','false')});
        if(opening){group.classList.add('is-open');btn.setAttribute('aria-expanded','true');showModule(m)}
      });
      group.append(btn,children);tree.appendChild(group);
    });
  }
  function back(){
    saveCurrent();document.body.classList.remove('oci-learning-active');
    const h=host();if(h){h.classList.add('hidden');h.innerHTML=''}
    document.querySelector('#dashboardView')?.classList.remove('hidden');
    document.querySelector('#heroBanner')?.classList.remove('hidden');
    if(location.hash!=='#dashboard')history.replaceState(null,'','#dashboard');
    document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='dashboard'));
  }
  async function open(){
    try{
      document.body.classList.add('oci-learning-active');await loadData();
      const h=host();if(!h)throw new Error('Command Center content container #contentView was not found.');
      h.classList.remove('hidden');document.querySelector('#dashboardView')?.classList.add('hidden');document.querySelector('#heroBanner')?.classList.add('hidden');
      h.innerHTML=shell();renderTree();
      h.querySelector('#of-writing').addEventListener('input',saveCurrent);
      h.querySelector('#of-writing').addEventListener('blur',saveCurrent);
      h.querySelector('.of-back').addEventListener('click',back);
      if(location.hash!=='#roadmap/oci')history.replaceState(null,'','#roadmap/oci');
      document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='roadmaps'));
    }catch(e){const h=host();if(h)h.innerHTML=`<div class="kw-error"><strong>OCI curriculum could not be opened.</strong><p>${esc(e.message)}</p></div>`;document.body.classList.remove('oci-learning-active')}
  }
  window.openOCILearning=open;
  const previous=window.openTechnology;
  if(typeof previous==='function')window.openTechnology=function(id){if(id==='oci'){open();return;}return previous(id)};
  window.addEventListener('hashchange',()=>{if(location.hash==='#roadmap/oci')open();else if(document.body.classList.contains('oci-learning-active'))document.body.classList.remove('oci-learning-active')});
})();
