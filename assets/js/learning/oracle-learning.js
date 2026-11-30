/* Fresh Oracle Curriculum — two-panel learning workspace */
(() => {
  'use strict';
  const DATA_URL = 'data/roadmaps/oracle-curriculum.json';
  const NOTES_KEY = 'mlcc.oracle.notes.v2';
  const GITHUB_EDIT_ROOT = 'https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/oracle/';
  let curriculum = null;
  let activeTopicKey = null;
  let notes = loadNotes();

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[ch]);

  function loadNotes() {
    try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); }
    catch (_) { return {}; }
  }
  function saveNotes() {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); }
    catch (_) { /* Browser storage may be disabled; editing remains available in the current view. */ }
  }
  function noteKey(moduleNo, topicId, technologyNo='') {
    return `track-${moduleNo}|tech-${technologyNo}|topic-${topicId}`;
  }
  async function loadCurriculum() {
    if (curriculum) return curriculum;
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load Oracle curriculum (${response.status}).`);
    curriculum = await response.json();
    if (!Array.isArray(curriculum.modules) || curriculum.modules.length !== 22) {
      throw new Error('Oracle curriculum validation failed: expected 22 learning tracks.');
    }
    return curriculum;
  }
  function host() { return document.querySelector('#contentView'); }

  function shellMarkup() {
    return `
      <section class="oracle-fresh" aria-label="Oracle Database Administrator Curriculum">
        <header class="of-header">
          <div class="of-brand">
            <span class="of-oracle-mark" aria-hidden="true">O</span>
            <div>
              <div class="of-eyebrow">ORACLE DATABASE LEARNING PATH</div>
              <h1>Oracle Database Administrator Curriculum</h1>
              <p>Enterprise DBA · RAC · ASM · Exadata · Performance · OCI · AI Database 26ai</p>
            </div>
          </div>
          <div class="of-actions">
            <a class="of-action of-resource" href="https://github.com/V-SunilKumar/MyLearningCommandCenter" target="_blank" rel="noopener">GitHub Resource ↗</a>
            <button class="of-action of-back" type="button">← Command Center</button>
          </div>
        </header>
        <div class="of-path-banner">A complete Oracle DBA learning journey — from SQL and database architecture to replication, high availability, Exadata, performance engineering, OCI, AI workloads and automation.</div>
        <div class="of-main">
          <aside class="of-sidebar">
            <div class="of-sidebar-title">LEARNING TRACKS <span>21</span></div>
            <div class="of-sidebar-hint">Expand a track and choose a topic.</div>
            <nav class="of-tree" aria-label="Oracle learning tracks"></nav>
          </aside>
          <main class="of-notes-panel">
            <div class="of-topic-meta" id="of-topic-meta">ORACLE DBA CURRICULUM</div>
            <h2 class="of-topic-title" id="of-topic-title">Choose a learning track</h2>
            <p class="of-topic-description" id="of-topic-description">Select a topic from the Learning Tracks panel. Available source objectives will appear here.</p>
            <section class="of-objectives" id="of-objectives" hidden>
              <div class="of-objectives-title">✦ WHAT YOU’LL EXPLORE IN THIS LESSON</div>
              <ul id="of-objective-list"></ul>
            </section>
            <hr class="of-divider" id="of-divider">
            <div class="of-writing" id="of-writing" contenteditable="true" role="textbox" aria-label="Personal learning notes" aria-multiline="true" spellcheck="true"></div>
            <p class="of-edit-row"><a id="of-edit-markdown" class="of-edit-link" href="#" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a></p>
          </main>
        </div>
      </section>`;
  }

  function renderTree() {
    const tree = host().querySelector('.of-tree');
    tree.innerHTML = '';
    curriculum.modules.forEach(module => {
      const group = document.createElement('section');
      group.className = 'of-track-group';
      const trackButton = document.createElement('button');
      trackButton.type = 'button';
      trackButton.className = 'of-track-button';
      trackButton.setAttribute('aria-expanded', 'false');
      trackButton.innerHTML = `<span class="of-track-number">${esc(module.number)}</span><span class="of-track-name">${esc(module.title)}</span><span class="of-chevron">›</span>`;
      const children = document.createElement('div');
      children.className = 'of-track-children';

      if (module.number === '08') {
        module.technologies.forEach(technology => {
          const techGroup = document.createElement('section');
          techGroup.className = 'of-tech-group';
          const techButton = document.createElement('button');
          techButton.type = 'button';
          techButton.className = 'of-tech-button';
          techButton.setAttribute('aria-expanded', 'false');
          techButton.innerHTML = `<span class="of-tech-number">${esc(technology.number)}</span><span>${esc(technology.title)}</span><span class="of-chevron">›</span>`;
          const topicList = document.createElement('div');
          topicList.className = 'of-topic-list';
          technology.topics.forEach(topic => topicList.appendChild(makeTopicButton(module, topic, technology)));
          techButton.addEventListener('click', () => {
            const opening = !techGroup.classList.contains('is-open');
            children.querySelectorAll('.of-tech-group').forEach(item => {
              item.classList.remove('is-open');
              item.querySelector('.of-tech-button').setAttribute('aria-expanded', 'false');
            });
            if (opening) {
              techGroup.classList.add('is-open');
              techButton.setAttribute('aria-expanded', 'true');
            }
          });
          techGroup.append(techButton, topicList);
          children.appendChild(techGroup);
        });
      } else {
        module.topics.forEach(topic => children.appendChild(makeTopicButton(module, topic)));
      }

      trackButton.addEventListener('click', () => {
        const opening = !group.classList.contains('is-open');
        tree.querySelectorAll('.of-track-group').forEach(item => {
          item.classList.remove('is-open');
          item.querySelector('.of-track-button').setAttribute('aria-expanded', 'false');
        });
        if (opening) {
          group.classList.add('is-open');
          trackButton.setAttribute('aria-expanded', 'true');
        }
      });
      group.append(trackButton, children);
      tree.appendChild(group);
    });
  }

  function makeTopicButton(module, topic, technology=null) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'of-topic-button';
    const prefix = topic.number ? `${topic.number} · ` : '';
    button.textContent = `${prefix}${topic.title}`;
    button.addEventListener('click', () => {
      host().querySelectorAll('.of-topic-button').forEach(item => item.classList.remove('is-active'));
      button.classList.add('is-active');
      const key = noteKey(module.number, topic.id, technology?.number || '');
      showTopic(module, topic, technology, key);
    });
    return button;
  }

  function showTopic(module, topic, technology, key) {
    const editor = host().querySelector('#of-writing');
    if (activeTopicKey !== null) {
      notes[activeTopicKey] = editor.innerText;
      saveNotes();
    }
    activeTopicKey = key;
    editor.innerText = notes[key] || '';
    const editLink = host().querySelector('#of-edit-markdown');
    if (topic.file) {
      editLink.href = GITHUB_EDIT_ROOT + topic.file.split('/').map(encodeURIComponent).join('/');
      editLink.hidden = false;
    } else {
      editLink.removeAttribute('href');
      editLink.hidden = true;
    }

    const title = technology ? `${technology.title} · ${topic.title}` : topic.title;
    host().querySelector('#of-topic-meta').textContent =
      technology ? `TRACK ${module.number}  /  ${technology.number}  /  ${technology.title.toUpperCase()}` :
      `TRACK ${module.number}  /  ${module.title.toUpperCase()}`;
    host().querySelector('#of-topic-title').textContent = title;
    host().querySelector('#of-topic-description').textContent = '';
    const panel = host().querySelector('#of-objectives');
    const list = host().querySelector('#of-objective-list');
    list.innerHTML = '';
    if (Array.isArray(topic.items) && topic.items.length) {
      topic.items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
      panel.hidden = false;
    } else {
      panel.hidden = true;
    }
    host().querySelector('#of-divider').hidden = false;
  }

  function bindEditor() {
    const editor = host().querySelector('#of-writing');
    editor.addEventListener('input', () => {
      if (activeTopicKey !== null) {
        notes[activeTopicKey] = editor.innerText;
        saveNotes();
      }
    });
    editor.addEventListener('blur', () => {
      if (activeTopicKey !== null) {
        notes[activeTopicKey] = editor.innerText;
        saveNotes();
      }
    });
  }

  function setOracleActive(on) { document.body.classList.toggle('oracle-learning-active', on); }

  function backToDashboard() {
    setOracleActive(false);
    const currentHost = host();
    currentHost?.classList.add('hidden');
    document.querySelector('#dashboardView')?.classList.remove('hidden');
    document.querySelector('#heroBanner')?.classList.remove('hidden');
    if (location.hash !== '#dashboard') history.replaceState(null, '', '#dashboard');
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === 'dashboard'));
  }

  window.openOracleLearning = async function openOracleLearning() {
    try {
      setOracleActive(true);
      await loadCurriculum();
      const currentHost = host();
      if (!currentHost) throw new Error('Command Center content container #contentView was not found.');
      currentHost.classList.remove('hidden');
      document.querySelector('#dashboardView')?.classList.add('hidden');
      document.querySelector('#heroBanner')?.classList.add('hidden');
      currentHost.innerHTML = shellMarkup();
      renderTree();
      bindEditor();
      currentHost.querySelector('.of-back').addEventListener('click', backToDashboard);
      if (location.hash !== '#roadmap/oracle') history.replaceState(null, '', '#roadmap/oracle');
      document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === 'roadmaps'));
    } catch (error) {
      const currentHost = host();
      if (currentHost) currentHost.innerHTML = `<div class="of-error"><strong>Oracle curriculum could not be opened.</strong><p>${esc(error.message)}</p></div>`;
      else alert(error.message);
    }
  };

  // Integrate with this repository's actual dashboard router.
  // dashboard.js calls openTechnology(id) for every technology card.
  const originalOpenTechnology = window.openTechnology;
  if (typeof originalOpenTechnology === 'function') {
    window.openTechnology = function (id) {
      if (id === 'oracle') {
        window.openOracleLearning();
        return;
      }
      return originalOpenTechnology(id);
    };
  }

  window.addEventListener('hashchange', () => {
    if (location.hash === '#roadmap/oracle' && typeof window.openOracleLearning === 'function') {
      window.openOracleLearning();
    } else if (document.body.classList.contains('oracle-learning-active')) {
      setOracleActive(false);
    }
  });
})();
