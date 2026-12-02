/* AWS Learning Workspace — full-screen two-panel learning interface */
(() => {
  'use strict';
  const DATA_URL = 'data/roadmaps/aws-curriculum.json';
  const NOTES_KEY = 'mlcc.aws.workspace.notes.v1';
  const REPO = 'https://github.com/V-SunilKumar/MyLearningCommandCenter';
  const EDIT_ROOT = 'https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/aws/';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let curriculum = null, notes = loadNotes(), activeId = null, activeModule = null;

  function loadNotes() { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (_) { return {}; } }
  function saveNotes() { try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch (_) {} }
  function allObjectives() { return curriculum.modules.flatMap(m => m.objectives); }
  function ensureStyles() {
    if ($('#aws-workspace-css')) return;
    const link = document.createElement('link'); link.id = 'aws-workspace-css'; link.rel = 'stylesheet';
    link.href = 'assets/css/learning/aws-learning-workspace.css?v=1.0'; document.head.appendChild(link);
  }
  async function loadData() {
    if (curriculum) return curriculum;
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load AWS curriculum (${response.status}).`);
    const data = await response.json();
    const total = (data.modules || []).reduce((n, m) => n + (m.objectives || []).length, 0);
    if (data.modules?.length !== 21 || total !== 144) throw new Error(`AWS curriculum validation failed: expected 21 tracks and 144 objectives; found ${data.modules?.length} tracks and ${total} objectives.`);
    curriculum = data; return data;
  }
  function shell() {
    const total = allObjectives().length;
    return `<section class="aws-workspace" aria-label="AWS learning workspace">
      <header class="aw-header">
        <div class="aw-brand">
          <div class="aw-logo" aria-label="Amazon Web Services"><span>aws</span><i></i></div>
          <div class="aw-brand-copy"><div class="aw-eyebrow">AWS LEARNING PATH</div><h1>Amazon Web Services (AWS)</h1><p>Cloud Computing &nbsp; | &nbsp; 50 Hours &nbsp; | &nbsp; 21 Module Sections</p></div>
        </div>
        <div class="aw-actions"><a class="aw-action aw-resource" href="${REPO}" target="_blank" rel="noopener">GitHub Resource ↗</a><button class="aw-action aw-back" type="button">← Command Center</button></div>
      </header>
      <div class="aw-banner">Comprehensive AWS Solutions Architect learning path — course curriculum organized into 21 module sections and ${total} source objectives.<span class="aw-cloud" aria-hidden="true"></span></div>
      <div class="aw-main">
        <aside class="aw-sidebar">
          <div class="aw-sidebar-title">LEARNING TRACKS <span>21</span></div>
          <div class="aw-sidebar-hint">Expand a track and choose a learning objective.</div>
          <div class="aw-progress"><span>0 / ${total} completed</span><div class="aw-progress-track"><i></i></div></div>
          <nav class="aw-tree" aria-label="AWS learning tracks"></nav>
        </aside>
        <main class="aw-panel">
          <div class="aw-topic-meta" id="aw-topic-meta">AWS CLOUD CURRICULUM</div>
          <h2 class="aw-topic-title" id="aw-topic-title">Choose a learning track</h2>
          <p class="aw-topic-description" id="aw-topic-description">Select a module from Learning Tracks, then choose an objective to open your learning workspace.</p>
          <section class="aw-objectives" id="aw-objectives" hidden><div class="aw-objectives-title">✦ LEARNING OBJECTIVE</div><ul id="aw-objective-list"></ul></section>
          <hr class="aw-divider" id="aw-divider">
          <div class="aw-writing" id="aw-writing" contenteditable="true" role="textbox" aria-label="Personal AWS learning notes" aria-multiline="true" spellcheck="true"></div>
          <p class="aw-edit-row"><a id="aw-edit-markdown" href="${REPO}" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a></p>
        </main>
      </div>
    </section>`;
  }
  function host() { return $('#contentView'); }
  function renderTree() {
    const tree = $('.aw-tree', host()); tree.innerHTML = '';
    curriculum.modules.forEach(module => {
      const group = document.createElement('section'); group.className = 'aw-track-group';
      const button = document.createElement('button'); button.type = 'button'; button.className = 'aw-track-button'; button.setAttribute('aria-expanded', 'false');
      button.innerHTML = `<span class="aw-track-number">${esc(module.number)}</span><span class="aw-track-name">${esc(module.title)}</span><span class="aw-track-count">${module.objectives.length}</span><span class="aw-chevron">›</span>`;
      const children = document.createElement('div'); children.className = 'aw-track-children';
      module.objectives.forEach((objective, index) => {
        const ob = document.createElement('button'); ob.type = 'button'; ob.className = 'aw-objective-button'; ob.dataset.objective = objective.id;
        ob.innerHTML = `<span class="aw-objective-dot"></span><span>${esc(objective.title)}</span>`;
        ob.addEventListener('click', () => {
          tree.querySelectorAll('.aw-objective-button').forEach(x => x.classList.remove('is-active'));
          ob.classList.add('is-active'); showObjective(module, objective, index);
        });
        children.appendChild(ob);
      });
      button.addEventListener('click', () => {
        const opening = !group.classList.contains('is-open');
        tree.querySelectorAll('.aw-track-group').forEach(x => { x.classList.remove('is-open'); x.querySelector('.aw-track-button').setAttribute('aria-expanded', 'false'); });
        if (opening) { group.classList.add('is-open'); button.setAttribute('aria-expanded', 'true'); showModule(module); }
      });
      group.append(button, children); tree.appendChild(group);
    });
  }
  function saveCurrentNote() {
    if (!activeId) return;
    notes[activeId] = $('#aw-writing', host()).innerText; saveNotes();
  }
  function showModule(module) {
    saveCurrentNote(); activeModule = module; activeId = null;
    $('#aw-topic-meta', host()).textContent = `TRACK ${module.number} / AWS CURRICULUM`;
    $('#aw-topic-title', host()).textContent = module.title;
    $('#aw-topic-description', host()).textContent = module.description;
    $('#aw-objectives', host()).hidden = true; $('#aw-writing', host()).innerText = '';
    const link = $('#aw-edit-markdown', host()); link.href = REPO; link.textContent = 'Open AWS curriculum repository ↗';
  }
  function showObjective(module, objective, index) {
    saveCurrentNote(); activeModule = module; activeId = objective.id;
    $('#aw-topic-meta', host()).textContent = `TRACK ${module.number} / OBJECTIVE ${index + 1}`;
    $('#aw-topic-title', host()).textContent = objective.title;
    $('#aw-topic-description', host()).textContent = module.title;
    $('#aw-objective-list', host()).innerHTML = `<li>${esc(objective.title)}</li>`;
    $('#aw-objectives', host()).hidden = false;
    $('#aw-writing', host()).innerText = notes[objective.id] || '';
    const link = $('#aw-edit-markdown', host()); link.href = EDIT_ROOT + objective.markdownPath; link.textContent = 'Edit this Markdown in github.dev ↗';
  }
  function setActive(on) { document.body.classList.toggle('aws-workspace-active', on); }
  function back() {
    saveCurrentNote(); setActive(false);
    const h = host(); h?.classList.add('hidden'); if (h) h.innerHTML = '';
    $('#dashboardView')?.classList.remove('hidden'); $('#heroBanner')?.classList.remove('hidden');
    if (location.hash !== '#dashboard') history.replaceState(null, '', '#dashboard');
    document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === 'dashboard'));
  }
  async function open() {
    try {
      setActive(true); ensureStyles(); await loadData();
      const h = host(); if (!h) throw new Error('Command Center content container #contentView was not found.');
      h.classList.remove('hidden'); $('#dashboardView')?.classList.add('hidden'); $('#heroBanner')?.classList.add('hidden');
      h.innerHTML = shell(); renderTree();
      $('#aw-writing', h).addEventListener('input', saveCurrentNote); $('#aw-writing', h).addEventListener('blur', saveCurrentNote);
      $('.aw-back', h).addEventListener('click', back);
      if (location.hash !== '#roadmap/aws') history.replaceState(null, '', '#roadmap/aws');
      document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === 'roadmaps'));
    } catch (error) {
      const h = host(); if (h) h.innerHTML = `<div class="aw-error"><strong>AWS curriculum could not be opened.</strong><p>${esc(error.message)}</p></div>`;
      setActive(false);
    }
  }
  const previous = window.openTechnology;
  window.openTechnology = function (id) { if (id === 'aws') { open(); return; } if (typeof previous === 'function') return previous(id); };
  window.openAWSLearningWorkspace = open;
  window.addEventListener('hashchange', () => { if (location.hash === '#roadmap/aws') open(); else if (document.body.classList.contains('aws-workspace-active')) setActive(false); });
})();
