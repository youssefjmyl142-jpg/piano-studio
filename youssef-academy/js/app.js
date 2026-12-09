/**
 * Youssef Academy - Main Application Script (Vanilla JavaScript)
 * Features:
 * - Smooth navigation & active state highlighting
 * - Web Audio API interactive 2-octave keyboard & scale player
 * - 20-lecture completion checklist + post-lecture quiz persisted in localStorage
 * - Student registration with validation, clean name formatting & localStorage persistence
 * - Clearly documented sendRegistrationToBackend(studentData) hook for Sheets/Firebase/Supabase
 * - Dynamic Certificate of Completion with Print / Save as PDF support
 */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    completedLectures: "youssef_academy_en_completed_v1",
    quizPassed: "youssef_academy_en_quiz_passed_v1",
    studentRecord: "youssef_academy_en_student_v1"
  };

  // Note frequencies (C3 to C5) for Web Audio API playback
  const NOTE_FREQUENCIES = {
    C3: 130.81, "C#3": 138.59, D3: 146.83, "D#3": 155.56, E3: 164.81, F3: 174.61,
    "F#3": 185.00, G3: 196.00, "G#3": 207.65, A3: 220.00, "A#3": 233.08, B3: 246.94,
    C4: 261.63, "C#4": 277.18, D4: 293.66, "D#4": 311.13, E4: 329.63, F4: 349.23,
    "F#4": 369.99, G4: 392.00, "G#4": 415.30, A4: 440.00, "A#4": 466.16, B4: 493.88,
    C5: 523.25, "C#5": 554.37, D5: 587.33, "D#5": 622.25, E5: 659.25
  };

  // Interactive 2-octave keyboard keys layout (C3 to E5)
  const KEYBOARD_KEYS = [
    { note: "C3", label: "C3", black: false },
    { note: "C#3", label: "C#", black: true, offset: 32 },
    { note: "D3", label: "D3", black: false },
    { note: "D#3", label: "D#", black: true, offset: 78 },
    { note: "E3", label: "E3", black: false },
    { note: "F3", label: "F3", black: false },
    { note: "F#3", label: "F#", black: true, offset: 170 },
    { note: "G3", label: "G3", black: false },
    { note: "G#3", label: "G#", black: true, offset: 216 },
    { note: "A3", label: "A3", black: false },
    { note: "A#3", label: "Bb", black: true, offset: 262 },
    { note: "B3", label: "B3", black: false },

    { note: "C4", label: "C4 (A)", black: false, shortcut: "a" },
    { note: "C#4", label: "C#", black: true, offset: 354, shortcut: "w" },
    { note: "D4", label: "D4 (S)", black: false, shortcut: "s" },
    { note: "D#4", label: "Eb", black: true, offset: 400, shortcut: "e" },
    { note: "E4", label: "E4 (D)", black: false, shortcut: "d" },
    { note: "F4", label: "F4 (F)", black: false, shortcut: "f" },
    { note: "F#4", label: "F#", black: true, offset: 492, shortcut: "t" },
    { note: "G4", label: "G4 (G)", black: false, shortcut: "g" },
    { note: "G#4", label: "G#", black: true, offset: 538, shortcut: "y" },
    { note: "A4", label: "A4 (H)", black: false, shortcut: "h" },
    { note: "A#4", label: "Bb", black: true, offset: 584, shortcut: "u" },
    { note: "B4", label: "B4 (J)", black: false, shortcut: "j" },
    { note: "C5", label: "C5 (K)", black: false, shortcut: "k" },
    { note: "D5", label: "D5", black: false }
  ];

  // Application State
  const state = {
    activeFilter: "all",
    activeScale: "c-major",
    completedLectures: loadJson(STORAGE_KEYS.completedLectures, []),
    quizPassed: loadJson(STORAGE_KEYS.quizPassed, false),
    student: loadJson(STORAGE_KEYS.studentRecord, null),
    audioCtx: null
  };

  // ==================== INITIALIZATION ====================
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initInteractiveKeyboard();
    initCurriculum();
    initQuiz();
    initRegistrationForm();
    initCertificateSection();
    refreshAllProgressUI();
  });

  // ==================== STORAGE HELPERS ====================
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn("Unable to save to localStorage:", err);
    }
  }

  // ==================== HEADER & NAVIGATION ====================
  function initNavigation() {
    const toggleBtn = document.getElementById("nav-toggle-btn");
    const nav = document.getElementById("primary-nav");
    const links = document.querySelectorAll(".nav-link");

    if (toggleBtn && nav) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    links.forEach((link) => {
      link.addEventListener("click", () => {
        if (nav && nav.classList.contains("open")) {
          nav.classList.remove("open");
          if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
        }
        links.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
      });
    });

    // Update active link on scroll
    const sectionIds = ["overview", "curriculum", "register", "certificate"];
    window.addEventListener("scroll", () => {
      const scrollPos = window.scrollY + 130;
      let currentId = "overview";
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          currentId = id;
        }
      });
      links.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === currentId);
      });
    });
  }

  // ==================== WEB AUDIO API KEYBOARD ====================
  function getAudioContext() {
    if (!state.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }
    return state.audioCtx;
  }

  function playNote(noteName, durationSec = 0.75) {
    const freq = NOTE_FREQUENCIES[noteName];
    const ctx = getAudioContext();
    if (!freq || !ctx) return;

    const now = ctx.currentTime;
    const oscMain = ctx.createOscillator();
    const oscHarmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscMain.type = "triangle";
    oscMain.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = "sine";
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 4, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + durationSec);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    oscMain.connect(filter);
    oscHarmonic.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    oscMain.start(now);
    oscHarmonic.start(now);
    oscMain.stop(now + durationSec);
    oscHarmonic.stop(now + durationSec);

    const keyEl = document.querySelector(`.keyboard-bed [data-note="${noteName}"]`);
    if (keyEl) {
      keyEl.classList.add("active");
      setTimeout(() => keyEl.classList.remove("active"), 180);
    }
  }

  function initInteractiveKeyboard() {
    const scaleSelect = document.getElementById("scale-selector");
    const playScaleBtn = document.getElementById("play-scale-btn");

    renderKeyboardKeys();

    if (scaleSelect) {
      scaleSelect.addEventListener("change", () => {
        state.activeScale = scaleSelect.value;
        renderKeyboardKeys();
      });
    }

    if (playScaleBtn) {
      playScaleBtn.addEventListener("click", () => {
        const scaleObj = window.YOUSSEF_ACADEMY_DATA.scales[state.activeScale];
        if (!scaleObj) return;
        scaleObj.notes.forEach((note, index) => {
          setTimeout(() => playNote(note, 0.7), index * 240);
        });
      });
    }

    // Computer keyboard shortcut support (A–K row)
    window.addEventListener("keydown", (event) => {
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "select" || tag === "textarea") return;

      const pressed = event.key.toLowerCase();
      const matched = KEYBOARD_KEYS.find((k) => k.shortcut === pressed);
      if (matched) {
        event.preventDefault();
        playNote(matched.note);
      }
    });
  }

  function renderKeyboardKeys() {
    const bed = document.getElementById("interactive-keyboard");
    const desc = document.getElementById("scale-description");
    if (!bed) return;

    const scaleObj = window.YOUSSEF_ACADEMY_DATA.scales[state.activeScale];
    const highlighted = scaleObj ? scaleObj.notes : [];

    if (desc && scaleObj) {
      desc.textContent = `Active Pattern: ${scaleObj.label} — click keys or press "Play Scale" to listen.`;
    }

    const whiteMarkup = [];
    const blackMarkup = [];

    KEYBOARD_KEYS.forEach((key) => {
      const isHighlighted = highlighted.includes(key.note);
      if (key.black) {
        blackMarkup.push(
          `<button type="button" class="key-black ${isHighlighted ? "highlighted" : ""}" style="left: ${key.offset}px;" data-note="${key.note}" aria-label="Play ${key.note}">
            <span class="key-label">${key.label}</span>
          </button>`
        );
      } else {
        whiteMarkup.push(
          `<button type="button" class="key-white ${isHighlighted ? "highlighted" : ""}" data-note="${key.note}" aria-label="Play ${key.note}">
            <span class="key-label">${key.label}</span>
          </button>`
        );
      }
    });

    bed.innerHTML = whiteMarkup.join("") + blackMarkup.join("");
    bed.querySelectorAll("[data-note]").forEach((btn) => {
      btn.addEventListener("click", () => playNote(btn.dataset.note));
    });
  }

  // ==================== CURRICULUM & PROGRESS ====================
  function initCurriculum() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const toggleAllBtn = document.getElementById("toggle-all-lectures-btn");
    const resetBtn = document.getElementById("reset-progress-btn");

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeFilter = btn.dataset.level;
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderLecturesGrid();
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        const allNumbers = window.YOUSSEF_ACADEMY_DATA.lectures.map((l) => l.number);
        const allDone = state.completedLectures.length === allNumbers.length;
        state.completedLectures = allDone ? [] : allNumbers;
        saveJson(STORAGE_KEYS.completedLectures, state.completedLectures);
        renderLecturesGrid();
        refreshAllProgressUI();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.completedLectures = [];
        state.quizPassed = false;
        saveJson(STORAGE_KEYS.completedLectures, state.completedLectures);
        saveJson(STORAGE_KEYS.quizPassed, state.quizPassed);
        initQuiz();
        renderLecturesGrid();
        refreshAllProgressUI();
      });
    }

    renderLecturesGrid();
  }

  function renderLecturesGrid() {
    const grid = document.getElementById("lectures-grid");
    if (!grid) return;

    const lectures = window.YOUSSEF_ACADEMY_DATA.lectures.filter((lec) => {
      return state.activeFilter === "all" || String(lec.level) === String(state.activeFilter);
    });

    grid.innerHTML = lectures
      .map((lec) => {
        const isDone = state.completedLectures.includes(lec.number);
        return `
          <article class="lecture-card ${isDone ? "completed" : ""}">
            <div>
              <div class="lecture-top">
                <span class="lecture-number">Lecture ${lec.number}</span>
                <span class="lecture-level">${escapeHtml(lec.levelName)}</span>
              </div>
              <h3 class="lecture-title">${escapeHtml(lec.title)}</h3>
              <p class="lecture-summary">${escapeHtml(lec.summary)}</p>
            </div>
            <label class="lecture-toggle">
              <input type="checkbox" class="lecture-checkbox" data-lecture="${lec.number}" ${isDone ? "checked" : ""}>
              <span>${isDone ? "Completed" : "Mark lecture completed"}</span>
            </label>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".lecture-checkbox").forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const num = Number(checkbox.dataset.lecture);
        if (checkbox.checked) {
          if (!state.completedLectures.includes(num)) state.completedLectures.push(num);
        } else {
          state.completedLectures = state.completedLectures.filter((n) => n !== num);
        }
        saveJson(STORAGE_KEYS.completedLectures, state.completedLectures);
        renderLecturesGrid();
        refreshAllProgressUI();
      });
    });
  }

  // ==================== CHECKPOINT QUIZ ====================
  function initQuiz() {
    const form = document.getElementById("course-quiz-form");
    const pill = document.getElementById("quiz-score-pill");
    if (!form) return;

    const questions = window.YOUSSEF_ACADEMY_DATA.quizQuestions;

    if (pill) {
      pill.textContent = state.quizPassed ? "Passed (3/3)" : "Not Submitted";
    }

    form.innerHTML =
      questions
        .map(
          (q) => `
          <div class="quiz-item">
            <p class="quiz-question">${escapeHtml(q.question)}</p>
            <div class="quiz-options">
              ${q.options
                .map(
                  (opt, idx) => `
                  <label class="quiz-option">
                    <input type="radio" name="${q.id}" value="${idx}" ${state.quizPassed && idx === q.correctIndex ? "checked" : ""}>
                    <span>${escapeHtml(opt)}</span>
                  </label>
                `
                )
                .join("")}
            </div>
          </div>
        `
        )
        .join("") +
      `
        <div class="quiz-submit-row">
          <button type="submit" class="btn btn-primary btn-sm">Check Quiz Answers</button>
          <div id="quiz-feedback" class="quiz-feedback hidden"></div>
        </div>
      `;

    form.onsubmit = (event) => {
      event.preventDefault();
      const feedback = document.getElementById("quiz-feedback");
      let score = 0;
      let unanswered = false;

      questions.forEach((q) => {
        const selected = form.querySelector(`input[name="${q.id}"]:checked`);
        if (!selected) {
          unanswered = true;
        } else if (Number(selected.value) === q.correctIndex) {
          score += 1;
        }
      });

      if (unanswered) {
        feedback.className = "quiz-feedback error";
        feedback.textContent = "Please select an answer for all 3 questions before checking.";
        return;
      }

      const passed = score === questions.length;
      state.quizPassed = passed;
      saveJson(STORAGE_KEYS.quizPassed, passed);

      if (pill) {
        pill.textContent = `${passed ? "Passed" : "Score"} (${score}/${questions.length})`;
      }

      if (passed) {
        feedback.className = "quiz-feedback success";
        feedback.textContent = `Great job! You scored ${score}/${questions.length}. Your checkpoint quiz is marked as completed.`;
      } else {
        feedback.className = "quiz-feedback error";
        feedback.textContent = `You scored ${score}/${questions.length}. Review the correct keyboard notes & chords and try again.`;
      }

      refreshAllProgressUI();
    };
  }

  function refreshAllProgressUI() {
    const total = window.YOUSSEF_ACADEMY_DATA.lectures.length;
    const completed = state.completedLectures.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    const progressText = document.getElementById("curriculum-progress-text");
    const progressBar = document.getElementById("curriculum-progress-bar");
    const progressTrack = document.getElementById("curriculum-progress-track");
    const quizBadge = document.getElementById("quiz-status-badge");
    const toggleAllBtn = document.getElementById("toggle-all-lectures-btn");

    if (progressText) progressText.textContent = `${completed} of ${total} lectures completed (${percent}%)`;
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(percent));

    if (quizBadge) {
      quizBadge.textContent = state.quizPassed ? "Post-Course Quiz: Passed" : "Post-Course Quiz: Pending";
      quizBadge.classList.toggle("passed", state.quizPassed);
    }

    if (toggleAllBtn) {
      toggleAllBtn.textContent = completed === total ? "Unmark All" : "Mark All Completed";
    }

    // Registration checklist indicators
    const regLecturesCount = document.getElementById("reg-lectures-count");
    const regQuizStatus = document.getElementById("reg-quiz-status");
    const regDotLectures = document.getElementById("reg-status-lectures");
    const regDotQuiz = document.getElementById("reg-status-quiz");

    if (regLecturesCount) regLecturesCount.textContent = `${completed} / ${total}`;
    if (regQuizStatus) regQuizStatus.textContent = state.quizPassed ? "Passed" : "Pending";
    if (regDotLectures) regDotLectures.classList.toggle("active", completed === total);
    if (regDotQuiz) regDotQuiz.classList.toggle("active", state.quizPassed);
  }

  // ==================== REGISTRATION & BACKEND HOOK ====================
  function formatFullName(rawName) {
    return String(rawName || "")
      .trim()
      .replace(/\s+/g, " ")
      .split(" ")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function generateCertificateId() {
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `YA-2026-${randomPart}`;
  }

  /**
   * Placeholder hook to connect a central backend later without changing form logic.
   * Supported drop-in options for static GitHub Pages sites:
   *
   * Option A — Google Apps Script / Google Sheets Web App:
   *   await fetch("https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec", {
   *     method: "POST",
   *     mode: "no-cors",
   *     headers: { "Content-Type": "application/json" },
   *     body: JSON.stringify(studentData)
   *   });
   *
   * Option B — Supabase REST API:
   *   await fetch("https://YOUR_PROJECT.supabase.co/rest/v1/registrations", {
   *     method: "POST",
   *     headers: {
   *       "Content-Type": "application/json",
   *       apikey: "YOUR_SUPABASE_ANON_KEY",
   *       Authorization: "Bearer YOUR_SUPABASE_ANON_KEY"
   *     },
   *     body: JSON.stringify(studentData)
   *   });
   *
   * Option C — Firebase Firestore REST / SDK:
   *   // Initialize Firebase app and call addDoc(collection(db, "registrations"), studentData);
   */
  async function sendRegistrationToBackend(studentData) {
    // Currently runs locally using browser localStorage.
    // Replace this return block with Option A, B, or C above when ready to collect central records.
    return Promise.resolve({ synced: false, localOnly: true, data: studentData });
  }

  function initRegistrationForm() {
    const form = document.getElementById("certificate-registration-form");
    const nameInput = document.getElementById("student-full-name");
    const emailInput = document.getElementById("student-email");
    const trackSelect = document.getElementById("student-track");
    const completedCheckbox = document.getElementById("course-completed-checkbox");
    const previewCheckbox = document.getElementById("preview-mode-checkbox");
    const formattedPreview = document.getElementById("formatted-name-preview");
    const nameError = document.getElementById("full-name-error");
    const emailError = document.getElementById("email-error");
    const feedback = document.getElementById("registration-feedback");

    if (!form) return;

    // Pre-fill existing saved student details from localStorage
    if (state.student) {
      nameInput.value = state.student.fullName || "";
      emailInput.value = state.student.email || "";
      if (state.student.track) trackSelect.value = state.student.track;
      completedCheckbox.checked = Boolean(state.student.courseCompletedConfirmed);
      previewCheckbox.checked = Boolean(state.student.previewMode);
      formattedPreview.textContent = `Certificate display: ${state.student.fullName || "—"}`;
    }

    nameInput.addEventListener("input", () => {
      const formatted = formatFullName(nameInput.value);
      formattedPreview.textContent = `Certificate display: ${formatted || "—"}`;
      nameError.textContent = "";
    });

    emailInput.addEventListener("input", () => {
      emailError.textContent = "";
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      nameError.textContent = "";
      emailError.textContent = "";
      feedback.className = "form-feedback";
      feedback.textContent = "";

      const fullName = formatFullName(nameInput.value);
      const email = emailInput.value.trim().toLowerCase();
      const track = trackSelect.value;
      const courseCompletedConfirmed = completedCheckbox.checked;
      const previewMode = previewCheckbox.checked;

      let hasError = false;

      if (fullName.length < 2) {
        nameError.textContent = "Please enter your full name as it should appear on the certificate.";
        hasError = true;
      }

      if (!isValidEmail(email)) {
        emailError.textContent = "Please enter a valid email address (e.g., name@example.com).";
        hasError = true;
      }

      if (!courseCompletedConfirmed && !previewMode) {
        feedback.className = "form-feedback error";
        feedback.textContent = "Please check the course completion confirmation box (or enable Certificate Preview Mode) to continue.";
        hasError = true;
      }

      if (hasError) return;

      // Update input with cleanly formatted name
      nameInput.value = fullName;
      formattedPreview.textContent = `Certificate display: ${fullName}`;

      const existingId = state.student && state.student.certificateId;
      const studentData = {
        fullName,
        email,
        track,
        courseCompletedConfirmed,
        previewMode: !courseCompletedConfirmed && previewMode,
        completedLecturesCount: state.completedLectures.length,
        quizPassed: state.quizPassed,
        registeredAt: new Date().toISOString(),
        certificateId: existingId || generateCertificateId()
      };

      state.student = studentData;
      saveJson(STORAGE_KEYS.studentRecord, studentData);

      await sendRegistrationToBackend(studentData);

      renderCertificate();

      feedback.className = "form-feedback success";
      feedback.textContent = "Registration saved! Your personalized certificate has been generated below.";

      const certSection = document.getElementById("certificate");
      if (certSection) {
        certSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // ==================== CERTIFICATE RENDERING & PRINT ====================
  function initCertificateSection() {
    const printBtn = document.getElementById("print-certificate-btn");
    const editBtn = document.getElementById("edit-registration-btn");

    if (printBtn) {
      printBtn.addEventListener("click", () => {
        if (!state.student) {
          const registerSection = document.getElementById("register");
          if (registerSection) registerSection.scrollIntoView({ behavior: "smooth" });
          return;
        }
        window.print();
      });
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        const registerSection = document.getElementById("register");
        const nameInput = document.getElementById("student-full-name");
        if (registerSection) registerSection.scrollIntoView({ behavior: "smooth" });
        if (nameInput) setTimeout(() => nameInput.focus(), 350);
      });
    }

    renderCertificate();
  }

  function renderCertificate() {
    const emptyState = document.getElementById("certificate-empty-state");
    const wrapper = document.getElementById("certificate-wrapper");
    const previewBanner = document.getElementById("certificate-preview-banner");
    const statusPill = document.getElementById("cert-status-pill");

    if (!emptyState || !wrapper) return;

    if (!state.student) {
      emptyState.classList.remove("hidden");
      wrapper.classList.add("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    wrapper.classList.remove("hidden");

    const student = state.student;
    const isPreview = Boolean(student.previewMode) && !student.courseCompletedConfirmed;

    const fullNameEl = document.getElementById("cert-full-name");
    const emailEl = document.getElementById("cert-email");
    const codeEl = document.getElementById("cert-code");
    const dateEl = document.getElementById("cert-issue-date");
    const trackEl = document.getElementById("cert-track-line");

    if (fullNameEl) fullNameEl.textContent = student.fullName;
    if (emailEl) emailEl.textContent = student.email;
    if (codeEl) codeEl.textContent = student.certificateId;
    if (dateEl) {
      const dateObj = student.registeredAt ? new Date(student.registeredAt) : new Date();
      dateEl.textContent = dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    }
    if (trackEl) {
      trackEl.textContent = student.track ? `Selected Track: ${student.track}` : "";
    }

    if (previewBanner) {
      previewBanner.classList.toggle("hidden", !isPreview);
    }

    if (statusPill) {
      if (isPreview) {
        statusPill.textContent = "Preview Mode";
        statusPill.classList.add("preview");
      } else {
        statusPill.textContent = "Verified Completion";
        statusPill.classList.remove("preview");
      }
    }
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
