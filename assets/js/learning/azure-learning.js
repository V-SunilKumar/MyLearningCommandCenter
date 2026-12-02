/* Microsoft Azure Learning Workspace — Oracle workspace interaction pattern */
(() => {
  'use strict';
  const DATA_URL='data/roadmaps/azure-curriculum.json';
  const NOTES_KEY='mlcc.azure.notes.v1';
  const STATE_KEY='mlcc.azure.progress.v1';
  const GITHUB='https://github.com/V-SunilKumar/MyLearningCommandCenter';
  const GITHUB_EDIT_ROOT='https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/azure/';
  let curriculum=null, activeKey=null, notes=load(NOTES_KEY), progress=load(STATE_KEY), activeModule=null;

  const $=(s,r=document)=>r.querySelector(s);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function load(k){try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(_){return {}}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
  function allObjectives(){return curriculum.modules.flatMap(m=>m.objectives.map(o=>({...o,module:m})))}
  function score(o){return progress[o.id]==='completed'?1:progress[o.id]==='learning'?.5:0}
  function syncProgress(){
    if(!curriculum)return;
    const a=allObjectives(),done=a.filter(o=>progress[o.id]==='completed').length,learning=a.filter(o=>progress[o.id]==='learning').length;
    if(typeof window.updateTechnologyProgress==='function')window.updateTechnologyProgress('azure',done,a.length,learning);
  }
  async function loadData(){
    if(curriculum)return curriculum;
    const r=await fetch(DATA_URL,{cache:'no-cache'});
    if(!r.ok)throw new Error(`Unable to load Azure curriculum (${r.status}).`);
    const d=await r.json();
    if(!Array.isArray(d.modules)||d.modules.length!==24||d.modules.some(m=>!Array.isArray(m.objectives)))throw new Error('Azure curriculum validation failed: expected 24 modules with objectives.');
    curriculum=d;return d;
  }
  function ensureStyles(){
    if($('#azure-learning-css'))return;
    const l=document.createElement('link');l.id='azure-learning-css';l.rel='stylesheet';l.href='assets/css/learning/azure-learning.css?v=1.0';document.head.appendChild(l);
  }
  function shell(){
    const total=curriculum.modules.reduce((n,m)=>n+m.objectives.length,0);
    return `<section class="azure-fresh" aria-label="Microsoft Azure learning curriculum">
      <header class="az-header">
        <div class="az-brand"><span class="az-mark" aria-hidden="true">A</span><div>
          <div class="az-eyebrow">MICROSOFT AZURE LEARNING PATH</div>
          <h1>Microsoft Azure Cloud Solutions</h1>
          <p>AZ-900 · AZ-104 · AZ-305 · AZ-400 &nbsp;|&nbsp; 60 Hours · 2 Months</p>
        </div></div>
        <div class="az-actions"><a class="az-action az-resource" href="${GITHUB}" target="_blank" rel="noopener">GitHub Resource ↗</a>
          <button class="az-action az-back" type="button">← Command Center</button></div>
      </header>
      <div class="az-path-banner">Implementing Solutions on Microsoft Azure Cloud Platform — course curriculum organized into 24 learning tracks and ${total} source objectives.</div>
      <div class="az-main">
        <aside class="az-sidebar">
          <div class="az-sidebar-title">LEARNING TRACKS <span>24</span></div>
          <div class="az-sidebar-hint">Expand a track and choose a learning objective.</div>
          <div class="az-progress"><span id="az-progress-label">0 / ${total} completed</span><div class="az-progress-track"><i id="az-progress-fill"></i></div></div>
          <nav class="az-tree" aria-label="Azure learning tracks"></nav>
        </aside>
        <main class="az-panel">
          <div class="az-topic-meta" id="az-topic-meta">AZURE CLOUD CURRICULUM</div>
          <h2 class="az-topic-title" id="az-topic-title">Choose a learning track</h2>
          <p class="az-topic-description" id="az-topic-description">Select a module from Learning Tracks, then choose an objective to view its learning workspace.</p>
          <section class="az-objectives" id="az-objectives" hidden><div class="az-objectives-title">✦ LEARNING OBJECTIVE</div><ul id="az-objective-list"></ul></section>
          <div class="az-status-row" id="az-status-row" hidden><label for="az-status">Learning status</label><select id="az-status"><option value="not-started">Not started</option><option value="learning">Learning</option><option value="completed">Completed</option></select></div>
          <hr class="az-divider" id="az-divider">
          <div class="az-writing" id="az-writing" contenteditable="true" role="textbox" aria-label="Personal Azure learning notes" aria-multiline="true" spellcheck="true" data-placeholder="Write your notes, commands, lab observations and troubleshooting details here..."></div>
          <p class="az-edit-row"><a id="az-edit-markdown" href="${GITHUB}" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a></p>
        </main>
      </div></section>`;
  }
  function renderTree(){
    const tree=$('.az-tree',host());tree.innerHTML='';
    curriculum.modules.forEach(module=>{
      const group=document.createElement('section');group.className='az-track-group';
      const b=document.createElement('button');b.type='button';b.className='az-track-button';b.setAttribute('aria-expanded','false');
      b.innerHTML=`<span class="az-track-number">${esc(module.number)}</span><span class="az-track-name">${esc(module.title)}</span><span class="az-track-count">${module.objectives.length}</span><span class="az-chevron">›</span>`;
      const children=document.createElement('div');children.className='az-track-children';
      module.objectives.forEach(o=>{
        const ob=document.createElement('button');ob.type='button';ob.className='az-objective-button';ob.dataset.objective=o.id;
        ob.innerHTML=`<span class="az-objective-dot"></span><span>${esc(o.title)}</span><span class="az-done">${progress[o.id]==='completed'?'✓':''}</span>`;
        ob.addEventListener('click',()=>{tree.querySelectorAll('.az-objective-button').forEach(x=>x.classList.remove('is-active'));ob.classList.add('is-active');showObjective(module,o)});
        children.appendChild(ob);
      });
      b.addEventListener('click',()=>{
        const opening=!group.classList.contains('is-open');
        tree.querySelectorAll('.az-track-group').forEach(x=>{x.classList.remove('is-open');x.querySelector('.az-track-button').setAttribute('aria-expanded','false')});
        if(opening){group.classList.add('is-open');b.setAttribute('aria-expanded','true');showModule(module)}
      });
      group.append(b,children);tree.appendChild(group);
    });
  }
  function host(){return $('#contentView')}
  function showModule(module){
    activeModule=module;saveCurrentNote();
    $('#az-topic-meta',host()).textContent=`TRACK ${module.number} / AZURE CLOUD CURRICULUM`;
    $('#az-topic-title',host()).textContent=module.title;
    $('#az-topic-description',host()).textContent=`This learning track contains ${module.objectives.length} objectives from the supplied Azure course curriculum. Select an objective on the left to record your learning notes and progress.`;
    $('#az-objectives',host()).hidden=true;$('#az-status-row',host()).hidden=true;
    activeKey=null;$('#az-writing',host()).innerText='';
    const edit=$('#az-edit-markdown',host());if(edit){edit.href=GITHUB;edit.textContent='Open Azure curriculum repository ↗';}
    $('#az-divider',host()).hidden=false;
  }
  function showObjective(module,o){
    saveCurrentNote();activeModule=module;activeKey=o.id;
    $('#az-topic-meta',host()).textContent=`TRACK ${module.number} / OBJECTIVE ${module.objectives.findIndex(x=>x.id===o.id)+1}`;
    $('#az-topic-title',host()).textContent=o.title;
    $('#az-topic-description',host()).textContent=module.title;
    $('#az-objective-list',host()).innerHTML=`<li>${esc(o.title)}</li>`;
    $('#az-objectives',host()).hidden=false;
    const status=$('#az-status',host());status.value=progress[o.id]||'not-started';$('#az-status-row',host()).hidden=false;
    $('#az-writing',host()).innerText=notes[o.id]||'';
    const edit=$('#az-edit-markdown',host());
    if(edit){edit.href=GITHUB_EDIT_ROOT+o.markdownPath;edit.textContent='Edit this Markdown in github.dev ↗';}
    $('#az-divider',host()).hidden=false;
  }
  function saveCurrentNote(){if(activeKey){notes[activeKey]=$('#az-writing',host()).innerText;save(NOTES_KEY,notes)}}
  function updateProgress(id,value){
    if(value==='not-started')delete progress[id];else progress[id]=value;
    save(STATE_KEY,progress);syncProgress();
    const b=$(`[data-objective="${CSS.escape(id)}"]`,host());if(b)$('.az-done',b).textContent=value==='completed'?'✓':'';
    updateProgressUI();
  }
  function updateProgressUI(){
    const a=allObjectives(),done=a.filter(o=>progress[o.id]==='completed').length;
    $('#az-progress-label',host()).textContent=`${done} / ${a.length} completed`;
    $('#az-progress-fill',host()).style.width=`${a.length?done/a.length*100:0}%`;
  }
  function bind(){
    const editor=$('#az-writing',host());
    editor.addEventListener('input',saveCurrentNote);editor.addEventListener('blur',saveCurrentNote);
    $('#az-status',host()).addEventListener('change',e=>{if(activeKey)updateProgress(activeKey,e.target.value)});
    $('.az-back',host()).addEventListener('click',back);
  }
  function setActive(on){document.body.classList.toggle('azure-learning-active',on)}
  function back(){
    saveCurrentNote();setActive(false);const h=host();h?.classList.add('hidden');
    $('#dashboardView')?.classList.remove('hidden');$('#heroBanner')?.classList.remove('hidden');
    if(location.hash!=='#dashboard')history.replaceState(null,'','#dashboard');
    document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='dashboard'));
  }
  window.openAzureLearning=async function(){
    try{
      setActive(true);await loadData();ensureStyles();
      const h=host();if(!h)throw new Error('Command Center content container #contentView was not found.');
      h.classList.remove('hidden');$('#dashboardView')?.classList.add('hidden');$('#heroBanner')?.classList.add('hidden');
      h.innerHTML=shell();renderTree();bind();updateProgressUI();syncProgress();
      $('.az-back',h).addEventListener('click',back);
      if(location.hash!=='#roadmap/azure')history.replaceState(null,'','#roadmap/azure');
      document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='roadmaps'));
    }catch(e){const h=host();if(h)h.innerHTML=`<div class="az-error"><strong>Azure curriculum could not be opened.</strong><p>${esc(e.message)}</p></div>`;setActive(false)}
  };
  const previous=window.openTechnology;
  if(typeof previous==='function')window.openTechnology=function(id){if(id==='azure'){window.openAzureLearning();return}return previous(id)};
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#roadmap/azure')window.openAzureLearning();
    else if(document.body.classList.contains('azure-learning-active'))setActive(false);
  });
})();