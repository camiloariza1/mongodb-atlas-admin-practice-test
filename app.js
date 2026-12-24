(function () {
  "use strict";

  const STORAGE_KEY_ANSWERS = "atlas_admin_practice_answers_v3";
  const STORAGE_KEY_THEME = "atlas_admin_practice_theme_v1";
  const LETTERS = ["A", "B", "C", "D", "E"];

  const questions = window.QUESTIONS || [];
  const domains = window.EXAM_DOMAINS || [];
  const decisionCards = window.DECISION_CARDS || [];

  // Application state
  let currentIndex = 0;
  let activeView = "practice"; // "practice" | "cards"
  let showingSummary = false;
  let answers = loadAnswers();
  let pendingMulti = {}; // { [questionId]: number[] }

  // DOM references
  const appShell = document.getElementById("appShell");
  const sidebarProgress = document.getElementById("sidebarProgress");
  const sidebarList = document.getElementById("sidebarList");
  const mainContent = document.getElementById("mainContent");

  const tabPractice = document.getElementById("tabPractice");
  const tabCards = document.getElementById("tabCards");
  const practiceView = document.getElementById("practiceView");
  const cardsView = document.getElementById("cardsView");
  const cardsGrid = document.getElementById("cardsGrid");

  const themeToggle = document.getElementById("themeToggle");
  const questionCounter = document.getElementById("questionCounter");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const finishBtn = document.getElementById("finishBtn");
  const startOverBtn = document.getElementById("startOverBtn");

  const questionContainer = document.getElementById("questionContainer");
  const summaryContainer = document.getElementById("summaryContainer");

  function loadAnswers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ANSWERS);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveAnswers() {
    try {
      localStorage.setItem(STORAGE_KEY_ANSWERS, JSON.stringify(answers));
    } catch (_) {
      // Ignore storage quota or sandbox restrictions
    }
  }

  function resetExam() {
    answers = {};
    pendingMulti = {};
    saveAnswers();
    currentIndex = 0;
    showingSummary = false;
    if (activeView !== "practice") {
      setView("practice");
    } else {
      render();
    }
    mainContent.scrollTop = 0;
  }

  function isCorrectAnswer(q, chosen) {
    if (chosen === undefined) return false;
    if (q.multiSelect) {
      if (!Array.isArray(chosen) || !Array.isArray(q.correct)) return false;
      if (chosen.length !== q.correct.length) return false;
      const a = [...chosen].sort((x, y) => x - y);
      const b = [...q.correct].sort((x, y) => x - y);
      return a.every((val, i) => val === b[i]);
    }
    return chosen === q.correct;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatText(str) {
    const escaped = escapeHtml(str);
    return escaped.replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    themeToggle.textContent = isDark ? "☀️ Light" : "🌙 Dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    try {
      localStorage.setItem(STORAGE_KEY_THEME, isDark ? "dark" : "light");
    } catch (_) {
      // Ignore
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY_THEME);
    } catch (_) {
      // Ignore
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else {
      applyTheme("light");
    }
  }

  function renderSidebar() {
    const answeredCount = Object.keys(answers).length;
    sidebarProgress.textContent = `Answered: ${answeredCount} / ${questions.length}`;

    const fragment = document.createDocumentFragment();

    domains.forEach((domain) => {
      const groupQuestions = questions
        .map((q, idx) => ({ q, idx }))
        .filter((item) => item.q.domain === domain);

      if (groupQuestions.length === 0) return;

      const label = document.createElement("div");
      label.className = "sidebar-group-label";
      label.textContent = domain;
      fragment.appendChild(label);

      groupQuestions.forEach(({ q, idx }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sidebar-item";
        btn.id = `sidebar-q-${q.id}`;
        btn.dataset.index = String(idx);

        if (!showingSummary && idx === currentIndex) {
          btn.classList.add("active");
        }

        const chosen = answers[q.id];
        if (chosen !== undefined) {
          btn.classList.add(isCorrectAnswer(q, chosen) ? "correct" : "wrong");
        }

        const dot = document.createElement("span");
        dot.className = "sidebar-dot";
        dot.setAttribute("aria-hidden", "true");

        const text = document.createElement("span");
        text.textContent = `Q${q.id}`;

        btn.appendChild(dot);
        btn.appendChild(text);

        btn.addEventListener("click", () => {
          showingSummary = false;
          currentIndex = idx;
          if (activeView !== "practice") {
            setView("practice");
          } else {
            render();
          }
          mainContent.scrollTop = 0;
        });

        fragment.appendChild(btn);
      });
    });

    sidebarList.innerHTML = "";
    sidebarList.appendChild(fragment);
  }

  function renderTopControls() {
    questionCounter.textContent = `${currentIndex + 1} / ${questions.length}`;
    prevBtn.disabled = !showingSummary && currentIndex === 0;
    nextBtn.disabled = !showingSummary && currentIndex === questions.length - 1;
  }

  function renderQuestion() {
    summaryContainer.classList.add("hidden");
    questionContainer.classList.remove("hidden");

    const q = questions[currentIndex];
    if (!q) return;

    const chosen = answers[q.id];
    const isAnswered = chosen !== undefined;
    const isMulti = Boolean(q.multiSelect);
    const requiredCount = isMulti ? q.selectCount || q.correct.length : 1;
    const currentPending = isMulti && !isAnswered ? pendingMulti[q.id] || [] : [];

    const optionsHtml = q.options
      .map((optText, optIdx) => {
        let stateClass = "";
        if (isAnswered) {
          stateClass = "locked";
          const isRightOpt = isMulti
            ? q.correct.includes(optIdx)
            : optIdx === q.correct;
          const wasChosen = isMulti
            ? Array.isArray(chosen) && chosen.includes(optIdx)
            : optIdx === chosen;

          if (isRightOpt) {
            stateClass += " correct";
          } else if (wasChosen) {
            stateClass += " wrong";
          } else {
            stateClass += " dimmed";
          }
        } else if (isMulti && currentPending.includes(optIdx)) {
          stateClass = "selected";
        }

        return `
          <button
            type="button"
            class="option ${stateClass}"
            id="option-${q.id}-${LETTERS[optIdx]}"
            data-option-index="${optIdx}"
            ${isAnswered ? 'aria-disabled="true"' : ""}
            ${isMulti ? `aria-pressed="${currentPending.includes(optIdx)}"` : ""}
          >
            <span class="option-letter">${LETTERS[optIdx]}</span>
            <span class="option-text">${formatText(optText)}</span>
          </button>
        `;
      })
      .join("");

    const multiSubmitHtml =
      isMulti && !isAnswered
        ? `
          <div class="multi-submit-row">
            <button
              type="button"
              id="submitMultiBtn"
              class="btn btn-primary"
              ${currentPending.length === requiredCount ? "" : "disabled"}
            >
              Submit Answer
            </button>
            <span class="multi-submit-status">
              Selected ${currentPending.length} of ${requiredCount} options
            </span>
          </div>
        `
        : "";

    const explanationHtml = isAnswered
      ? `
        <div class="explanation" role="status" aria-live="polite">
          <strong>${isCorrectAnswer(q, chosen) ? "Correct!" : "Incorrect."}</strong>
          ${formatText(q.explanation)}
        </div>
      `
      : "";

    const multiBadgeHtml = isMulti
      ? `<span class="q-multi-badge">Choose ${requiredCount} options</span>`
      : "";

    const selectHintHtml = isMulti
      ? `<p class="q-select-hint">Select ${requiredCount} options, then click Submit Answer.</p>`
      : "";

    questionContainer.innerHTML = `
      <div class="q-meta">
        <span class="q-number">Question ${q.id}</span>
        <span class="q-scenario">${escapeHtml(q.domain)}</span>
        ${multiBadgeHtml}
      </div>
      ${q.situation ? `<div class="q-situation">${formatText(q.situation)}</div>` : ""}
      ${q.code ? `<pre class="q-code-block"><code>${escapeHtml(q.code)}</code></pre>` : ""}
      <h2 class="q-prompt">${formatText(q.prompt)}</h2>
      ${selectHintHtml}
      <div class="options" role="group" aria-label="Answer choices">
        ${optionsHtml}
      </div>
      ${multiSubmitHtml}
      ${explanationHtml}
    `;

    if (!isAnswered) {
      questionContainer.querySelectorAll(".option").forEach((btn) => {
        btn.addEventListener("click", () => {
          const selected = Number(btn.dataset.optionIndex);
          if (isMulti) {
            const existing = pendingMulti[q.id] ? [...pendingMulti[q.id]] : [];
            const pos = existing.indexOf(selected);
            if (pos >= 0) {
              existing.splice(pos, 1);
            } else if (existing.length < requiredCount) {
              existing.push(selected);
            }
            pendingMulti[q.id] = existing;
            renderQuestion();
          } else {
            answers[q.id] = selected;
            saveAnswers();
            render();
          }
        });
      });

      const submitMultiBtn = document.getElementById("submitMultiBtn");
      if (submitMultiBtn) {
        submitMultiBtn.addEventListener("click", () => {
          const picked = pendingMulti[q.id] || [];
          if (picked.length !== requiredCount) return;
          answers[q.id] = [...picked].sort((a, b) => a - b);
          delete pendingMulti[q.id];
          saveAnswers();
          render();
        });
      }
    }
  }

  function formatOptionSummary(q, selection) {
    if (q.multiSelect && Array.isArray(selection)) {
      const sorted = [...selection].sort((a, b) => a - b);
      return sorted
        .map((idx) => `<strong>${LETTERS[idx]}</strong> (${formatText(q.options[idx])})`)
        .join("; ");
    }
    return `<strong>${LETTERS[selection]}</strong> &mdash; ${formatText(q.options[selection])}`;
  }

  function renderSummary() {
    questionContainer.classList.add("hidden");
    summaryContainer.classList.remove("hidden");

    let answered = 0;
    let correct = 0;
    let incorrect = 0;
    const missedByDomain = {};

    questions.forEach((q, idx) => {
      const chosen = answers[q.id];
      if (chosen !== undefined) {
        answered += 1;
        if (isCorrectAnswer(q, chosen)) {
          correct += 1;
        } else {
          incorrect += 1;
          if (!missedByDomain[q.domain]) {
            missedByDomain[q.domain] = [];
          }
          missedByDomain[q.domain].push({ q, idx, chosen });
        }
      }
    });

    const unanswered = questions.length - answered;
    const pct = answered > 0 ? Math.round((correct / answered) * 100) : 0;

    const warningHtml =
      unanswered > 0
        ? `<p class="summary-warning">⚠ ${unanswered} question${unanswered === 1 ? "" : "s"} not answered.</p>`
        : "";

    let breakdownHtml = "";
    if (answered === 0) {
      breakdownHtml = `<p class="summary-subtitle">Select any question in the sidebar to begin practicing.</p>`;
    } else if (incorrect === 0) {
      breakdownHtml = `<p class="summary-all-correct">All answered questions correct!</p>`;
    } else {
      const blocks = domains
        .filter((d) => missedByDomain[d] && missedByDomain[d].length > 0)
        .map((domain) => {
          const items = missedByDomain[domain];
          const rowsHtml = items
            .map(({ q, idx, chosen }) => {
              return `
                <div class="missed-row">
                  <button type="button" class="missed-q-link" data-jump-index="${idx}">
                    Q${q.id} &mdash; Review explanation &rarr;
                  </button>
                  <p class="missed-situation">${formatText(q.situation)}</p>
                  <p class="missed-prompt">${formatText(q.prompt)}</p>
                  ${q.code ? `<pre class="q-code-block"><code>${escapeHtml(q.code)}</code></pre>` : ""}
                  <div class="missed-answers">
                    <span class="missed-tag yours">
                      Your answer: ${formatOptionSummary(q, chosen)}
                    </span>
                    <span class="missed-tag right">
                      Correct: ${formatOptionSummary(q, q.correct)}
                    </span>
                  </div>
                </div>
              `;
            })
            .join("");

          return `
            <div class="group-block">
              <div class="group-block-header">
                <span class="group-block-title">${escapeHtml(domain)}</span>
                <span class="group-block-badge">${items.length} incorrect</span>
              </div>
              ${rowsHtml}
            </div>
          `;
        })
        .join("");

      breakdownHtml = `
        <h3 class="summary-section-title">Incorrect answers by domain</h3>
        ${blocks}
      `;
    }

    summaryContainer.innerHTML = `
      <h2 class="summary-title">Exam Complete</h2>
      <p class="summary-subtitle">You answered ${answered} of ${questions.length} questions.</p>
      ${warningHtml}
      <div class="score-grid">
        <div class="score-card">
          <div class="score-value score-pct">${pct}%</div>
          <div class="score-label">Score</div>
        </div>
        <div class="score-card">
          <div class="score-value score-correct">${correct}</div>
          <div class="score-label">Correct</div>
        </div>
        <div class="score-card">
          <div class="score-value score-wrong">${incorrect}</div>
          <div class="score-label">Incorrect</div>
        </div>
      </div>
      ${breakdownHtml}
      <div class="summary-actions">
        <button id="restartBtn" class="btn btn-primary" type="button">
          Restart Exam
        </button>
        <button id="backToQuestionsBtn" class="btn btn-secondary" type="button">
          Return to Questions
        </button>
      </div>
    `;

    summaryContainer.querySelectorAll("[data-jump-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentIndex = Number(btn.dataset.jumpIndex);
        showingSummary = false;
        render();
        mainContent.scrollTop = 0;
      });
    });

    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", resetExam);
    }

    const backBtn = document.getElementById("backToQuestionsBtn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        showingSummary = false;
        render();
        mainContent.scrollTop = 0;
      });
    }
  }

  function renderDecisionCards() {
    cardsGrid.innerHTML = decisionCards
      .map(
        (card) => `
        <article class="decision-card">
          <div class="decision-card-domain">${escapeHtml(card.domain)}</div>
          <h3>${escapeHtml(card.title)}</h3>
          <ul>
            ${card.points.map((pt) => `<li>${pt}</li>`).join("")}
          </ul>
          <div class="card-example">${card.example}</div>
        </article>
      `
      )
      .join("");
  }

  function setView(view) {
    activeView = view;
    const isCards = view === "cards";

    appShell.classList.toggle("study-mode", isCards);
    tabPractice.classList.toggle("active", !isCards);
    tabPractice.setAttribute("aria-selected", String(!isCards));
    tabCards.classList.toggle("active", isCards);
    tabCards.setAttribute("aria-selected", String(isCards));

    practiceView.classList.toggle("hidden", isCards);
    cardsView.classList.toggle("hidden", !isCards);
    mainContent.scrollTop = 0;

    if (!isCards) {
      render();
    }
  }

  function render() {
    renderSidebar();
    renderTopControls();
    if (showingSummary) {
      renderSummary();
    } else {
      renderQuestion();
    }
  }

  // Event listeners
  tabPractice.addEventListener("click", () => setView("practice"));
  tabCards.addEventListener("click", () => setView("cards"));

  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-theme");
    applyTheme(isDark ? "light" : "dark");
  });

  prevBtn.addEventListener("click", () => {
    if (showingSummary) {
      showingSummary = false;
    } else if (currentIndex > 0) {
      currentIndex -= 1;
    }
    render();
    mainContent.scrollTop = 0;
  });

  nextBtn.addEventListener("click", () => {
    if (showingSummary) {
      showingSummary = false;
    } else if (currentIndex < questions.length - 1) {
      currentIndex += 1;
    }
    render();
    mainContent.scrollTop = 0;
  });

  finishBtn.addEventListener("click", () => {
    showingSummary = true;
    render();
    mainContent.scrollTop = 0;
  });

  startOverBtn.addEventListener("click", () => {
    if (!window.confirm("Start over and clear all your answers?")) return;
    resetExam();
  });

  // Boot
  initTheme();
  renderDecisionCards();
  render();
})();
