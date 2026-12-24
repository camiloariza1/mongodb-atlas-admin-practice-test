(function () {
  "use strict";

  const STORAGE_KEY_ANSWERS = "atlas_admin_practice_answers_v3";
  const STORAGE_KEY_THEME = "atlas_admin_practice_theme_v1";
  const STORAGE_KEY_SESSION = "atlas_admin_practice_session_v1";
  const LETTERS = ["A", "B", "C", "D", "E"];
  const START_OVER_MESSAGE = "Start over and clear all your answers?";

  const questions = window.QUESTIONS || [];
  const domains = window.EXAM_DOMAINS || [];
  const decisionCards = window.DECISION_CARDS || [];

  // Application state
  let activeView = "practice"; // "practice" | "cards"
  let showingSummary = false;
  let answers = loadAnswers();
  let pendingMulti = {}; // { [questionId]: number[] }
  let drawerOpen = false;
  let pendingExplanationReveal = false;
  let lastSidebarActiveIndex = -1;
  let lastAnnouncedQuestionId = null;
  let announceTimer = null;
  let scrollPositions = { practice: 0, cards: 0 };

  const session = loadSession();
  let currentIndex = session.index;
  pendingMulti = session.pendingMulti;

  // DOM references
  const appShell = document.getElementById("appShell");
  const mainEl = document.querySelector(".main");
  const sidebar = document.getElementById("sidebar");
  const sidebarProgress = document.getElementById("sidebarProgress");
  const sidebarList = document.getElementById("sidebarList");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const drawerStartOverBtn = document.getElementById("drawerStartOverBtn");
  const drawerTrigger = document.getElementById("drawerTrigger");
  const drawerTriggerLabel = document.getElementById("drawerTriggerLabel");
  const mainContent = document.getElementById("mainContent");

  const tabPractice = document.getElementById("tabPractice");
  const tabCards = document.getElementById("tabCards");
  const practiceView = document.getElementById("practiceView");
  const cardsView = document.getElementById("cardsView");
  const cardsGrid = document.getElementById("cardsGrid");

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const questionCounter = document.getElementById("questionCounter");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const finishBtn = document.getElementById("finishBtn");
  const startOverBtn = document.getElementById("startOverBtn");

  const bottomNav = document.getElementById("bottomNav");
  const mobilePrevBtn = document.getElementById("mobilePrevBtn");
  const mobileNextBtn = document.getElementById("mobileNextBtn");
  const mobileFinishBtn = document.getElementById("mobileFinishBtn");

  const questionContainer = document.getElementById("questionContainer");
  const summaryContainer = document.getElementById("summaryContainer");
  const liveRegion = document.getElementById("liveRegion");

  const mobileNavQuery = window.matchMedia("(max-width: 900px)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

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

  function loadSession() {
    const fallback = { index: 0, view: "practice", pendingMulti: {} };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;

      const total = questions.length;
      const index =
        Number.isInteger(parsed.index) && parsed.index >= 0 && parsed.index < total
          ? parsed.index
          : 0;
      const view = parsed.view === "cards" ? "cards" : "practice";
      const restoredPending = {};

      if (parsed.pendingMulti && typeof parsed.pendingMulti === "object") {
        questions.forEach((q) => {
          if (!q.multiSelect) return;
          if (answers[q.id] !== undefined) return;
          const list = parsed.pendingMulti[q.id];
          if (!Array.isArray(list)) return;
          const required = q.selectCount || q.correct.length;
          const cleaned = [];
          list.forEach((n) => {
            if (
              Number.isInteger(n) &&
              n >= 0 &&
              n < q.options.length &&
              !cleaned.includes(n)
            ) {
              cleaned.push(n);
            }
          });
          if (cleaned.length > 0) {
            restoredPending[q.id] = cleaned.slice(0, required);
          }
        });
      }

      return { index, view, pendingMulti: restoredPending };
    } catch (_) {
      return fallback;
    }
  }

  function saveAnswers() {
    try {
      localStorage.setItem(STORAGE_KEY_ANSWERS, JSON.stringify(answers));
    } catch (_) {
      // Ignore storage quota or sandbox restrictions
    }
  }

  function saveSession() {
    try {
      localStorage.setItem(
        STORAGE_KEY_SESSION,
        JSON.stringify({
          index: currentIndex,
          view: activeView,
          pendingMulti
        })
      );
    } catch (_) {
      // Ignore storage quota or sandbox restrictions
    }
  }

  function announce(message) {
    if (!liveRegion) return;
    window.clearTimeout(announceTimer);
    liveRegion.textContent = "";
    announceTimer = window.setTimeout(() => {
      liveRegion.textContent = message;
    }, 40);
  }

  function confirmReset() {
    if (!window.confirm(START_OVER_MESSAGE)) return false;
    resetExam();
    return true;
  }

  function resetExam() {
    answers = {};
    pendingMulti = {};
    saveAnswers();
    currentIndex = 0;
    showingSummary = false;
    pendingExplanationReveal = false;
    scrollPositions = { practice: 0, cards: 0 };
    lastSidebarActiveIndex = -1;
    if (activeView !== "practice") {
      setView("practice");
    } else {
      render();
      mainContent.scrollTop = 0;
    }
    announce(`Exam reset. Question ${currentIndex + 1} of ${questions.length}.`);
    saveSession();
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
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    const label = isDark ? "Switch to light mode" : "Switch to dark mode";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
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

  // ---------- Sidebar / Question Navigator ----------

  function buildSidebar() {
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

        const dot = document.createElement("span");
        dot.className = "sidebar-dot";
        dot.setAttribute("aria-hidden", "true");

        const text = document.createElement("span");
        text.className = "sidebar-item-label";
        text.textContent = `Q${q.id}`;

        const state = document.createElement("span");
        state.className = "sidebar-state";
        state.setAttribute("aria-hidden", "true");

        btn.appendChild(dot);
        btn.appendChild(text);
        btn.appendChild(state);

        btn.addEventListener("click", () => {
          showingSummary = false;
          currentIndex = idx;
          pendingExplanationReveal = false;
          if (activeView !== "practice") {
            scrollPositions.practice = 0;
            setView("practice");
          } else {
            render();
            mainContent.scrollTop = 0;
          }
          closeDrawer();
        });

        fragment.appendChild(btn);
      });
    });

    sidebarList.innerHTML = "";
    sidebarList.appendChild(fragment);
    updateSidebar();
  }

  function updateSidebar() {
    const answeredCount = Object.keys(answers).length;
    sidebarProgress.textContent = `Answered: ${answeredCount} / ${questions.length}`;

    sidebarList.querySelectorAll(".sidebar-item").forEach((btn) => {
      const idx = Number(btn.dataset.index);
      const q = questions[idx];
      if (!q) return;

      const active = !showingSummary && idx === currentIndex;
      const chosen = answers[q.id];
      const isAnswered = chosen !== undefined;
      const isCorrect = isAnswered && isCorrectAnswer(q, chosen);

      btn.classList.toggle("active", active);
      btn.classList.toggle("correct", isAnswered && isCorrect);
      btn.classList.toggle("wrong", isAnswered && !isCorrect);

      if (active) {
        btn.setAttribute("aria-current", "true");
      } else {
        btn.removeAttribute("aria-current");
      }

      const stateText = !isAnswered
        ? "unanswered"
        : isCorrect
          ? "answered, correct"
          : "answered, incorrect";
      btn.setAttribute("aria-label", `Question ${q.id}, ${q.domain}, ${stateText}`);

      const stateEl = btn.querySelector(".sidebar-state");
      if (stateEl) {
        stateEl.textContent = isAnswered ? (isCorrect ? "✓" : "✗") : "";
        stateEl.classList.toggle("is-correct", isAnswered && isCorrect);
        stateEl.classList.toggle("is-wrong", isAnswered && !isCorrect);
      }
    });

    if (showingSummary) {
      lastSidebarActiveIndex = -1;
    } else if (lastSidebarActiveIndex !== currentIndex) {
      lastSidebarActiveIndex = currentIndex;
      scrollActiveSidebarIntoView();
    }
  }

  function scrollActiveSidebarIntoView(options = {}) {
    const center = Boolean(options.center);
    if (!sidebarList) return;
    const active = sidebarList.querySelector(".sidebar-item.active");
    if (!active) return;

    const listRect = sidebarList.getBoundingClientRect();
    if (listRect.height === 0) return;

    const itemRect = active.getBoundingClientRect();
    const fullyVisible =
      itemRect.top >= listRect.top - 1 && itemRect.bottom <= listRect.bottom + 1;
    if (fullyVisible && !center) return;

    let target;
    if (center) {
      target =
        sidebarList.scrollTop +
        (itemRect.top - listRect.top) -
        (listRect.height - itemRect.height) / 2;
    } else if (itemRect.top < listRect.top) {
      target = sidebarList.scrollTop + (itemRect.top - listRect.top) - 8;
    } else {
      target = sidebarList.scrollTop + (itemRect.bottom - listRect.bottom) + 8;
    }

    sidebarList.scrollTo({
      top: Math.max(0, target),
      behavior: reducedMotionQuery.matches ? "auto" : "smooth"
    });
  }

  // ---------- Mobile Drawer ----------

  function setInert(el, value) {
    if (!el) return;
    if (value) {
      el.setAttribute("inert", "");
      el.inert = true;
    } else {
      el.removeAttribute("inert");
      el.inert = false;
    }
  }

  function syncNavMode() {
    const isMobile = mobileNavQuery.matches;

    if (!isMobile) {
      drawerOpen = false;
      appShell.classList.remove("sidebar-open");
      sidebarBackdrop.hidden = true;
      setInert(sidebar, false);
      sidebar.removeAttribute("aria-hidden");
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
      setInert(mainEl, false);
      drawerTrigger.setAttribute("aria-expanded", "false");
      return;
    }

    if (drawerOpen) {
      appShell.classList.add("sidebar-open");
      sidebarBackdrop.hidden = false;
      setInert(sidebar, false);
      sidebar.removeAttribute("aria-hidden");
      sidebar.setAttribute("role", "dialog");
      sidebar.setAttribute("aria-modal", "true");
      setInert(mainEl, true);
      drawerTrigger.setAttribute("aria-expanded", "true");
    } else {
      appShell.classList.remove("sidebar-open");
      sidebarBackdrop.hidden = true;
      setInert(sidebar, true);
      sidebar.setAttribute("aria-hidden", "true");
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
      setInert(mainEl, false);
      drawerTrigger.setAttribute("aria-expanded", "false");
    }
  }

  function openDrawer() {
    if (!mobileNavQuery.matches || activeView !== "practice") return;
    if (drawerOpen) return;
    drawerOpen = true;
    syncNavMode();
    window.requestAnimationFrame(() => {
      scrollActiveSidebarIntoView({ center: true });
      if (sidebarCloseBtn) sidebarCloseBtn.focus({ preventScroll: true });
    });
  }

  function closeDrawer(options = {}) {
    const restoreFocus = options.restoreFocus !== false;
    if (!drawerOpen) return;
    drawerOpen = false;
    syncNavMode();
    if (restoreFocus && mobileNavQuery.matches && activeView === "practice") {
      drawerTrigger.focus({ preventScroll: true });
    }
  }

  function handleNavModeChange() {
    if (!mobileNavQuery.matches) {
      drawerOpen = false;
    }
    syncNavMode();
  }

  // ---------- Top / Bottom Controls ----------

  function renderTopControls() {
    const total = questions.length;
    const position = Math.min(currentIndex + 1, total);

    questionCounter.textContent = `${position} / ${total}`;
    questionCounter.setAttribute("aria-label", `Question ${position} of ${total}`);
    prevBtn.disabled = !showingSummary && currentIndex === 0;
    nextBtn.disabled = !showingSummary && currentIndex === total - 1;

    mobilePrevBtn.disabled = prevBtn.disabled;
    mobileNextBtn.disabled = nextBtn.disabled;
    bottomNav.classList.toggle("hidden", showingSummary || activeView !== "practice");

    drawerTriggerLabel.textContent = showingSummary ? "Questions" : `Q ${position}/${total}`;
    drawerTrigger.setAttribute(
      "aria-label",
      showingSummary
        ? "Open question navigator"
        : `Open question navigator, question ${position} of ${total}`
    );
  }

  // ---------- Question View ----------

  function revealExplanation() {
    const el = questionContainer.querySelector(".explanation");
    if (!el) return;

    const viewRect = mainContent.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    if (viewRect.height === 0) return;

    const fullyVisible =
      rect.top >= viewRect.top - 1 && rect.bottom <= viewRect.bottom + 1;
    if (fullyVisible) return;

    // If the explanation is taller than the viewport and already fills it, leave it.
    if (rect.top < viewRect.top && rect.bottom > viewRect.bottom) return;

    const target = Math.max(
      0,
      mainContent.scrollTop + (rect.top - viewRect.top) - 12
    );
    mainContent.scrollTo({
      top: target,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth"
    });
  }

  function updateMultiUI(q, requiredCount) {
    const pending = pendingMulti[q.id] || [];

    questionContainer.querySelectorAll(".option").forEach((btn) => {
      const optIdx = Number(btn.dataset.optionIndex);
      const selected = pending.includes(optIdx);
      btn.classList.toggle("selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });

    const submitBtn = document.getElementById("submitMultiBtn");
    const statusEl = questionContainer.querySelector(".multi-submit-status");
    const ready = pending.length === requiredCount;

    if (submitBtn) submitBtn.disabled = !ready;
    if (statusEl) {
      statusEl.textContent = ready
        ? `Selected ${pending.length} of ${requiredCount} options — ready to submit.`
        : `Selected ${pending.length} of ${requiredCount} options.`;
    }
  }

  function renderQuestion() {
    summaryContainer.classList.add("hidden");
    questionContainer.classList.remove("hidden");

    const q = questions[currentIndex];
    if (!q) return;

    if (lastAnnouncedQuestionId !== q.id) {
      lastAnnouncedQuestionId = q.id;
      announce(`Question ${q.id} of ${questions.length}.`);
    }

    const chosen = answers[q.id];
    const isAnswered = chosen !== undefined;
    const isMulti = Boolean(q.multiSelect);
    const requiredCount = isMulti ? q.selectCount || q.correct.length : 1;
    const currentPending = isMulti && !isAnswered ? pendingMulti[q.id] || [] : [];
    const pendingReady = currentPending.length === requiredCount;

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
              ${pendingReady ? "" : "disabled"}
            >
              Submit Answer
            </button>
            <span class="multi-submit-status" role="status" aria-live="polite">
              ${
                pendingReady
                  ? `Selected ${currentPending.length} of ${requiredCount} options — ready to submit.`
                  : `Selected ${currentPending.length} of ${requiredCount} options.`
              }
            </span>
          </div>
        `
        : "";

    const explanationHtml = isAnswered
      ? `
        <div class="explanation">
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
            updateMultiUI(q, requiredCount);
            saveSession();
          } else {
            const correct = isCorrectAnswer(q, selected);
            answers[q.id] = selected;
            saveAnswers();
            pendingExplanationReveal = true;
            render();
            announce(
              `${correct ? "Correct" : "Incorrect"}. Explanation shown below.`
            );
          }
        });
      });

      const submitMultiBtn = document.getElementById("submitMultiBtn");
      if (submitMultiBtn) {
        submitMultiBtn.addEventListener("click", () => {
          const picked = pendingMulti[q.id] || [];
          if (picked.length !== requiredCount) return;
          const sorted = [...picked].sort((a, b) => a - b);
          const correct = isCorrectAnswer(q, sorted);
          answers[q.id] = sorted;
          delete pendingMulti[q.id];
          saveAnswers();
          pendingExplanationReveal = true;
          render();
          announce(`${correct ? "Correct" : "Incorrect"}. Explanation shown below.`);
        });
      }
    }
  }

  // ---------- Summary View ----------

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
    lastAnnouncedQuestionId = null;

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
      <div class="summary-breakdown">
        ${breakdownHtml}
      </div>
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
        pendingExplanationReveal = true;
        mainContent.scrollTop = 0;
        render();
      });
    });

    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", confirmReset);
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

  // ---------- Decision Cards & Views ----------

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

  function setView(view, options = {}) {
    const initial = Boolean(options.initial);
    if (!initial && view === activeView) {
      closeDrawer({ restoreFocus: false });
      return;
    }

    if (activeView === "cards") {
      scrollPositions.cards = mainContent.scrollTop;
    } else {
      scrollPositions.practice = mainContent.scrollTop;
    }

    closeDrawer({ restoreFocus: false });
    activeView = view;
    const isCards = view === "cards";

    appShell.classList.toggle("study-mode", isCards);
    tabPractice.classList.toggle("active", !isCards);
    tabPractice.setAttribute("aria-selected", String(!isCards));
    tabCards.classList.toggle("active", isCards);
    tabCards.setAttribute("aria-selected", String(isCards));

    practiceView.classList.toggle("hidden", isCards);
    cardsView.classList.toggle("hidden", !isCards);

    if (!isCards) {
      render();
    } else {
      renderTopControls();
      saveSession();
    }
    mainContent.scrollTop = isCards
      ? scrollPositions.cards
      : initial
        ? 0
        : scrollPositions.practice;
  }

  function render() {
    updateSidebar();
    renderTopControls();
    if (showingSummary) {
      renderSummary();
    } else {
      renderQuestion();
    }
    if (pendingExplanationReveal) {
      pendingExplanationReveal = false;
      revealExplanation();
    }
    saveSession();
  }

  // ---------- Navigation Actions ----------

  function goPrev() {
    if (showingSummary) {
      showingSummary = false;
    } else if (currentIndex > 0) {
      currentIndex -= 1;
    }
    pendingExplanationReveal = false;
    render();
    mainContent.scrollTop = 0;
  }

  function goNext() {
    if (showingSummary) {
      showingSummary = false;
    } else if (currentIndex < questions.length - 1) {
      currentIndex += 1;
    }
    pendingExplanationReveal = false;
    render();
    mainContent.scrollTop = 0;
  }

  function finishExam() {
    showingSummary = true;
    pendingExplanationReveal = false;
    closeDrawer({ restoreFocus: false });
    render();
    mainContent.scrollTop = 0;
    announce("Exam complete. Review your score and missed questions.");
  }

  // ---------- Event Listeners ----------

  tabPractice.addEventListener("click", () => setView("practice"));
  tabCards.addEventListener("click", () => setView("cards"));

  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-theme");
    applyTheme(isDark ? "light" : "dark");
  });

  prevBtn.addEventListener("click", goPrev);
  mobilePrevBtn.addEventListener("click", goPrev);

  nextBtn.addEventListener("click", goNext);
  mobileNextBtn.addEventListener("click", goNext);

  finishBtn.addEventListener("click", finishExam);
  mobileFinishBtn.addEventListener("click", finishExam);

  startOverBtn.addEventListener("click", confirmReset);
  drawerStartOverBtn.addEventListener("click", () => {
    if (confirmReset()) {
      closeDrawer();
    }
  });

  drawerTrigger.addEventListener("click", () => {
    if (drawerOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  sidebarCloseBtn.addEventListener("click", () => closeDrawer());
  sidebarBackdrop.addEventListener("click", () => closeDrawer());

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawerOpen) {
      event.preventDefault();
      closeDrawer();
    }
  });

  sidebar.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !drawerOpen) return;
    const focusables = Array.from(
      sidebar.querySelectorAll("button:not([disabled])")
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !sidebar.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (typeof mobileNavQuery.addEventListener === "function") {
    mobileNavQuery.addEventListener("change", handleNavModeChange);
  } else if (typeof mobileNavQuery.addListener === "function") {
    mobileNavQuery.addListener(handleNavModeChange);
  }

  // Boot
  initTheme();
  renderDecisionCards();
  buildSidebar();
  if (session.view === "cards") {
    setView("cards", { initial: true });
  } else {
    render();
  }
  handleNavModeChange();
})();
