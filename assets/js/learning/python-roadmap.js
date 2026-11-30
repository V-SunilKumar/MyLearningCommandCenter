/* Python Roadmap - isolated learning module for My Learning Command Center. */
(() => {
  "use strict";

  const NAV_URL = "content/python/navigation.json";
  const CONTENT_ROOT = "content/python/";
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = value => String(value ?? "").replace(/[&<>\"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[ch]));

  let navigation = null;
  let expandedModules = new Set();
  let selectedTopicId = null;
  let filterText = "";
  let loadSequence = 0;

  function allTopics() {
    return navigation ? navigation.modules.flatMap(module =>
      module.topics.map(topic => ({ ...topic, module }))
    ) : [];
  }

  function setPageActive(active) {
    document.body.classList.toggle("python-roadmap-active", active);
  }

  function renderShell() {
    const dashboard = $("#dashboardView");
    const hero = $("#heroBanner");
    const view = $("#contentView");
    if (!dashboard || !hero || !view) return false;

    dashboard.classList.add("hidden");
    hero.classList.add("hidden");
    view.classList.remove("hidden");
    view.classList.add("python-roadmap-view");
    view.innerHTML = `
      <div class="python-roadmap">
        <div class="python-toolbar">
          <a href="https://github.com/V-SunilKumar/MyLearningCommandCenter" target="_blank" rel="noopener noreferrer">GitHub source</a>
          <a href="#dashboard">← Command Center</a>
        </div>
        <aside class="python-sidebar" aria-label="Python syllabus">
          <div class="python-sidebar-header">
            <div class="python-kicker">Python Learning Roadmap</div>
            <h2>Contents</h2>
            <div class="python-sidebar-count" id="pythonCount"></div>
            <label class="python-search-label" for="pythonFilter">Find a subtopic</label>
            <input class="python-filter" id="pythonFilter" type="search" autocomplete="off" placeholder="Search syllabus">
          </div>
          <nav class="python-navigation" id="pythonNavigation" aria-label="Python modules"></nav>
        </aside>
        <main class="python-notes-panel">
          <div class="python-notes-header">
            <div class="python-kicker">Python Learning Roadmap</div>
            <h1>Notes</h1>
          </div>
          <div class="python-notes-content" id="pythonNotesContent" aria-live="polite"></div>
          <div class="python-notes-footer" id="pythonNotesFooter"></div>
        </main>
      </div>`;

    $("#pythonFilter").addEventListener("input", event => {
      filterText = event.target.value.trim().toLocaleLowerCase();
      renderNavigation();
    });
    return true;
  }

  function renderNavigation() {
    if (!navigation) return;
    const topicCount = allTopics().length;
    $("#pythonCount").textContent = `${navigation.modules.length} modules, ${topicCount} subtopics`;

    $("#pythonNavigation").innerHTML = navigation.modules.map(module => {
      const moduleMatches = module.title.toLocaleLowerCase().includes(filterText);
      const visibleTopics = module.topics.filter(topic =>
        !filterText || moduleMatches || topic.title.toLocaleLowerCase().includes(filterText) ||
        (topic.section && topic.section.toLocaleLowerCase().includes(filterText))
      );
      if (filterText && !visibleTopics.length) return "";
      const isExpanded = Boolean(filterText) || expandedModules.has(module.id);
      let lastSection = null;
      const topicMarkup = visibleTopics.map(topic => {
        let sectionMarkup = "";
        if (topic.section && topic.section !== lastSection) {
          lastSection = topic.section;
          sectionMarkup = `<div class="python-topic-section">${escapeHtml(topic.section)}</div>`;
        } else if (!topic.section) {
          lastSection = null;
        }
        return `${sectionMarkup}<button type="button" class="python-topic-link ${selectedTopicId === topic.id ? "is-active" : ""}" data-python-topic="${escapeHtml(topic.id)}">${escapeHtml(topic.title)}</button>`;
      }).join("");
      return `
        <section class="python-module">
          <button type="button" class="python-module-toggle" data-python-module="${escapeHtml(module.id)}" aria-expanded="${isExpanded}">
            <span class="python-module-number">${escapeHtml(module.number)}</span>
            <span class="python-module-title">${escapeHtml(module.title)}</span>
            <span class="python-module-count">${module.topics.length}</span>
          </button>
          ${isExpanded ? `<div class="python-topic-list">${topicMarkup}</div>` : ""}
        </section>`;
    }).join("");

    document.querySelectorAll("[data-python-module]").forEach(button => {
      button.addEventListener("click", () => {
        const id = button.dataset.pythonModule;
        if (expandedModules.has(id)) expandedModules.delete(id);
        else expandedModules.add(id);
        renderNavigation();
      });
    });
    document.querySelectorAll("[data-python-topic]").forEach(button => {
      button.addEventListener("click", () => openTopic(button.dataset.pythonTopic));
    });
  }

  function renderMarkdown(markdown) {
    const lines = String(markdown || "").replace(/\r/g, "").split("\n");
    const output = [];
    let paragraph = [];
    let listType = null;
    let codeLines = null;

    const inline = text => escapeHtml(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
    const flushParagraph = () => {
      if (paragraph.length) output.push(`<p>${paragraph.map(inline).join("<br>")}</p>`);
      paragraph = [];
    };
    const closeList = () => {
      if (listType) output.push(`</${listType}>`);
      listType = null;
    };

    for (const line of lines) {
      if (line.startsWith("```")) {
        flushParagraph(); closeList();
        if (codeLines === null) codeLines = [];
        else { output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`); codeLines = null; }
        continue;
      }
      if (codeLines !== null) { codeLines.push(line); continue; }
      if (!line.trim()) { flushParagraph(); closeList(); continue; }
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (heading) {
        flushParagraph(); closeList();
        const level = heading[1].length;
        output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
        continue;
      }
      const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
      const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (unordered || ordered) {
        flushParagraph();
        const nextType = unordered ? "ul" : "ol";
        if (listType !== nextType) { closeList(); listType = nextType; output.push(`<${nextType}>`); }
        output.push(`<li>${inline((unordered || ordered)[1])}</li>`);
        continue;
      }
      closeList();
      paragraph.push(line.trim());
    }
    flushParagraph(); closeList();
    if (codeLines !== null) output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
    return output.join("");
  }

  async function openTopic(id) {
    const topic = allTopics().find(item => item.id === id);
    if (!topic) return;
    selectedTopicId = id;
    expandedModules.add(topic.module.id);
    renderNavigation();

    const notes = $("#pythonNotesContent");
    const footer = $("#pythonNotesFooter");
    if (!notes || !footer) return;
    const sequence = ++loadSequence;
    notes.innerHTML = "";
    footer.innerHTML = "";

    const editLink = document.createElement("a");
    editLink.className = "python-edit-link";
    editLink.href = `https://github.dev/V-SunilKumar/MyLearningCommandCenter/blob/main/content/python/${topic.file}`;
    editLink.target = "_blank";
    editLink.rel = "noopener noreferrer";
    editLink.textContent = "Edit this Markdown in github.dev";
    footer.append(editLink);

    if (location.hash !== `#python/${id}`) history.replaceState(null, "", `#python/${id}`);

    try {
      const response = await fetch(CONTENT_ROOT + topic.file, { cache: "no-cache" });
      if (!response.ok) throw new Error(`Unable to load Markdown file (${response.status}).`);
      const markdown = await response.text();
      if (sequence !== loadSequence) return;
      notes.innerHTML = renderMarkdown(markdown);
    } catch (error) {
      if (sequence !== loadSequence) return;
      notes.textContent = "The Markdown file could not be loaded. Check that the Python content folder is published.";
    }
      
  }

  async function openPython() {
    setPageActive(true);
    if (!renderShell()) return;
    try {
      if (!navigation) {
        const response = await fetch(NAV_URL, { cache: "no-cache" });
        if (!response.ok) throw new Error(`Unable to load Python navigation (${response.status}).`);
        navigation = await response.json();
      }
      expandedModules = new Set([navigation.modules[0]?.id].filter(Boolean));
      renderNavigation();
      const route = location.hash.startsWith("#python/") ? location.hash.slice("#python/".length) : "";
      if (route && allTopics().some(topic => topic.id === route)) await openTopic(route);
      else {
        selectedTopicId = null;
        $("#pythonNotesContent").innerHTML = "";
        $("#pythonNotesFooter").innerHTML = "";
        if (location.hash !== "#roadmap/python") history.replaceState(null, "", "#roadmap/python");
      }
      if (window.updateTechnologyProgress) window.updateTechnologyProgress("python", 0, allTopics().length, 0);
    } catch (error) {
      const notes = $("#pythonNotesContent");
      if (notes) notes.textContent = "The Python syllabus could not be loaded. Check the Python navigation file and Markdown folder.";
    }
  }

  const previousOpenTechnology = window.openTechnology;
  window.openTechnology = function (technologyId) {
    if (technologyId === "python") { openPython(); return; }
    if (typeof previousOpenTechnology === "function") return previousOpenTechnology(technologyId);
  };

  window.addEventListener("hashchange", () => {
    if (location.hash === "#roadmap/python" || location.hash.startsWith("#python/")) {
      openPython();
    } else if (document.body.classList.contains("python-roadmap-active")) {
      setPageActive(false);
    }
  });

  window.PythonRoadmap = { open: openPython, getNavigation: () => navigation };
  if (location.hash === "#roadmap/python" || location.hash.startsWith("#python/")) openPython();
})();
