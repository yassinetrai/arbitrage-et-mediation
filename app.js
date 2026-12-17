(() => {
  const DATA = window.COURSE_DATA;
  const STORAGE_KEY = 'arbitrage_master_maroc_v1';

  const defaultState = {
    theme: 'dark',
    darijaPriority: false,
    completedModules: [],
    moduleScores: {},
    currentView: 'dashboard',
    currentModuleId: 'm1',
    currentTab: 'course',
    examState: null
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved ? { ...defaultState, ...saved } : { ...defaultState };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      theme: state.theme,
      darijaPriority: state.darijaPriority,
      completedModules: state.completedModules,
      moduleScores: state.moduleScores
    }));
  }

  // DOM refs
  const mainContent = document.getElementById('mainContent');
  const moduleNavList = document.getElementById('moduleNavList');
  const globalProgressPct = document.getElementById('globalProgressPct');
  const globalProgressBar = document.getElementById('globalProgressBar');
  const modulesDoneCount = document.getElementById('modulesDoneCount');
  const avgScoreDisplay = document.getElementById('avgScoreDisplay');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const darijaQuickToggle = document.getElementById('darijaQuickToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const globalSearchInput = document.getElementById('globalSearchInput');
  const searchModal = document.getElementById('searchModal');
  const searchResultsList = document.getElementById('searchResultsList');

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    themeToggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
    darijaQuickToggle.classList.toggle('active', state.darijaPriority);
  }

  function updateProgressUI() {
    const total = DATA.modules.length;
    const done = state.completedModules.length;
    const pct = Math.round((done / total) * 100);
    globalProgressPct.textContent = `${pct}%`;
    globalProgressBar.style.width = `${pct}%`;
    modulesDoneCount.textContent = `${done}/${total} modules validés`;

    const scores = Object.values(state.moduleScores);
    if (scores.length > 0) {
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      avgScoreDisplay.textContent = `Score moy. : ${avg}%`;
    } else {
      avgScoreDisplay.textContent = 'Score : —';
    }
  }

  function renderSidebarModules() {
    moduleNavList.innerHTML = DATA.modules.map(m => {
      const isActive = state.currentView === 'module' && state.currentModuleId === m.id;
      const isDone = state.completedModules.includes(m.id);
      return `
        <button class="nav-item ${isActive ? 'active' : ''}" data-module="${m.id}">
          <span class="nav-icon">📘</span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.number}: ${m.title.split('&')[0].trim()}</span>
          <span class="module-status-dot ${isDone ? 'done' : ''}" title="${isDone ? 'Validé' : 'En cours'}"></span>
        </button>
      `;
    }).join('');

    moduleNavList.querySelectorAll('[data-module]').forEach(btn => {
      btn.addEventListener('click', () => {
        openModule(btn.dataset.module);
        closeMobileSidebar();
      });
    });

    document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
      btn.classList.toggle('active', state.currentView === btn.dataset.view);
    });
  }

  function openModule(moduleId, tab = null) {
    state.currentView = 'module';
    state.currentModuleId = moduleId;
    state.currentTab = tab || (state.darijaPriority ? 'darija' : 'course');
    render();
  }

  function render() {
    applyTheme();
    updateProgressUI();
    renderSidebarModules();

    if (state.currentView === 'dashboard') renderDashboard();
    else if (state.currentView === 'module') renderModuleView();
    else if (state.currentView === 'exam') renderExamView();
    else if (state.currentView === 'comparison') renderComparisonView();
    else if (state.currentView === 'glossary') renderGlossaryView();
  }

  function renderDashboard() {
    const doneCount = state.completedModules.length;
    const totalCount = DATA.modules.length;
    const scores = Object.values(state.moduleScores);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    mainContent.innerHTML = `
      <section class="hero-card">
        <div class="hero-badge">🇲🇦 Master Droit des Affaires • Maroc • Loi n° 95-17</div>
        <h2>Arbitrage &amp; Médiation Conventionnelle</h2>
        <p>
          Plateforme scientifique de préparation complète : cours structuré selon le <strong>Dahir n° 1-22-34 (Loi 95-17)</strong>,
          cas pratiques corrigés, tests de compréhension et <strong>الشرح بالدارجة المغربية</strong>.
        </p>
        <div class="hero-actions">
          <button class="btn-primary" id="startFirstModuleBtn">Commencer / Continuer le cours →</button>
          <button class="btn-secondary" id="launchExamBtn">🎯 Lancer le Simulateur d'Examen</button>
        </div>
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Modules validés</div>
          <div class="stat-value">${doneCount} / ${totalCount}</div>
          <div class="stat-label">Programme Master complet</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Moyenne aux Quiz</div>
          <div class="stat-value">${scores.length ? avg + '%' : '—'}</div>
          <div class="stat-label">24 questions ciblées</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Base légale</div>
          <div class="stat-value">Loi 95-17</div>
          <div class="stat-label">B.O. n° 7099 (13 juin 2022)</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pédagogie bilingue</div>
          <div class="stat-value arabic" style="font-size:1.25rem;text-align:left;">FR + الدارجة</div>
          <div class="stat-label">Cours académique &amp; explication claire</div>
        </div>
      </section>

      <h3 style="margin-bottom: 1rem;">📚 Parcours Scientifique (6 Modules)</h3>
      <section class="modules-grid">
        ${DATA.modules.map(m => {
          const isDone = state.completedModules.includes(m.id);
          const score = state.moduleScores[m.id];
          return `
            <article class="module-card" data-open-module="${m.id}">
              <div class="module-card-top">
                <span class="module-num">${m.number}</span>
                ${isDone ? '<span class="module-badge-done">✓ Validé</span>' : ''}
              </div>
              <h3>${m.title}</h3>
              <p>${m.shortDesc}</p>
              <div class="module-card-footer">
                <span>⏱ ${m.estimatedTime} • ${m.cases.length} cas • ${m.quiz.length} QCM</span>
                <strong>${score !== undefined ? `Quiz: ${score}%` : 'Ouvrir →'}</strong>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;

    document.getElementById('startFirstModuleBtn').addEventListener('click', () => {
      const next = DATA.modules.find(m => !state.completedModules.includes(m.id)) || DATA.modules[0];
      openModule(next.id);
    });
    document.getElementById('launchExamBtn').addEventListener('click', () => {
      state.currentView = 'exam';
      render();
    });
    mainContent.querySelectorAll('[data-open-module]').forEach(card => {
      card.addEventListener('click', () => openModule(card.dataset.openModule));
    });
  }

  function renderModuleView() {
    const mod = DATA.modules.find(m => m.id === state.currentModuleId) || DATA.modules[0];
    const isDone = state.completedModules.includes(mod.id);

    mainContent.innerHTML = `
      <div class="module-header">
        <div class="module-breadcrumb">
          <button class="btn-secondary" style="padding:0.25rem 0.65rem;font-size:0.78rem;" id="backDashBtn">← Accueil</button>
          <span>/</span>
          <span>${mod.number}</span>
          ${isDone ? '<span style="color:var(--accent-secondary);font-weight:600;">• ✓ Validé</span>' : ''}
        </div>
        <h2>${mod.title}</h2>
        <p style="color:var(--text-secondary);">${mod.shortDesc}</p>
      </div>

      <div class="tabs-bar" role="tablist">
        <button class="tab-btn ${state.currentTab === 'course' ? 'active' : ''}" data-tab="course">📚 Cours &amp; Loi 95-17</button>
        <button class="tab-btn ${state.currentTab === 'darija' ? 'active' : ''}" data-tab="darija">🇲🇦 الشرح بالدارجة</button>
        <button class="tab-btn ${state.currentTab === 'cases' ? 'active' : ''}" data-tab="cases">💼 Exemples &amp; Cas Pratiques (${mod.cases.length})</button>
        <button class="tab-btn ${state.currentTab === 'quiz' ? 'active' : ''}" data-tab="quiz">✅ Test de Compréhension (${mod.quiz.length})</button>
      </div>

      <div id="moduleTabBody"></div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:1.5rem;flex-wrap:wrap;gap:0.75rem;">
        <button class="btn-secondary" id="toggleDoneBtn">
          ${isDone ? '✓ Module validé (annuler)' : '✓ Marquer ce module comme validé'}
        </button>
        <div style="display:flex;gap:0.5rem;">
          ${getNextModule(mod.id) ? `<button class="btn-primary" id="nextModBtn">Module suivant →</button>` : ''}
        </div>
      </div>
    `;

    document.getElementById('backDashBtn').addEventListener('click', () => {
      state.currentView = 'dashboard';
      render();
    });

    mainContent.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.currentTab = btn.dataset.tab;
        renderModuleView();
      });
    });

    document.getElementById('toggleDoneBtn').addEventListener('click', () => {
      if (isDone) {
        state.completedModules = state.completedModules.filter(id => id !== mod.id);
      } else {
        state.completedModules.push(mod.id);
      }
      saveState();
      render();
    });

    const nextMod = getNextModule(mod.id);
    if (nextMod) {
      document.getElementById('nextModBtn').addEventListener('click', () => openModule(nextMod.id));
    }

    const tabBody = document.getElementById('moduleTabBody');
    if (state.currentTab === 'course') renderCourseTab(tabBody, mod);
    else if (state.currentTab === 'darija') renderDarijaTab(tabBody, mod);
    else if (state.currentTab === 'cases') renderCasesTab(tabBody, mod);
    else if (state.currentTab === 'quiz') renderModuleQuizTab(tabBody, mod);
  }

  function getNextModule(currentId) {
    const idx = DATA.modules.findIndex(m => m.id === currentId);
    return idx >= 0 && idx < DATA.modules.length - 1 ? DATA.modules[idx + 1] : null;
  }

  function renderCourseTab(container, mod) {
    container.innerHTML = mod.sections.map(sec => `
      <section class="content-section">
        <h3><span class="law-ref">${sec.lawRef}</span> ${sec.heading}</h3>
        <ul>
          ${sec.points.map(p => `<li>${p}</li>`).join('')}
        </ul>
      </section>
    `).join('') + `
      <div class="darija-box arabic" dir="rtl">
        <div class="darija-box-header">
          <span>💡 خلاصة سريعة بالدارجة</span>
          <button class="btn-secondary" id="jumpDarijaBtn" style="font-size:0.78rem;padding:0.3rem 0.7rem;">قرا الشرح الكامل بالدارجة ←</button>
        </div>
        <p>${mod.darija.paragraphs[0]}</p>
      </div>
    `;

    document.getElementById('jumpDarijaBtn').addEventListener('click', () => {
      state.currentTab = 'darija';
      renderModuleView();
    });
  }

  function renderDarijaTab(container, mod) {
    container.innerHTML = `
      <div class="darija-box arabic" dir="rtl">
        <div class="darija-box-header">
          <span>🇲🇦 ${mod.darija.title}</span>
        </div>
        ${mod.darija.paragraphs.map(p => `<p>${p}</p>`).join('')}
      </div>
      <div class="content-section">
        <h3>🎯 Conseil méthodologique</h3>
        <p style="color:var(--text-secondary);">
          Après avoir bien saisi la logique en Darija, passez aux <strong>Exemples &amp; Cas Pratiques</strong> puis testez vos connaissances avec le <strong>Test de Compréhension</strong>.
        </p>
      </div>
    `;
  }

  function renderCasesTab(container, mod) {
    container.innerHTML = mod.cases.map(c => `
      <article class="case-card">
        <div class="case-title">⚖️ ${c.title}</div>
        <p><strong>Faits :</strong> ${c.facts}</p>
        <div class="case-step">
          <strong>Problème juridique</strong>
          <p>${c.problem}</p>
        </div>
        <div class="case-step">
          <strong>Règle applicable</strong>
          <p><span class="law-ref">${c.rule}</span></p>
        </div>
        <div class="case-step">
          <strong>Solution raisonnée</strong>
          <p>${c.solution}</p>
        </div>
      </article>
    `).join('');
  }

  function renderModuleQuizTab(container, mod) {
    let answers = {};

    function drawQuiz() {
      const answeredCount = Object.keys(answers).length;
      const correctCount = Object.entries(answers).filter(([idx, opt]) => mod.quiz[idx].correct === opt).length;

      container.innerHTML = `
        <div class="content-section" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
          <div>
            <strong>Test de Compréhension — ${mod.number}</strong>
            <div style="font-size:0.84rem;color:var(--text-secondary);">
              Répondu : ${answeredCount}/${mod.quiz.length} • Bonnes réponses : ${correctCount}
            </div>
          </div>
          ${answeredCount === mod.quiz.length ? `
            <div style="font-weight:700;color:var(--accent-secondary);">
              Score final : ${Math.round((correctCount / mod.quiz.length) * 100)}%
            </div>
          ` : ''}
        </div>
        ${mod.quiz.map((q, qIdx) => {
          const userChoice = answers[qIdx];
          const isAnswered = userChoice !== undefined;
          return `
            <div class="quiz-card">
              <div class="quiz-q-header">
                <span>Question ${qIdx + 1} / ${mod.quiz.length}</span>
                ${isAnswered ? (userChoice === q.correct ? '<span style="color:var(--accent-secondary)">✓ Correct</span>' : '<span style="color:var(--accent-rose)">✕ Incorrect</span>') : ''}
              </div>
              <div class="quiz-question">${q.q}</div>
              <div class="quiz-options">
                ${q.options.map((opt, oIdx) => {
                  let cls = 'quiz-option';
                  if (isAnswered) {
                    if (oIdx === q.correct) cls += ' correct';
                    else if (oIdx === userChoice) cls += ' wrong';
                  }
                  return `<button class="${cls}" data-q="${qIdx}" data-o="${oIdx}" ${isAnswered ? 'disabled' : ''}>${opt}</button>`;
                }).join('')}
              </div>
              ${isAnswered ? `
                <div class="quiz-feedback">
                  <strong>Explication juridique :</strong> ${q.explanation}
                  <div class="darija-tip arabic" dir="rtl">💡 بالدارجة : ${q.darijaTip}</div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      `;

      container.querySelectorAll('.quiz-option').forEach(btn => {
        btn.addEventListener('click', () => {
          const qIdx = Number(btn.dataset.q);
          const oIdx = Number(btn.dataset.o);
          answers[qIdx] = oIdx;

          if (Object.keys(answers).length === mod.quiz.length) {
            const finalCorrect = Object.entries(answers).filter(([i, o]) => mod.quiz[i].correct === o).length;
            const pct = Math.round((finalCorrect / mod.quiz.length) * 100);
            state.moduleScores[mod.id] = pct;
            if (pct >= 75 && !state.completedModules.includes(mod.id)) {
              state.completedModules.push(mod.id);
            }
            saveState();
            updateProgressUI();
            renderSidebarModules();
          }
          drawQuiz();
        });
      });
    }

    drawQuiz();
  }

  function renderExamView() {
    if (!state.examState) {
      const allQuestions = DATA.modules.flatMap(m =>
        m.quiz.map(q => ({ ...q, moduleTitle: m.number }))
      );
      state.examState = {
        questions: allQuestions.slice(0, 12),
        answers: {},
        submitted: false
      };
    }

    const ex = state.examState;
    const total = ex.questions.length;
    const answered = Object.keys(ex.answers).length;
    const correctCount = Object.entries(ex.answers).filter(([i, o]) => ex.questions[i].correct === o).length;

    mainContent.innerHTML = `
      <div class="module-header">
        <h2>🎯 Simulateur d'Examen Master</h2>
        <p style="color:var(--text-secondary);">Évaluation transversale sur la Loi n° 95-17, la jurisprudence récente et la médiation conventionnelle.</p>
      </div>

      <div class="content-section" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
        <div>
          <strong>Progression : ${answered} / ${total} questions</strong>
          ${ex.submitted ? `<div style="color:var(--accent-secondary);font-weight:700;margin-top:0.25rem;">Note obtenue : ${correctCount}/${total} (${Math.round((correctCount / total) * 100)}%)</div>` : ''}
        </div>
        <div style="display:flex;gap:0.5rem;">
          <button class="btn-secondary" id="newExamBtn">🔀 Nouveau tirage</button>
          ${!ex.submitted ? `<button class="btn-primary" id="submitExamBtn">Corriger l'examen</button>` : ''}
        </div>
      </div>

      ${ex.questions.map((q, qIdx) => {
        const userChoice = ex.answers[qIdx];
        return `
          <div class="quiz-card">
            <div class="quiz-q-header">
              <span>Question ${qIdx + 1} • ${q.moduleTitle}</span>
            </div>
            <div class="quiz-question">${q.q}</div>
            <div class="quiz-options">
              ${q.options.map((opt, oIdx) => {
                let cls = 'quiz-option';
                if (ex.submitted) {
                  if (oIdx === q.correct) cls += ' correct';
                  else if (oIdx === userChoice) cls += ' wrong';
                } else if (oIdx === userChoice) {
                  cls += ' active';
                  return `<button class="${cls}" style="border-color:var(--accent-primary);background:rgba(99,102,241,0.16);" data-eq="${qIdx}" data-eo="${oIdx}">${opt}</button>`;
                }
                return `<button class="${cls}" data-eq="${qIdx}" data-eo="${oIdx}" ${ex.submitted ? 'disabled' : ''}>${opt}</button>`;
              }).join('')}
            </div>
            ${ex.submitted ? `
              <div class="quiz-feedback">
                <strong>Correction :</strong> ${q.explanation}
                <div class="darija-tip arabic" dir="rtl">💡 بالدارجة : ${q.darijaTip}</div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    `;

    mainContent.querySelectorAll('[data-eq]').forEach(btn => {
      btn.addEventListener('click', () => {
        ex.answers[Number(btn.dataset.eq)] = Number(btn.dataset.eo);
        renderExamView();
      });
    });

    const submitBtn = document.getElementById('submitExamBtn');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        ex.submitted = true;
        renderExamView();
      });
    }

    document.getElementById('newExamBtn').addEventListener('click', () => {
      const shuffled = DATA.modules.flatMap(m => m.quiz.map(q => ({ ...q, moduleTitle: m.number })))
        .sort(() => Math.random() - 0.5);
      state.examState = {
        questions: shuffled.slice(0, 12),
        answers: {},
        submitted: false
      };
      renderExamView();
    });
  }

  function renderComparisonView() {
    mainContent.innerHTML = `
      <div class="module-header">
        <h2>⚖️ Tableau Comparatif : Loi n° 08-05 vs Loi n° 95-17</h2>
        <p style="color:var(--text-secondary);">Synthèse indispensable pour les dissertations et cas pratiques en Master Droit des Affaires.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Critère</th>
              <th>Ancien régime (Loi 08-05 / CPC)</th>
              <th>Nouveau régime (Loi 95-17)</th>
              <th class="arabic" dir="rtl">الخلاصة بالدارجة</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.comparison.map(row => `
              <tr>
                <td><strong>${row.criterion}</strong></td>
                <td>${row.oldLaw}</td>
                <td>${row.newLaw}</td>
                <td class="arabic" dir="rtl">${row.darija}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderGlossaryView() {
    mainContent.innerHTML = `
      <div class="module-header">
        <h2>📖 Glossaire Juridique Bilingue (FR / الدارجة)</h2>
        <p style="color:var(--text-secondary);">Les notions incontournables du module Arbitrage &amp; Médiation expliquées en français et en darija.</p>
      </div>
      <div class="modules-grid">
        ${DATA.glossary.map(item => `
          <div class="content-section" style="margin-bottom:0;">
            <h3 style="color:var(--accent-primary);">${item.term}</h3>
            <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:0.8rem;">${item.fr}</p>
            <div class="darija-box arabic" dir="rtl" style="margin-bottom:0;padding:0.8rem 1rem;">
              <p style="margin:0;font-size:0.95rem;">${item.darija}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Search
  function performSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) return;
    const results = [];

    DATA.modules.forEach(m => {
      const hay = `${m.title} ${m.shortDesc} ${m.sections.map(s => s.heading + ' ' + s.points.join(' ')).join(' ')} ${m.darija.paragraphs.join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({ title: `${m.number} — ${m.title}`, sub: m.shortDesc, action: () => openModule(m.id) });
      }
    });

    DATA.glossary.forEach(g => {
      if (`${g.term} ${g.fr} ${g.darija}`.toLowerCase().includes(q)) {
        results.push({ title: `Glossaire : ${g.term}`, sub: g.fr, action: () => { state.currentView = 'glossary'; render(); } });
      }
    });

    searchResultsList.innerHTML = results.length
      ? results.map((r, i) => `
          <div class="search-result-item" data-sidx="${i}">
            <strong>${r.title}</strong>
            <div style="font-size:0.82rem;color:var(--text-secondary);margin-top:0.2rem;">${r.sub}</div>
          </div>
        `).join('')
      : `<p style="color:var(--text-secondary);">Aucun résultat trouvé pour « ${query} ».</p>`;

    searchResultsList.querySelectorAll('[data-sidx]').forEach(el => {
      el.addEventListener('click', () => {
        results[Number(el.dataset.sidx)].action();
        searchModal.classList.add('hidden');
      });
    });

    searchModal.classList.remove('hidden');
  }

  // Mobile sidebar helpers
  function closeMobileSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
  }

  // Event listeners
  document.querySelectorAll('.nav-item[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.currentView = btn.dataset.view;
      render();
      closeMobileSidebar();
    });
  });

  themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  });

  darijaQuickToggle.addEventListener('click', () => {
    state.darijaPriority = !state.darijaPriority;
    if (state.currentView === 'module') {
      state.currentTab = state.darijaPriority ? 'darija' : 'course';
    }
    saveState();
    render();
  });

  document.getElementById('resetProgressBtn').addEventListener('click', () => {
    if (confirm('Voulez-vous réinitialiser toute votre progression et vos scores ?')) {
      state.completedModules = [];
      state.moduleScores = {};
      state.examState = null;
      saveState();
      render();
    }
  });

  document.getElementById('openSidebarBtn').addEventListener('click', () => {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
  });
  document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
  sidebarOverlay.addEventListener('click', closeMobileSidebar);

  globalSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') performSearch(globalSearchInput.value);
  });
  document.getElementById('closeSearchModal').addEventListener('click', () => searchModal.classList.add('hidden'));
  searchModal.addEventListener('click', (e) => {
    if (e.target === searchModal) searchModal.classList.add('hidden');
  });

  // Init
  render();
})();
