/* Fresh PostgreSQL Curriculum — two-panel learning workspace */
(() => {
  'use strict';
  const DATA_URL = 'data/roadmaps/postgresql-curriculum.json';
  const NOTES_KEY = 'mlcc.postgresql.notes.v2';
  const GITHUB_EDIT_ROOT = 'https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/postgresql/';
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
    if (!response.ok) throw new Error(`Unable to load PostgreSQL curriculum (${response.status}).`);
    curriculum = await response.json();
    if (!Array.isArray(curriculum.modules) || curriculum.modules.length !== 5) {
      throw new Error('PostgreSQL curriculum validation failed: expected 5 learning modules.');
    }
    return curriculum;
  }
  function host() { return document.querySelector('#contentView'); }

  function shellMarkup() {
    return `
      <section class="postgresql-fresh" aria-label="PostgreSQL Database Administrator Curriculum">
        <header class="pg-header">
          <div class="pg-brand">
            <span class="pg-postgresql-mark" aria-hidden="true">PG</span>
            <div>
              <div class="pg-eyebrow">POSTGRESQL DATABASE LEARNING PATH</div>
              <h1>PostgreSQL Database Administrator Curriculum</h1>
              <p>PostgreSQL 17 · Administration · Security · Backup & Recovery · High Availability · Cloud Migration</p>
            </div>
          </div>
          <div class="pg-actions">
            <a class="pg-action pg-resource" href="https://github.com/V-SunilKumar/MyLearningCommandCenter" target="_blank" rel="noopener">GitHub Resource ↗</a>
            <button class="pg-action pg-back" type="button">← Command Center</button>
          </div>
        </header>
        <div class="pg-path-banner">A practical PostgreSQL 17 DBA learning path — administration, security, backup and recovery, high availability, performance, AWS RDS and Oracle migration.</div>
        <div class="pg-main">
          <aside class="pg-sidebar">
            <div class="pg-sidebar-title">LEARNING MODULES <span>5</span></div>
            <div class="pg-sidebar-hint">Expand a track and choose a topic.</div>
            <nav class="pg-tree" aria-label="PostgreSQL learning tracks"></nav>
          </aside>
          <main class="pg-notes-panel">
            <div class="pg-topic-meta" id="pg-topic-meta">POSTGRESQL DBA CURRICULUM</div>
            <h2 class="pg-topic-title" id="pg-topic-title">Choose a learning track</h2>
            <p class="pg-topic-description" id="pg-topic-description">Select a topic from the Learning Tracks panel. Available source objectives will appear here.</p>
            <section class="pg-objectives" id="pg-objectives" hidden>
              <div class="pg-objectives-title">✦ WHAT YOU’LL EXPLORE IN THIS LESSON</div>
              <ul id="pg-objective-list"></ul>
            </section>
            <hr class="pg-divider" id="pg-divider">
            <div class="pg-writing" id="pg-writing" contenteditable="true" role="textbox" aria-label="Personal learning notes" aria-multiline="true" spellcheck="true"></div>
            <p class="pg-edit-row"><a id="pg-edit-markdown" class="pg-edit-link" href="#" target="_blank" rel="noopener">Edit this Markdown in github.dev ↗</a></p>
          </main>
        </div>
      </section>`;
  }

  function renderTree() {
    const tree = host().querySelector('.pg-tree');
    tree.innerHTML = '';
    curriculum.modules.forEach(module => {
      const group = document.createElement('section');
      group.className = 'pg-track-group';
      const trackButton = document.createElement('button');
      trackButton.type = 'button';
      trackButton.className = 'pg-track-button';
      trackButton.setAttribute('aria-expanded', 'false');
      trackButton.innerHTML = `<span class="pg-track-number">${esc(module.number)}</span><span class="pg-track-name">${esc(module.title)}</span><span class="pg-chevron">›</span>`;
      const children = document.createElement('div');
      children.className = 'pg-track-children';

      if (module.number === '08') {
        module.technologies.forEach(technology => {
          const techGroup = document.createElement('section');
          techGroup.className = 'pg-tech-group';
          const techButton = document.createElement('button');
          techButton.type = 'button';
          techButton.className = 'pg-tech-button';
          techButton.setAttribute('aria-expanded', 'false');
          techButton.innerHTML = `<span class="pg-tech-number">${esc(technology.number)}</span><span>${esc(technology.title)}</span><span class="pg-chevron">›</span>`;
          const topicList = document.createElement('div');
          topicList.className = 'pg-topic-list';
          technology.topics.forEach(topic => topicList.appendChild(makeTopicButton(module, topic, technology)));
          techButton.addEventListener('click', () => {
            const opening = !techGroup.classList.contains('is-open');
            children.querySelectorAll('.pg-tech-group').forEach(item => {
              item.classList.remove('is-open');
              item.querySelector('.pg-tech-button').setAttribute('aria-expanded', 'false');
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
        tree.querySelectorAll('.pg-track-group').forEach(item => {
          item.classList.remove('is-open');
          item.querySelector('.pg-track-button').setAttribute('aria-expanded', 'false');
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
    button.className = 'pg-topic-button';
    const prefix = topic.number ? `${topic.number} · ` : '';
    button.textContent = `${prefix}${topic.title}`;
    button.addEventListener('click', () => {
      host().querySelectorAll('.pg-topic-button').forEach(item => item.classList.remove('is-active'));
      button.classList.add('is-active');
      const key = noteKey(module.number, topic.id, technology?.number || '');
      showTopic(module, topic, technology, key);
    });
    return button;
  }

  function showTopic(module, topic, technology, key) {
    const editor = host().querySelector('#pg-writing');
    if (activeTopicKey !== null) {
      notes[activeTopicKey] = editor.innerText;
      saveNotes();
    }
    activeTopicKey = key;
    editor.innerText = notes[key] || '';
    const editLink = host().querySelector('#pg-edit-markdown');
    if (topic.file) {
      editLink.href = GITHUB_EDIT_ROOT + topic.file.split('/').map(encodeURIComponent).join('/');
      editLink.hidden = false;
    } else {
      editLink.removeAttribute('href');
      editLink.hidden = true;
    }

    const title = technology ? `${technology.title} · ${topic.title}` : topic.title;
    host().querySelector('#pg-topic-meta').textContent =
      technology ? `TRACK ${module.number}  /  ${technology.number}  /  ${technology.title.toUpperCase()}` :
      `TRACK ${module.number}  /  ${module.title.toUpperCase()}`;
    host().querySelector('#pg-topic-title').textContent = title;
    host().querySelector('#pg-topic-description').textContent = '';
    const panel = host().querySelector('#pg-objectives');
    const list = host().querySelector('#pg-objective-list');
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
    host().querySelector('#pg-divider').hidden = false;
  }

  function bindEditor() {
    const editor = host().querySelector('#pg-writing');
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

  function setPostgreSQLActive(on) { document.body.classList.toggle('postgresql-learning-active', on); }

  function backToDashboard() {
    setPostgreSQLActive(false);
    const currentHost = host();
    currentHost?.classList.add('hidden');
    document.querySelector('#dashboardView')?.classList.remove('hidden');
    document.querySelector('#heroBanner')?.classList.remove('hidden');
    if (location.hash !== '#dashboard') history.replaceState(null, '', '#dashboard');
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === 'dashboard'));
  }

  window.openPostgreSQLLearning = async function openPostgreSQLLearning() {
    try {
      setPostgreSQLActive(true);
      await loadCurriculum();
      const currentHost = host();
      if (!currentHost) throw new Error('Command Center content container #contentView was not found.');
      currentHost.classList.remove('hidden');
      document.querySelector('#dashboardView')?.classList.add('hidden');
      document.querySelector('#heroBanner')?.classList.add('hidden');
      currentHost.innerHTML = shellMarkup();
      renderTree();
      bindEditor();
      currentHost.querySelector('.pg-back').addEventListener('click', backToDashboard);
      if (location.hash !== '#roadmap/postgresql') history.replaceState(null, '', '#roadmap/postgresql');
      document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === 'roadmaps'));
    } catch (error) {
      const currentHost = host();
      if (currentHost) currentHost.innerHTML = `<div class="pg-error"><strong>PostgreSQL curriculum could not be opened.</strong><p>${esc(error.message)}</p></div>`;
      else alert(error.message);
    }
  };

  // Integrate with this repository's actual dashboard router.
  // dashboard.js calls openTechnology(id) for every technology card.
  const originalOpenTechnology = window.openTechnology;
  if (typeof originalOpenTechnology === 'function') {
    window.openTechnology = function (id) {
      if (id === 'postgresql') {
        window.openPostgreSQLLearning();
        return;
      }
      return originalOpenTechnology(id);
    };
  }

  window.addEventListener('hashchange', () => {
    if (location.hash === '#roadmap/postgresql' && typeof window.openPostgreSQLLearning === 'function') {
      window.openPostgreSQLLearning();
    } else if (document.body.classList.contains('postgresql-learning-active')) {
      setPostgreSQLActive(false);
    }
  });
})();
