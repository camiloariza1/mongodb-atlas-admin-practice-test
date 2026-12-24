(function () {
  "use strict";

  const STORAGE_KEY_BUILTIN_ANSWERS = "atlas_admin_practice_answers_v2";
  const STORAGE_KEY_CUSTOM_ANSWERS = "atlas_admin_custom_answers_v1";
  const STORAGE_KEY_CUSTOM_QUESTIONS = "atlas_admin_custom_questions_v1";
  const STORAGE_KEY_THEME = "atlas_admin_practice_theme_v1";
  const LETTERS = ["A", "B", "C", "D", "E", "F"];

  const builtinQuestions = window.QUESTIONS || [];
  const builtinDomains = window.EXAM_DOMAINS || [];
  const decisionCards = window.DECISION_CARDS || [];

  const SAMPLE_TEMPLATE = [
    {
      domain: "Custom Study Set",
      situation: "A collection named `products` contains `category` and `revenue` fields.",
      prompt: "Which aggregation stage order returns the top 3 highest-grossing electronics products most efficiently?",
      options: [
        "$limit -> $sort -> $match",
        "$match -> $limit -> $sort",
        "$match -> $sort -> $limit",
        "$sort -> $match -> $limit"
      ],
      correct: 2,
      explanation: "Why C: Filtering with `$match` first reduces the dataset and can use an index, then `$sort` orders the filtered docs, and `$limit` returns the top 3."
    },
    {
      domain: "Custom Study Set",
      multiSelect: true,
      selectCount: 2,
      situation: "You are hardening a production M30 cluster on MongoDB Atlas.",
      prompt: "Which TWO practices follow MongoDB Atlas security best practices?",
      options: [
        "Use Private Endpoints instead of `0.0.0.0/0` in the IP Access List",
        "Assign least-privilege Custom Database Roles per microservice",
        "Disable TLS encryption in transit to save CPU",
        "Share one `atlasAdmin` user across all services"
      ],
      correct: [0, 1],
      explanation: "Why A & B: Private Endpoints isolate network traffic and least-privilege roles limit blast radius. TLS cannot be disabled in Atlas, and sharing `atlasAdmin` violates least privilege."
    }
  ];

  // Application state
  let activeBank = "builtin"; // "builtin" | "custom"
  let activeView = "practice"; // "practice" | "cards"
  let showingSummary = false;
  let showingCustomManager = false;
  let customFeedback = null; // { type: "error" | "success", text: string }

  const bankIndex = { builtin: 0, custom: 0 };
  const bankAnswers = {
    builtin: loadJson(STORAGE_KEY_BUILTIN_ANSWERS, {}),
    custom: loadJson(STORAGE_KEY_CUSTOM_ANSWERS, {})
  };
  let customQuestions = loadJson(STORAGE_KEY_CUSTOM_QUESTIONS, []);
  let pendingMulti = {};

  // DOM references
  const appShell = document.getElementById("appShell");
  const sidebarProgress = document.getElementById("sidebarProgress");
  const sidebarList = document.getElementById("sidebarList");
  const manageCustomBtn = document.getElementById("manageCustomBtn");
  const mainContent = document.getElementById("mainContent");

  const bankBuiltinBtn = document.getElementById("bankBuiltin");
  const bankCustomBtn = document.getElementById("bankCustom");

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

  const questionContainer = document.getElementById("questionContainer");
  const summaryContainer = document.getElementById("summaryContainer");

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota or sandbox restrictions
    }
  }

  function getActiveQuestions() {
    return activeBank === "custom" ? customQuestions : builtinQuestions;
  }

  function getActiveDomains(qs) {
    if (activeBank === "builtin") return builtinDomains;
    const seen = [];
    qs.forEach((q) => {
      const d = q.domain || "Custom Questions";
      if (!seen.includes(d)) seen.push(d);
    });
    return seen;
  }

  function getActiveAnswers() {
    return bankAnswers[activeBank];
  }

  function saveActiveAnswers() {
    const key =
      activeBank === "custom"
        ? STORAGE_KEY_CUSTOM_ANSWERS
        : STORAGE_KEY_BUILTIN_ANSWERS;
    saveJson(key, bankAnswers[activeBank]);
  }

  function hasAnswerKey(q) {
    if (!q) return false;
    if (q.multiSelect) {
      return Array.isArray(q.correct) && q.correct.length > 0;
    }
    return Number.isInteger(q.correct);
  }

  function isCorrectAnswer(q, chosen) {
    if (chosen === undefined || !hasAnswerKey(q)) return false;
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
    applyTheme(saved === "dark" ? "dark" : "light");
  }

  function normalizeCustomQuestions(rawList) {
    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error("JSON must be a non-empty array of question objects.");
    }
    return rawList.map((item, idx) => {
      if (!item || typeof item !== "object") {
        throw new Error(`Item #${idx + 1} must be an object.`);
      }
      const prompt = String(item.prompt || item.question || "").trim();
      if (!prompt) {
        throw new Error(`Item #${idx + 1} is missing a "prompt" (or "question") string.`);
      }
      if (!Array.isArray(item.options) || item.options.length < 2 || item.options.length > 6) {
        throw new Error(`Item #${idx + 1} must have an "options" array with 2 to 6 choices.`);
      }
      const options = item.options.map((o) => String(o));
      const rawType = String(item.type || "").toLowerCase();
      const rawSelectCount = Number(item.select_count ?? item.selectCount ?? 0);
      const isMulti = Boolean(
        item.multiSelect ||
          Array.isArray(item.correct) ||
          rawType === "multiple_choice" ||
          rawType === "multi_select" ||
          rawSelectCount > 1
      );

      let correct = null;
      const hasRawCorrect = item.correct !== undefined && item.correct !== null;

      if (hasRawCorrect) {
        if (isMulti) {
          if (!Array.isArray(item.correct) || item.correct.length < 2) {
            throw new Error(`Item #${idx + 1} is multi-select and needs a "correct" array of at least 2 option indices (0-based).`);
          }
          correct = item.correct.map(Number);
          if (correct.some((n) => !Number.isInteger(n) || n < 0 || n >= options.length)) {
            throw new Error(`Item #${idx + 1} has an out-of-range index in "correct".`);
          }
        } else {
          correct = Number(item.correct);
          if (!Number.isInteger(correct) || correct < 0 || correct >= options.length) {
            throw new Error(`Item #${idx + 1} needs a 0-based integer "correct" index (0 to ${options.length - 1}).`);
          }
        }
      }

      const selectCount = isMulti
        ? rawSelectCount >= 2
          ? rawSelectCount
          : Array.isArray(correct)
          ? correct.length
          : 2
        : 1;

      const parsedId = Number(item.id ?? item.number);
      const id = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : idx + 1;
      const code = typeof item.code === "string" && item.code.trim() ? item.code : null;

      return {
        id,
        domain: String(item.domain || "Custom Questions").trim() || "Custom Questions",
        situation: String(item.situation || "").trim(),
        prompt,
        code,
        options,
        multiSelect: isMulti,
        selectCount,
        correct,
        explanation: String(
          item.explanation ||
            (correct === null
              ? "No answer key included in this imported question."
              : isMulti
              ? `Correct answers: ${correct.map((i) => LETTERS[i]).join(" & ")}.`
              : `Correct answer: ${LETTERS[correct]}.`)
        ).trim()
      };
    });
  }

  function renderBankTabs() {
    bankBuiltinBtn.textContent = `Built-in (${builtinQuestions.length})`;
    bankCustomBtn.textContent = `Custom Set (${customQuestions.length})`;

    const isCustom = activeBank === "custom";
    bankBuiltinBtn.classList.toggle("active", !isCustom);
    bankBuiltinBtn.setAttribute("aria-selected", String(!isCustom));
    bankCustomBtn.classList.toggle("active", isCustom);
    bankCustomBtn.setAttribute("aria-selected", String(isCustom));

    manageCustomBtn.classList.toggle("hidden", !isCustom);
  }

  function renderSidebar() {
    const qs = getActiveQuestions();
    const domains = getActiveDomains(qs);
    const answers = getActiveAnswers();
    const currentIndex = bankIndex[activeBank] || 0;

    const answeredCount = qs.filter((q) => answers[q.id] !== undefined).length;
    sidebarProgress.textContent = `Answered: ${answeredCount} / ${qs.length}`;

    const fragment = document.createDocumentFragment();

    if (qs.length === 0) {
      const empty = document.createElement("div");
      empty.className = "sidebar-group-label";
      empty.textContent = "No custom questions yet";
      fragment.appendChild(empty);
      sidebarList.innerHTML = "";
      sidebarList.appendChild(fragment);
      return;
    }

    domains.forEach((domain) => {
      const groupQuestions = qs
        .map((q, idx) => ({ q, idx }))
        .filter((item) => (item.q.domain || "Custom Questions") === domain);

      if (groupQuestions.length === 0) return;

      const label = document.createElement("div");
      label.className = "sidebar-group-label";
      label.textContent = domain;
      fragment.appendChild(label);

      groupQuestions.forEach(({ q, idx }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sidebar-item";
        btn.id = `sidebar-q-${activeBank}-${q.id}`;
        btn.dataset.index = String(idx);

        if (!showingSummary && !showingCustomManager && idx === currentIndex) {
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
          showingCustomManager = false;
          bankIndex[activeBank] = idx;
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
    const qs = getActiveQuestions();
    const currentIndex = bankIndex[activeBank] || 0;
    if (qs.length === 0) {
      questionCounter.textContent = "0 / 0";
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      finishBtn.disabled = true;
      return;
    }
    finishBtn.disabled = false;
    questionCounter.textContent = `${currentIndex + 1} / ${qs.length}`;
    prevBtn.disabled = !showingSummary && !showingCustomManager && currentIndex === 0;
    nextBtn.disabled =
      !showingSummary && !showingCustomManager && currentIndex === qs.length - 1;
  }

  function renderCustomManager() {
    summaryContainer.classList.add("hidden");
    questionContainer.classList.remove("hidden");

    const feedbackHtml = customFeedback
      ? `<div class="${customFeedback.type === "error" ? "custom-error" : "custom-success"}">${escapeHtml(customFeedback.text)}</div>`
      : "";

    const existingJson =
      customQuestions.length > 0 ? JSON.stringify(customQuestions, null, 2) : "";

    const schemaSnippet = escapeHtml(JSON.stringify(SAMPLE_TEMPLATE[0], null, 2));

    questionContainer.innerHTML = `
      <div class="custom-panel">
        <h2>Custom Question Set (Local Only)</h2>
        <p class="custom-panel-desc">
          Import your own study questions as JSON to practice them in this exact interface alongside the built-in 70-question bank.
        </p>
        <div class="custom-privacy-note">
          Private to your browser: imported questions and answers are stored only in your local browser storage and are never uploaded to the server.
        </div>
        ${feedbackHtml}
        <div class="custom-actions-bar">
          <label class="btn btn-secondary custom-file-label">
            Upload .json File
            <input id="customFileInput" type="file" accept=".json,application/json" />
          </label>
          <button id="loadSampleBtn" class="btn btn-secondary" type="button">
            Load Sample Template
          </button>
          ${
            customQuestions.length > 0
              ? `
                <button id="exportCustomBtn" class="btn btn-secondary" type="button">
                  Download JSON
                </button>
                <button id="clearCustomBtn" class="btn btn-danger" type="button">
                  Clear Custom Set
                </button>
              `
              : ""
          }
        </div>
        <textarea
          id="customJsonInput"
          class="custom-textarea"
          placeholder="Paste a JSON array of questions here..."
          aria-label="Custom questions JSON"
        >${escapeHtml(existingJson)}</textarea>
        <div class="custom-actions-bar">
          <button id="importCustomBtn" class="btn btn-primary" type="button">
            Save &amp; Start Custom Set
          </button>
          ${
            customQuestions.length > 0
              ? `<button id="cancelCustomBtn" class="btn btn-secondary" type="button">Back to Questions</button>`
              : ""
          }
        </div>
        <div class="custom-schema">
          <strong>JSON Format:</strong> Provide an array of objects. Supports both <code>prompt</code>/<code>question</code>, optional <code>number</code>, <code>domain</code>, <code>situation</code>, <code>code</code>, <code>type</code> (<code>"single_choice"</code> or <code>"multiple_choice"</code>), <code>select_count</code>, and optional <code>correct</code> (0-based integer or array; omit for ungraded study mode).
          <pre>${schemaSnippet}</pre>
        </div>
      </div>
    `;

    const textarea = document.getElementById("customJsonInput");
    const fileInput = document.getElementById("customFileInput");
    const loadSampleBtn = document.getElementById("loadSampleBtn");
    const importBtn = document.getElementById("importCustomBtn");
    const exportBtn = document.getElementById("exportCustomBtn");
    const clearBtn = document.getElementById("clearCustomBtn");
    const cancelBtn = document.getElementById("cancelCustomBtn");

    if (fileInput) {
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          textarea.value = String(reader.result || "");
        };
        reader.readAsText(file);
      });
    }

    if (loadSampleBtn) {
      loadSampleBtn.addEventListener("click", () => {
        textarea.value = JSON.stringify(SAMPLE_TEMPLATE, null, 2);
        customFeedback = {
          type: "success",
          text: "Sample template loaded. Click 'Save & Start Custom Set' to try it out."
        };
        renderCustomManager();
        const ta = document.getElementById("customJsonInput");
        if (ta) ta.value = JSON.stringify(SAMPLE_TEMPLATE, null, 2);
      });
    }

    if (importBtn) {
      importBtn.addEventListener("click", () => {
        try {
          const parsed = JSON.parse(textarea.value);
          const normalized = normalizeCustomQuestions(parsed);
          customQuestions = normalized;
          saveJson(STORAGE_KEY_CUSTOM_QUESTIONS, customQuestions);
          bankAnswers.custom = {};
          saveJson(STORAGE_KEY_CUSTOM_ANSWERS, {});
          bankIndex.custom = 0;
          pendingMulti = {};
          customFeedback = null;
          showingCustomManager = false;
          showingSummary = false;
          render();
          mainContent.scrollTop = 0;
        } catch (err) {
          customFeedback = {
            type: "error",
            text: err && err.message ? err.message : "Invalid JSON."
          };
          const currentVal = textarea.value;
          renderCustomManager();
          const ta = document.getElementById("customJsonInput");
          if (ta) ta.value = currentVal;
        }
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(customQuestions, null, 2)], {
          type: "application/json"
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "custom-atlas-questions.json";
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        customQuestions = [];
        bankAnswers.custom = {};
        bankIndex.custom = 0;
        pendingMulti = {};
        saveJson(STORAGE_KEY_CUSTOM_QUESTIONS, []);
        saveJson(STORAGE_KEY_CUSTOM_ANSWERS, {});
        customFeedback = {
          type: "success",
          text: "Custom set cleared from your browser."
        };
        showingCustomManager = true;
        render();
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        customFeedback = null;
        showingCustomManager = false;
        render();
      });
    }
  }

  function renderQuestion() {
    const qs = getActiveQuestions();
    if (activeBank === "custom" && (qs.length === 0 || showingCustomManager)) {
      renderCustomManager();
      return;
    }

    summaryContainer.classList.add("hidden");
    questionContainer.classList.remove("hidden");

    const currentIndex = bankIndex[activeBank] || 0;
    const q = qs[currentIndex];
    if (!q) return;

    const answers = getActiveAnswers();
    const chosen = answers[q.id];
    const isAnswered = chosen !== undefined;
    const isGraded = hasAnswerKey(q);
    const isMulti = Boolean(q.multiSelect);
    const requiredCount = isMulti
      ? q.selectCount || (Array.isArray(q.correct) ? q.correct.length : 2)
      : 1;
    const pendingKey = `${activeBank}:${q.id}`;
    const currentPending = isMulti && !isAnswered ? pendingMulti[pendingKey] || [] : [];

    const optionsHtml = q.options
      .map((optText, optIdx) => {
        let stateClass = "";
        if (isAnswered) {
          stateClass = "locked";
          const wasChosen = isMulti
            ? Array.isArray(chosen) && chosen.includes(optIdx)
            : optIdx === chosen;

          if (!isGraded) {
            stateClass += wasChosen ? " selected" : " dimmed";
          } else {
            const isRightOpt = isMulti
              ? q.correct.includes(optIdx)
              : optIdx === q.correct;

            if (isRightOpt) {
              stateClass += " correct";
            } else if (wasChosen) {
              stateClass += " wrong";
            } else {
              stateClass += " dimmed";
            }
          }
        } else if (isMulti && currentPending.includes(optIdx)) {
          stateClass = "selected";
        }

        return `
          <button
            type="button"
            class="option ${stateClass}"
            id="option-${activeBank}-${q.id}-${LETTERS[optIdx]}"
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
          <strong>${
            !isGraded
              ? "Answer recorded (ungraded)."
              : isCorrectAnswer(q, chosen)
              ? "Correct!"
              : "Incorrect."
          }</strong>
          ${formatText(q.explanation)}
        </div>
      `
      : "";

    const multiBadgeHtml = isMulti
      ? `<span class="q-multi-badge">Choose ${requiredCount} options</span>`
      : "";

    const ungradedBadgeHtml = !isGraded
      ? `<span class="q-multi-badge">Study Mode (No Key)</span>`
      : "";

    const selectHintHtml = isMulti
      ? `<p class="q-select-hint">Select ${requiredCount} options, then click Submit Answer.</p>`
      : "";

    const situationHtml = q.situation
      ? `<div class="q-situation">${formatText(q.situation)}</div>`
      : "";

    const codeHtml = q.code
      ? `<pre class="q-code-block"><code>${escapeHtml(q.code)}</code></pre>`
      : "";

    questionContainer.innerHTML = `
      <div class="q-meta">
        <span class="q-number">Question ${q.id}</span>
        <span class="q-scenario">${escapeHtml(q.domain || "Custom Questions")}</span>
        ${multiBadgeHtml}
        ${ungradedBadgeHtml}
      </div>
      ${situationHtml}
      <h2 class="q-prompt">${formatText(q.prompt)}</h2>
      ${codeHtml}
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
            const existing = pendingMulti[pendingKey] ? [...pendingMulti[pendingKey]] : [];
            const pos = existing.indexOf(selected);
            if (pos >= 0) {
              existing.splice(pos, 1);
            } else if (existing.length < requiredCount) {
              existing.push(selected);
            }
            pendingMulti[pendingKey] = existing;
            renderQuestion();
          } else {
            answers[q.id] = selected;
            saveActiveAnswers();
            render();
          }
        });
      });

      const submitMultiBtn = document.getElementById("submitMultiBtn");
      if (submitMultiBtn) {
        submitMultiBtn.addEventListener("click", () => {
          const picked = pendingMulti[pendingKey] || [];
          if (picked.length !== requiredCount) return;
          answers[q.id] = [...picked].sort((a, b) => a - b);
          delete pendingMulti[pendingKey];
          saveActiveAnswers();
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
    const qs = getActiveQuestions();
    if (qs.length === 0) {
      showingSummary = false;
      renderCustomManager();
      return;
    }

    questionContainer.classList.add("hidden");
    summaryContainer.classList.remove("hidden");

    const domains = getActiveDomains(qs);
    const answers = getActiveAnswers();

    let answered = 0;
    let graded = 0;
    let correct = 0;
    let incorrect = 0;
    let ungraded = 0;
    const missedByDomain = {};

    qs.forEach((q, idx) => {
      const chosen = answers[q.id];
      if (chosen !== undefined) {
        answered += 1;
        if (!hasAnswerKey(q)) {
          ungraded += 1;
        } else {
          graded += 1;
          if (isCorrectAnswer(q, chosen)) {
            correct += 1;
          } else {
            incorrect += 1;
            const d = q.domain || "Custom Questions";
            if (!missedByDomain[d]) {
              missedByDomain[d] = [];
            }
            missedByDomain[d].push({ q, idx, chosen });
          }
        }
      }
    });

    const unanswered = qs.length - answered;
    const pct = graded > 0 ? Math.round((correct / graded) * 100) : null;

    const warningHtml =
      unanswered > 0
        ? `<p class="summary-warning">⚠ ${unanswered} question${unanswered === 1 ? "" : "s"} not answered.</p>`
        : "";

    let breakdownHtml = "";
    if (answered === 0) {
      breakdownHtml = `<p class="summary-subtitle">Select any question in the sidebar to begin practicing.</p>`;
    } else if (graded === 0) {
      breakdownHtml = `<p class="summary-subtitle">All ${ungraded} answered question(s) are ungraded (no answer key was included in the imported JSON).</p>`;
    } else if (incorrect === 0) {
      breakdownHtml = `<p class="summary-all-correct">All graded answered questions correct!</p>`;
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
                  ${q.situation ? `<p class="missed-situation">${formatText(q.situation)}</p>` : ""}
                  <p class="missed-prompt">${formatText(q.prompt)}</p>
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

    const bankLabel = activeBank === "custom" ? "Custom Set" : "Built-in Bank";

    summaryContainer.innerHTML = `
      <h2 class="summary-title">Exam Complete (${bankLabel})</h2>
      <p class="summary-subtitle">You answered ${answered} of ${qs.length} questions${ungraded > 0 ? ` (${ungraded} ungraded)` : ""}.</p>
      ${warningHtml}
      <div class="score-grid">
        <div class="score-card">
          <div class="score-value score-pct">${pct === null ? "—" : `${pct}%`}</div>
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
          Restart ${bankLabel}
        </button>
        <button id="backToQuestionsBtn" class="btn btn-secondary" type="button">
          Return to Questions
        </button>
      </div>
    `;

    summaryContainer.querySelectorAll("[data-jump-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bankIndex[activeBank] = Number(btn.dataset.jumpIndex);
        showingSummary = false;
        showingCustomManager = false;
        render();
        mainContent.scrollTop = 0;
      });
    });

    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        bankAnswers[activeBank] = {};
        saveActiveAnswers();
        bankIndex[activeBank] = 0;
        pendingMulti = {};
        showingSummary = false;
        showingCustomManager = false;
        render();
        mainContent.scrollTop = 0;
      });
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

  function setBank(bank) {
    activeBank = bank;
    showingSummary = false;
    customFeedback = null;
    showingCustomManager = bank === "custom" && customQuestions.length === 0;
    if (activeView !== "practice") {
      setView("practice");
    } else {
      render();
    }
    mainContent.scrollTop = 0;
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
    renderBankTabs();
    renderSidebar();
    renderTopControls();
    if (showingSummary) {
      renderSummary();
    } else {
      renderQuestion();
    }
  }

  // Event listeners
  bankBuiltinBtn.addEventListener("click", () => setBank("builtin"));
  bankCustomBtn.addEventListener("click", () => setBank("custom"));

  manageCustomBtn.addEventListener("click", () => {
    showingSummary = false;
    showingCustomManager = true;
    customFeedback = null;
    render();
    mainContent.scrollTop = 0;
  });

  tabPractice.addEventListener("click", () => setView("practice"));
  tabCards.addEventListener("click", () => setView("cards"));

  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-theme");
    applyTheme(isDark ? "light" : "dark");
  });

  prevBtn.addEventListener("click", () => {
    if (showingSummary || showingCustomManager) {
      showingSummary = false;
      showingCustomManager = false;
    } else if (bankIndex[activeBank] > 0) {
      bankIndex[activeBank] -= 1;
    }
    render();
    mainContent.scrollTop = 0;
  });

  nextBtn.addEventListener("click", () => {
    const qs = getActiveQuestions();
    if (showingSummary || showingCustomManager) {
      showingSummary = false;
      showingCustomManager = false;
    } else if (bankIndex[activeBank] < qs.length - 1) {
      bankIndex[activeBank] += 1;
    }
    render();
    mainContent.scrollTop = 0;
  });

  finishBtn.addEventListener("click", () => {
    showingCustomManager = false;
    showingSummary = true;
    render();
    mainContent.scrollTop = 0;
  });

  // Boot
  initTheme();
  renderDecisionCards();
  render();
})();
