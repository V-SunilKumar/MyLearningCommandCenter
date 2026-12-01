/* MongoDB DBA learning workspace */
(() => {
  'use strict';
  const DATA_URL = 'data/roadmaps/mongodb-curriculum.json';
  const NOTES_KEY = 'mlcc.mongodb.notes.v1';
  const EDIT_ROOT = 'https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/mongodb/';
  let curriculum = null, activeTopic = null, notes = {};
  try { notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (_) {}
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const host = () => document.querySelector('#contentView');
  const setActive = on => document.body.classList.toggle('mongodb-learning-active', on);
  async function load() {
    if (curriculum) return curriculum;
    const r = await fetch(DATA_URL, {cache:'no-cache'});
    if (!r.ok) throw new Error(`Unable to load MongoDB curriculum (${r.status}).`);
    const data = await r.json();
    if (!Array.isArray(data.modules) || data.modules.length !== 15) throw new Error('MongoDB curriculum validation failed: expected 15 modules.');
    curriculum = data; return data;
  }
  function shell() {
    return `<section class="mongodb-fresh" aria-label="MongoDB DBA learning workspace">
      <header class="mg-header"><div><div class="mg-eyebrow">DATABASE ADMINISTRATION LEARNING PATH</div><h1>MongoDB DBA</h1><p>Architecture · Administration · High Availability · Performance</p></div><button class="mg-back" type="button">← Dashboard</button></header>
      <div class="mg-main"><aside class="mg-sidebar"><h2>LEARNING TRACKS <span>15</span></h2><p class="mg-hint">Select a track, then open a topic</p><div class="mg-tree"></div></aside>
      <main class="mg-notes"><div class="mg-empty"><span>MongoDB DBA</span><h2>Learning Notes</h2><p>Select a topic from the learning tracks to begin.</p></div></main></div></section>`;
  }
  function renderTree() {
    const tree = host().querySelector('.mg-tree');
    tree.innerHTML = curriculum.modules.map(m => `<section class="mg-track"><button class="mg-track-button" type="button" aria-expanded="false"><span class="mg-num">${m.number}</span><span>${esc(m.title)}</span><span>›</span></button><div class="mg-topic-list">${m.topics.map(t=>`<button class="mg-topic" type="button" data-module="${m.number}" data-topic="${esc(t.id)}">${esc(t.title)}</button>`).join('')}</div></section>`).join('');
    tree.addEventListener('click', e => {
      const track=e.target.closest('.mg-track-button');
      if(track){const section=track.closest('.mg-track');section.classList.toggle('open');track.setAttribute('aria-expanded',section.classList.contains('open'));return;}
      const topic=e.target.closest('.mg-topic'); if(topic) openTopic(topic.dataset.module,topic.dataset.topic);
    });
  }
  function openTopic(moduleNo, id) {
    const m=curriculum.modules.find(x=>x.number===moduleNo), t=m?.topics.find(x=>x.id===id); if(!t)return;
    activeTopic=t;
    host().querySelectorAll('.mg-topic').forEach(b=>b.classList.toggle('active',b.dataset.topic===id));
    const key=`${moduleNo}|${id}`;
    const rel=t.file;
    host().querySelector('.mg-notes').innerHTML=`<div class="mg-meta">TRACK ${moduleNo} · ${esc(m.title)}</div><h2 class="mg-topic-title">${esc(t.title)}</h2><p class="mg-topic-description">MongoDB DBA curriculum · ${esc(t.number)}</p><hr class="mg-divider"><textarea class="mg-writing" aria-label="Learning notes" placeholder="Write your learning notes here...">${esc(notes[key]||'')}</textarea><div class="mg-footer"><a href="${EDIT_ROOT}${rel.split('/').map(encodeURIComponent).join('/')}" target="_blank" rel="noopener">Edit this Markdown in GitHub.dev ↗</a></div>`;
    const editor=host().querySelector('.mg-writing');
    editor.addEventListener('input',()=>{notes[key]=editor.value;try{localStorage.setItem(NOTES_KEY,JSON.stringify(notes));}catch(_){}});
  }
  async function open() {
    setActive(true);
    const h=host(); if(!h) throw new Error('Command Center content container #contentView was not found.');
    h.classList.remove('hidden'); document.querySelector('#dashboardView')?.classList.add('hidden'); document.querySelector('#heroBanner')?.classList.add('hidden');
    h.innerHTML=shell();
    try { await load(); renderTree(); h.querySelector('.mg-back').addEventListener('click',back); }
    catch(e){h.innerHTML=`<section class="mongodb-fresh"><div class="mg-error"><strong>MongoDB curriculum could not be opened.</strong><p>${esc(e.message)}</p></div></section>`;}
  }
  function back(){setActive(false);host()?.classList.add('hidden');document.querySelector('#dashboardView')?.classList.remove('hidden');document.querySelector('#heroBanner')?.classList.remove('hidden');if(location.hash!=='#dashboard')history.replaceState(null,'','#dashboard');document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='dashboard'));}
  window.openMongoDBLearning = open;
  // Capture-phase interception is intentional: it does not depend on competing openTechnology wrappers.
  document.addEventListener('click', e => {
    const card=e.target.closest('.technology-card[data-tech="mongodb"]');
    if(!card)return;
    e.preventDefault(); e.stopImmediatePropagation();
    history.replaceState(null,'','#roadmap/mongodb');
    open();
  }, true);
  window.addEventListener('hashchange',()=>{if(location.hash==='#roadmap/mongodb')open();else if(document.body.classList.contains('mongodb-learning-active'))setActive(false);});
  if(location.hash==='#roadmap/mongodb') open();
})();