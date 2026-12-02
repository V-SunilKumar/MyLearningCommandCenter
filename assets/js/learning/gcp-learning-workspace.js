/* Google Cloud Learning Workspace — full-screen two-panel learning interface */
(() => {
  'use strict';
  const DATA_URL = 'data/roadmaps/gcp-curriculum.json';
  const NOTES_KEY = 'mlcc.gcp.workspace.notes.v1';
  const REPO = 'https://github.com/V-SunilKumar/MyLearningCommandCenter';
  const EDIT_ROOT = 'https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/gcp/';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let curriculum = null, notes = loadNotes(), activeId = null, activeModule = null;

  function loadNotes() { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (_) { return {}; } }
  function saveNotes() { try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch (_) {} }
  function allObjectives() { return curriculum.modules.flatMap(m => m.objectives); }
  function ensureStyles() {
    if ($('#gcp-workspace-css')) return;
    const link = document.createElement('link'); link.id = 'gcp-workspace-css'; link.rel = 'stylesheet';
    link.href = 'assets/css/learning/gcp-learning-workspace.css?v=1.0'; document.head.appendChild(link);
  }
  async function loadData() {
    if (curriculum) return curriculum;
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load Google Cloud curriculum (${response.status}).`);
    const data = await response.json();
    const total = (data.modules || []).reduce((n, m) => n + (m.objectives || []).length, 0);
    if (data.modules?.length !== 24 || total !== 337) throw new Error(`Google Cloud curriculum validation failed: expected 24 tracks and 337 objectives; found ${data.modules?.length} tracks and ${total} objectives.`);
    curriculum = data; return data;
  }
  function shell() {
    const total = allObjectives().length;
    return `<section class="gcp-workspace" aria-label="Google Cloud learning workspace">
      <header class="kw-header">
        <div class="kw-brand">
          <div class="kw-logo" aria-label="Google Cloud"><span>G</span></div>
          <div class="kw-brand-copy"><div class="kw-eyebrow">Google Cloud LEARNING PATH</div><h1>Google Cloud Platform</h1><p>Cloud Administration · Solutions Architecture &nbsp; | &nbsp; 24 Learning Tracks</p></div>
        </div>
        <div class="kw-actions"><a class="kw-action kw-resource" href="${REPO}" target="_blank" rel="noopener">GitHub Resource ↗</a><button class="kw-action kw-back" type="button">← Command Center</button></div>
      </header>
      <div class="kw-banner">Google Cloud Platform learning path — curriculum organized into 24 learning tracks and ${total} source objectives.<span class="kw-cloud" aria-hidden="true"></span></div>
      <div class="kw-main">
        <aside class="kw-sidebar">
          <div class="kw-sidebar-title">LEARNING TRACKS <span>24</span></div>
          <div class="kw-sidebar-hint">Expand a track and choose a learning objective.</div>
          <div class="kw-progress"><span>0 / ${total} completed</span><div class="kw-progress-track"><i></i></div></div>
          <nav class="kw-tree" aria-label="Google Cloud learning tracks"></nav>
        </aside>
        <main class="kw-panel">
          <div class="kw-topic-meta" id="kw-topic-meta">GOOGLE CLOUD CURRICULUM</div>
          <h2 class="kw-topic-title" id="kw-topic-title">Choose a learning track</h2>
          <p class="kw-topic-description" id="kw-topic-description">Select a module from Learning Tracks, then choose an objective to open your learning workspace.</p>
          <section class="kw-objectives" id="kw-objectives" hidden><div class="kw-objectives-title">✦ LEARNING OBJECTIVE</div><ul id="kw-objective-list"></ul></section>
          <hr class="kw-divider" id="kw-divider">
          <div class="kw-writing" id="kw-writing" contenteditable="true" role="textbox" aria-label="Personal GCP learning notes" aria-multiline="true" spellcheck="true"></div>
          <p class="kw-edit-row"><a id="kw-edit-markdown" href="${REPO}" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a></p>
        </main>
      </div>
    </section>`;
  }
  function host() { return $('#contentView'); }
  function renderTree() {
    const tree = $('.kw-tree', host()); tree.innerHTML = '';
    curriculum.modules.forEach(module => {
      const group = document.createElement('section'); group.className = 'kw-track-group';
      const button = document.createElement('button'); button.type = 'button'; button.className = 'kw-track-button'; button.setAttribute('aria-expanded', 'false');
      button.innerHTML = `<span class="kw-track-number">${esc(module.number)}</span><span class="kw-track-name">${esc(module.title)}</span><span class="kw-track-count">${module.objectives.length}</span><span class="kw-chevron">›</span>`;
      const children = document.createElement('div'); children.className = 'kw-track-children';
      module.objectives.forEach((objective, index) => {
        const ob = document.createElement('button'); ob.type = 'button'; ob.className = 'kw-objective-button'; ob.dataset.objective = objective.id;
        ob.innerHTML = `<span class="kw-objective-dot"></span><span>${esc(objective.title)}</span>`;
        ob.addEventListener('click', () => {
          tree.querySelectorAll('.kw-objective-button').forEach(x => x.classList.remove('is-active'));
          ob.classList.add('is-active'); showObjective(module, objective, index);
        });
        children.appendChild(ob);
      });
      button.addEventListener('click', () => {
        const opening = !group.classList.contains('is-open');
        tree.querySelectorAll('.kw-track-group').forEach(x => { x.classList.remove('is-open'); x.querySelector('.kw-track-button').setAttribute('aria-expanded', 'false'); });
        if (opening) { group.classList.add('is-open'); button.setAttribute('aria-expanded', 'true'); showModule(module); }
      });
      group.append(button, children); tree.appendChild(group);
    });
  }
  function saveCurrentNote() {
    if (!activeId) return;
    notes[activeId] = $('#kw-writing', host()).innerText; saveNotes();
  }
  function showModule(module) {
    saveCurrentNote(); activeModule = module; activeId = null;
    $('#kw-topic-meta', host()).textContent = `TRACK ${module.number} / GOOGLE CLOUD CURRICULUM`;
    $('#kw-topic-title', host()).textContent = module.title;
    $('#kw-topic-description', host()).textContent = module.description;
    $('#kw-objectives', host()).hidden = true; $('#kw-writing', host()).innerText = '';
    const link = $('#kw-edit-markdown', host()); link.href = REPO; link.textContent = 'Open GCP curriculum repository ↗';
  }
  function showObjective(module, objective, index) {
    saveCurrentNote(); activeModule = module; activeId = objective.id;
    $('#kw-topic-meta', host()).textContent = `TRACK ${module.number} / OBJECTIVE ${index + 1}`;
    $('#kw-topic-title', host()).textContent = objective.title;
    $('#kw-topic-description', host()).textContent = module.title;
    $('#kw-objective-list', host()).innerHTML = `<li>${esc(objective.title)}</li>`;
    $('#kw-objectives', host()).hidden = false;
    $('#kw-writing', host()).innerText = notes[objective.id] || '';
    const link = $('#kw-edit-markdown', host()); link.href = EDIT_ROOT + objective.markdownPath; link.textContent = 'Edit this Markdown in github.dev ↗';
  }
  function setActive(on) { document.body.classList.toggle('gcp-workspace-active', on); }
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
      $('#kw-writing', h).addEventListener('input', saveCurrentNote); $('#kw-writing', h).addEventListener('blur', saveCurrentNote);
      $('.kw-back', h).addEventListener('click', back);
      if (location.hash !== '#roadmap/gcp') history.replaceState(null, '', '#roadmap/gcp');
      document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.page === 'roadmaps'));
    } catch (error) {
      const h = host(); if (h) h.innerHTML = `<div class="kw-error"><strong>Google Cloud curriculum could not be opened.</strong><p>${esc(error.message)}</p></div>`;
      setActive(false);
    }
  }
  // Public entry point called directly by the dashboard router.
  window.openGCPLearningWorkspace = open;
  // Keep compatibility with dashboards that dispatch through openTechnology.
  const previous = window.openTechnology;
  window.openTechnology = function (id) {
    if (id === 'gcp') { open(); return; }
    if (typeof previous === 'function') return previous(id);
  };
  window.addEventListener('hashchange', () => { if (location.hash === '#roadmap/gcp') open(); else if (document.body.classList.contains('gcp-workspace-active')) setActive(false); });
})();
