// Youssef Music Academy - Main Application Controller with 5 Practical Enhancements
// 1. Interactive Sound Keyboard & Scale Highlighter
// 2. Built-in Metronome with Woodblock Clicks & Pendulum
// 3. Per-Lesson Personal Study Notes in LocalStorage
// 4. Daily Streak & Shareable Progress Engine
// 5. Instructor/Admin Quick Management Console

class YoussefAcademyApp {
  constructor() {
    this.currentView = 'home';
    this.currentLessonId = 'lesson-1';
    this.activeFilter = 'all';

    // Virtual Keyboard Octaves (C3 to B4 + C5) - 25 keys
    this.pianoNotesDefinition = [
      { note: 'C3', type: 'white', label: 'دو 3', eng: 'C3' },
      { note: 'C#3', type: 'black', label: '#دو', eng: 'C#3', leftOffset: 34 },
      { note: 'D3', type: 'white', label: 'ري 3', eng: 'D3' },
      { note: 'D#3', type: 'black', label: '#ري', eng: 'D#3', leftOffset: 82 },
      { note: 'E3', type: 'white', label: 'مي 3', eng: 'E3' },
      { note: 'F3', type: 'white', label: 'فا 3', eng: 'F3' },
      { note: 'F#3', type: 'black', label: '#فا', eng: 'F#3', leftOffset: 178 },
      { note: 'G3', type: 'white', label: 'صول 3', eng: 'G3' },
      { note: 'G#3', type: 'black', label: '#صول', eng: 'G#3', leftOffset: 226 },
      { note: 'A3', type: 'white', label: 'لا 3', eng: 'A3' },
      { note: 'A#3', type: 'black', label: '#لا', eng: 'A#3', leftOffset: 274 },
      { note: 'B3', type: 'white', label: 'سي 3', eng: 'B3' },

      { note: 'C4', type: 'white', label: 'دو 4', eng: 'C4', pcKey: 'A' },
      { note: 'C#4', type: 'black', label: '#دو 4', eng: 'C#4', leftOffset: 370, pcKey: 'W' },
      { note: 'D4', type: 'white', label: 'ري 4', eng: 'D4', pcKey: 'S' },
      { note: 'D#4', type: 'black', label: '#ري 4', eng: 'D#4', leftOffset: 418, pcKey: 'E' },
      { note: 'E4', type: 'white', label: 'مي 4', eng: 'E4', pcKey: 'D' },
      { note: 'F4', type: 'white', label: 'فا 4', eng: 'F4', pcKey: 'F' },
      { note: 'F#4', type: 'black', label: '#فا 4', eng: 'F#4', leftOffset: 514, pcKey: 'T' },
      { note: 'G4', type: 'white', label: 'صول 4', eng: 'G4', pcKey: 'G' },
      { note: 'G#4', type: 'black', label: '#صول 4', eng: 'G#4', leftOffset: 562, pcKey: 'Y' },
      { note: 'A4', type: 'white', label: 'لا 4', eng: 'A4', pcKey: 'H' },
      { note: 'A#4', type: 'black', label: '#لا 4', eng: 'A#4', leftOffset: 610, pcKey: 'U' },
      { note: 'B4', type: 'white', label: 'سي 4', eng: 'B4', pcKey: 'J' },

      { note: 'C5', type: 'white', label: 'دو 5', eng: 'C5', pcKey: 'K' }
    ];

    // Computer Keyboard Key Map (English and Arabic layout friendly)
    this.pcKeyMap = {
      'a': 'C4', 'A': 'C4', 'ش': 'C4',
      'w': 'C#4', 'W': 'C#4', 'ص': 'C#4',
      's': 'D4', 'S': 'D4', 'س': 'D4',
      'e': 'D#4', 'E': 'D#4', 'ث': 'D#4',
      'd': 'E4', 'D': 'E4', 'ي': 'E4',
      'f': 'F4', 'F': 'F4', 'ب': 'F4',
      't': 'F#4', 'T': 'F#4', 'ف': 'F#4',
      'g': 'G4', 'G': 'G4', 'ل': 'G4',
      'y': 'G#4', 'Y': 'G#4', 'غ': 'G#4',
      'h': 'A4', 'H': 'A4', 'ا': 'A4',
      'u': 'A#4', 'U': 'A#4', 'ع': 'A#4',
      'j': 'B4', 'J': 'B4', 'ت': 'B4',
      'k': 'C5', 'K': 'C5', 'ن': 'C5'
    };

    // Scale & Chord Highlighter Presets
    this.scalesAndChords = {
      'c_major': {
        name: 'سلم دو الكبير (C Major)',
        keys: ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
        notesAr: 'دو - ري - مي - فا - صول - لا - سي - دو',
        formula: 'طبيعي كامل بدون علامات تحويل (أصل السلالم)'
      },
      'g_major': {
        name: 'سلم صول الكبير (G Major)',
        keys: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4'],
        notesAr: 'صول - لا - سي - دو - ري - مي - فا# - صول',
        formula: 'ديز واحدة على نغمة الفا (#F)'
      },
      'f_major': {
        name: 'سلم فا الكبير (F Major)',
        keys: ['F3', 'G3', 'A3', 'A#3', 'C4', 'D4', 'E4', 'F4'],
        notesAr: 'فا - صول - لا - سيb - دو - ري - مي - فا',
        formula: 'بيمول واحدة على نغمة السي (Bb / A#)'
      },
      'd_major': {
        name: 'سلم ري الكبير (D Major)',
        keys: ['D3', 'E3', 'F#3', 'G3', 'A3', 'B3', 'C#4', 'D4'],
        notesAr: 'ري - مي - فا# - صول - لا - سي - دو# - ري',
        formula: 'علامتا ديز: فا# و دو#'
      },
      'a_minor': {
        name: 'سلم لا الصغير الطبيعي (A Minor)',
        keys: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
        notesAr: 'لا - سي - دو - ري - مي - فا - صول - لا',
        formula: 'السلم الصغير الموازي لدو الكبير (شجن نقي)'
      },
      'd_minor': {
        name: 'سلم ري الصغير (D Minor)',
        keys: ['D3', 'E3', 'F3', 'G3', 'A3', 'A#3', 'C4', 'D4'],
        notesAr: 'ري - مي - فا - صول - لا - سيb - دو - ري',
        formula: 'السلم الصغير الموازي لفا الكبير'
      },
      'e_minor': {
        name: 'سلم مي الصغير (E Minor)',
        keys: ['E3', 'F#3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4'],
        notesAr: 'مي - فا# - صول - لا - سي - دو - ري - مي',
        formula: 'السلم الصغير الموازي لصول الكبير'
      },
      'chord_c': {
        name: 'كورد دو الكبير (C Major Triad)',
        keys: ['C4', 'E4', 'G4'],
        notesAr: 'دو - مي - صول (C - E - G)',
        formula: 'أساس الهارموني: 1 + 3 + 5'
      },
      'chord_f': {
        name: 'كورد فا الكبير (F Major)',
        keys: ['F3', 'A3', 'C4'],
        notesAr: 'فا - لا - دو (F - A - C)',
        formula: 'كورد الدرجة الرابعة (Subdominant)'
      },
      'chord_g': {
        name: 'كورد صول الكبير (G Major)',
        keys: ['G3', 'B3', 'D4'],
        notesAr: 'صول - سي - ري (G - B - D)',
        formula: 'كورد الدرجة الخامسة المهيمن (Dominant)'
      },
      'chord_am': {
        name: 'كورد لا الصغير (A Minor)',
        keys: ['A3', 'C4', 'E4'],
        notesAr: 'لا - دو - مي (A - C - E)',
        formula: 'كورد الدرجة السادسة الشجي (Minor)'
      },
      'chord_dm': {
        name: 'كورد ري الصغير (D Minor)',
        keys: ['D3', 'F3', 'A3'],
        notesAr: 'ري - فا - لا (D - F - A)',
        formula: 'كورد الدرجة الثانية العاطفي'
      },
      'chord_em': {
        name: 'كورد مي الصغير (E Minor)',
        keys: ['E3', 'G3', 'B3'],
        notesAr: 'مي - صول - سي (E - G - B)',
        formula: 'كورد الدرجة الثالثة الهادئ'
      },
      'chord_g7': {
        name: 'كورد صول السابعة (G7 Dominant)',
        keys: ['G3', 'B3', 'D4', 'F4'],
        notesAr: 'صول - سي - ري - فا (G - B - D - F)',
        formula: 'كورد سباعي ثري يطلب الانتقال لدو'
      },
      'maqam_bayati': {
        name: 'مقام البياتي الشرقي (Bayati on D)',
        keys: ['D3', 'E3', 'F3', 'G3', 'A3', 'A#3', 'C4', 'D4'],
        notesAr: 'ري - مي (سيكا) - فا - صول - لا - سيb - دو - ري',
        formula: 'ملك المقامات الشرقية والشجن الطربي'
      },
      'maqam_rast': {
        name: 'مقام الراست الشرقي (Rast on C)',
        keys: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
        notesAr: 'دو - ري - مي (سيكا) - فا - صول - لا - سي (سيكا) - دو',
        formula: 'سيد المقامات الموسيقية العربية الأصيلة'
      }
    };

    this.activeScaleKey = 'current';
    this.showKeyboardHints = false;

    // Metronome State
    this.metronomeBpm = 100;
    this.metronomeSignature = 4; // 4/4
    this.metronomeIsRunning = false;
    this.metronomeInterval = null;
    this.metronomeCurrentBeat = 0;
    this.metronomeArmAngle = -22;

    // Admin Console State
    this.adminActiveTab = 'codes';

    // Player Simulation
    this.isPlaying = false;
    this.playerSec = 0;
    this.playerInterval = null;
  }

  init() {
    console.log('Initializing Youssef Music Academy App...');

    // Subscribe to state changes
    window.academyStore.subscribe((state) => {
      this.updateNavbarProgress();
    });

    // Hash routing
    window.addEventListener('hashchange', () => this.handleHashRoute());

    // Setup PC keyboard playing listeners
    this.initKeyboardShortcuts();

    this.updateNavbarProgress();
    this.updateSoundIcon();
    this.handleHashRoute();

    // Start background video timer simulation
    this.initPlayerTimeline();
  }

  // ================= KEYBOARD PLAYING SHORTCUTS =================
  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Don't trigger if user is actively writing in a textarea or input field
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'textarea' || document.activeElement.isContentEditable) {
        return;
      }

      const key = e.key;
      const note = this.pcKeyMap[key];
      if (note) {
        e.preventDefault();
        this.onPianoKeyPress(note);
      }
    });
  }

  toggleKeyboardHints() {
    this.showKeyboardHints = !this.showKeyboardHints;
    window.musicAudio.playClick();
    const btn = document.getElementById('btn-toggle-keyboard-hints');
    const label = document.getElementById('keyboard-hints-label');
    if (btn) {
      if (this.showKeyboardHints) {
        btn.className = 'bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow-md shadow-[#FF3366]/20';
        if (label) label.innerText = 'إخفاء مفاتيح (A-K)';
        this.showToast('تم تفعيل عرض مفاتيح الكمبيوتر (A, S, D, F, G, H, J, K) على البيانو! ⌨️🎹', 'info');
      } else {
        btn.className = 'bg-[#121426] hover:bg-[#191C36] text-[#A5B4FC] hover:text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-[#252A4A] transition flex items-center gap-1.5 shadow-sm';
        if (label) label.innerText = 'عزف الكيبورد (A-K)';
      }
    }
    this.renderVisualPiano();
  }

  // ================= ROUTING =================
  handleHashRoute() {
    const hash = window.location.hash.replace('#', '') || 'home';
    const [route, queryStr] = hash.split('?');
    const params = new URLSearchParams(queryStr || '');

    switch (route) {
      case 'curriculum':
        this.navigate('curriculum', false);
        break;
      case 'classroom':
        const lessonId = params.get('lesson') || 'lesson-1';
        this.openClassroom(lessonId, false);
        break;
      case 'dashboard':
        this.navigate('dashboard', false);
        break;
      case 'certificate':
        this.navigate('certificate', false);
        break;
      case 'org-course':
        this.navigate('org-course', false, params);
        break;
      case 'home':
      default:
        this.navigate('home', false);
        break;
    }
  }

  navigate(viewId, updateHash = true, routeParams = null) {
    this.currentView = viewId;

    // Toggle view sections
    document.querySelectorAll('.view-panel').forEach(p => p.classList.add('hidden'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.remove('hidden');

    // Update nav links styling
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('bg-gradient-to-r', 'from-[#FF3366]', 'to-[#7C3AED]', 'text-white', 'shadow-md', 'shadow-[#FF3366]/25');
      link.classList.add('text-[#A5B4FC]');
    });
    const activeBtn = document.getElementById(`nav-${viewId}`);
    if (activeBtn) {
      activeBtn.classList.add('bg-gradient-to-r', 'from-[#FF3366]', 'to-[#7C3AED]', 'text-white', 'shadow-md', 'shadow-[#FF3366]/25');
      activeBtn.classList.remove('text-[#A5B4FC]');
    }

    // Close mobile menu
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (updateHash) {
      if (viewId === 'classroom') {
        window.location.hash = `#classroom?lesson=${this.currentLessonId}`;
      } else {
        window.location.hash = `#${viewId}`;
      }
    }

    // Trigger specific view renderers
    if (viewId === 'curriculum') {
      this.renderCurriculum();
    } else if (viewId === 'dashboard') {
      this.renderDashboard();
    } else if (viewId === 'certificate') {
      this.renderCertificate();
    } else if (viewId === 'org-course') {
      if (window.orgCourseApp) window.orgCourseApp.onShow(routeParams);
    }
  }

  toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const icon = document.getElementById('mobile-menu-icon');
    if (menu) {
      menu.classList.toggle('hidden');
      if (icon) {
        icon.className = menu.classList.contains('hidden') ? 'fa-solid fa-bars text-lg' : 'fa-solid fa-xmark text-lg';
      }
    }
  }

  toggleSound() {
    const enabled = window.musicAudio.toggleSound();
    this.updateSoundIcon();
    this.showToast(enabled ? 'تم تشغيل أصوات البيانو والمؤثرات 🎹' : 'تم كتم الصوت 🔇', 'info');
    if (enabled) {
      window.musicAudio.playPianoNote('C4');
    }
  }

  updateSoundIcon() {
    const icon = document.getElementById('sound-toggle-icon');
    if (icon) {
      const enabled = window.musicAudio.isSoundEnabled();
      icon.className = enabled ? 'fa-solid fa-volume-high text-sm text-[#FFB800]' : 'fa-solid fa-volume-xmark text-sm text-[#A5B4FC]/40';
    }
  }

  updateNavbarProgress() {
    const completed = window.academyStore.getCompletedCount();
    const total = window.academyStore.getTotalLessonsCount();
    const percent = window.academyStore.getProgressPercent();
    const student = window.academyStore.getStudent();

    const navBadge = document.getElementById('nav-progress-badge');
    if (navBadge) navBadge.innerText = `${completed}/${total}`;

    const navFill = document.getElementById('nav-progress-fill');
    if (navFill) navFill.style.width = `${percent}%`;

    const streakBadge = document.getElementById('dash-streak-days');
    if (streakBadge) streakBadge.innerText = `${student.streakDays || 6} أيام`;
  }

  // ================= MODULE 2: 20-LESSON CURRICULUM =================
  filterCurriculum(cat) {
    this.activeFilter = cat;
    window.musicAudio.playClick();

    document.querySelectorAll('.filter-pill-btn').forEach(btn => {
      const isMatch = btn.getAttribute('data-filter') === cat;
      btn.className = isMatch
        ? 'filter-pill-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white shadow-lg shadow-[#FF3366]/25 transition scale-105'
        : 'filter-pill-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#121426] text-[#A5B4FC] hover:bg-[#191C36] hover:text-white border border-[#252A4A] transition';
    });

    this.renderCurriculum();
  }

  renderCurriculum() {
    const container = document.getElementById('curriculum-grid');
    if (!container) return;

    const lessons = window.ACADEMY_DATA.lessons;
    const filtered = lessons.filter(l => {
      if (this.activeFilter === 'all') return true;
      return l.category === this.activeFilter;
    });

    container.innerHTML = filtered.map(lesson => {
      const isUnlocked = window.academyStore.isLessonUnlocked(lesson);
      const isCompleted = window.academyStore.isLessonCompleted(lesson.id);

      let statusBadge = '';
      if (isCompleted) {
        statusBadge = `<span class="bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><i class="fa-solid fa-circle-check"></i> مكتمل</span>`;
      } else if (isUnlocked) {
        statusBadge = `<span class="bg-[#7C3AED]/20 text-[#A5B4FC] border border-[#7C3AED]/30 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><i class="fa-solid fa-play text-[#FF3366]"></i> متاح للمشاهدة</span>`;
      } else {
        statusBadge = `<span class="bg-[#FF3366]/15 text-[#FF3366] border border-[#FF3366]/30 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><i class="fa-solid fa-lock text-[#FFB800]"></i> مقفول بكود</span>`;
      }

      return `
        <div class="glass-panel-card p-5 sm:p-6 rounded-3xl flex flex-col justify-between space-y-4 group">
          
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF3366]/20 to-[#7C3AED]/20 text-[#FF3366] border border-[#FF3366]/35 font-black text-sm flex items-center justify-center shadow-sm">
                ${lesson.number}
              </span>
              ${statusBadge}
            </div>

            <div>
              <span class="text-[11px] text-[#A5B4FC] font-semibold">${lesson.level}</span>
              <h3 class="text-base sm:text-lg font-black text-white group-hover:text-[#FF3366] transition-colors leading-snug mt-1">
                ${lesson.title}
              </h3>
            </div>

            <p class="text-xs text-[#CBD5E1] leading-relaxed line-clamp-2">
              ${lesson.description}
            </p>
          </div>

          <div class="pt-3 border-t border-[#252A4A] flex items-center justify-between text-xs text-[#A5B4FC]">
            <span class="flex items-center gap-1">
              <i class="fa-regular fa-clock text-[#A5B4FC]/70"></i> ${lesson.duration}
            </span>
            <span class="flex items-center gap-1 text-[#FFB800] font-bold">
              <i class="fa-solid fa-keyboard"></i> تمرين عملي + نوتة
            </span>
          </div>

          <div>
            ${
              isUnlocked
                ? `<button onclick="app.openClassroom('${lesson.id}')" class="w-full bg-gradient-to-r from-[#FF3366] to-[#7C3AED] hover:from-[#FF4D7D] hover:to-[#8B5CF6] text-white font-bold py-2.5 rounded-xl shadow-lg shadow-[#FF3366]/25 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm active:scale-95">
                    <i class="fa-solid fa-play"></i> دخول قاعة العزف
                  </button>`
                : `<button onclick="app.openActivationModal()" class="w-full bg-[#121426] hover:bg-[#191C36] text-[#FF3366] border border-[#FF3366]/35 hover:border-[#FF3366] font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 text-xs sm:text-sm active:scale-95 shadow-sm">
                    <i class="fa-solid fa-key text-[#FFB800]"></i> فتح الدرس بكود التفعيل
                  </button>`
            }
          </div>

        </div>
      `;
    }).join('');
  }

  // ================= MODULE 3: INTERACTIVE LESSON CLASSROOM =================
  openClassroom(lessonId, updateHash = true) {
    const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === lessonId);
    if (!lesson) {
      this.showToast('الدرس غير موجود', 'error');
      return;
    }

    if (!window.academyStore.isLessonUnlocked(lesson)) {
      this.showToast('هذا الدرس يتطلب كود تفعيل الكورس الكامل', 'warning');
      this.openActivationModal();
      return;
    }

    this.currentLessonId = lessonId;
    this.activeScaleKey = 'current'; // reset scale selector to current lesson
    this.navigate('classroom', updateHash);
    this.renderClassroom(lesson);
  }

  renderClassroom(lesson) {
    // Header & Breadcrumb
    const numBadge = document.getElementById('classroom-lesson-number');
    if (numBadge) numBadge.innerText = `الدرس ${lesson.number} من 20`;

    const titleElem = document.getElementById('classroom-lesson-title');
    if (titleElem) titleElem.innerText = lesson.title;

    const descElem = document.getElementById('classroom-lesson-desc');
    if (descElem) descElem.innerText = lesson.description;

    // Reset Scale & Chord selector dropdown
    const selector = document.getElementById('scale-chord-selector');
    if (selector) selector.value = 'current';

    // Render Visual Interactive Piano Keyboard
    this.renderVisualPiano(lesson.pianoDiagram);

    // Summary & Sheet Music Content
    const summaryArea = document.getElementById('classroom-sheet-summary-content');
    if (summaryArea) summaryArea.innerHTML = lesson.sheetSummary;

    // Quick Lesson Quiz
    this.renderLessonQuiz(lesson);

    // Load Per-Lesson Personal Study Note
    this.loadLessonNote(lesson.id);

    // Sidebar Playlist (All 20 Lessons)
    this.renderClassroomPlaylist();

    // Mark Complete Button State
    const compBtn = document.getElementById('classroom-mark-complete-btn');
    const isCompleted = window.academyStore.isLessonCompleted(lesson.id);
    if (compBtn) {
      if (isCompleted) {
        compBtn.className = 'bg-[#121426] text-[#10B981] border border-[#10B981]/40 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm';
        compBtn.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>تم إنجاز هذا الدرس بنجاح</span>`;
      } else {
        compBtn.className = 'bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#34D399] hover:to-[#10B981] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-[#10B981]/25 transition flex items-center gap-2 active:scale-95';
        compBtn.innerHTML = `<i class="fa-solid fa-check"></i> <span>تحديد الدرس كمكتمل (+50 XP)</span>`;
      }
    }
  }

  // --- Feature 1: Visual & Playable Interactive Piano Keyboard & Scale Highlighter ---
  renderVisualPiano(customDiagram = null) {
    const container = document.getElementById('interactive-piano-bed');
    const titleElem = document.getElementById('diagram-scale-title');
    const tipsElem = document.getElementById('diagram-tips-text');
    if (!container) return;

    let highlights = [];
    let fingerings = {};

    if (this.activeScaleKey === 'current') {
      const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === this.currentLessonId);
      const diagram = customDiagram || (lesson ? lesson.pianoDiagram : null);
      if (diagram) {
        if (titleElem) titleElem.innerText = diagram.title;
        if (tipsElem) tipsElem.innerText = diagram.tips;
        highlights = diagram.highlightKeys || [];
        fingerings = diagram.fingerings || {};

        const infoName = document.getElementById('scale-info-name');
        const infoNotes = document.getElementById('scale-info-notes');
        const infoFormula = document.getElementById('scale-info-formula');
        if (infoName) infoName.innerText = diagram.title;
        if (infoNotes) infoNotes.innerText = highlights.join(' - ');
        if (infoFormula) infoFormula.innerText = diagram.tips;
      }
    } else {
      const preset = this.scalesAndChords[this.activeScaleKey];
      if (preset) {
        if (titleElem) titleElem.innerText = preset.name;
        if (tipsElem) tipsElem.innerText = preset.formula;
        highlights = preset.keys || [];

        const infoName = document.getElementById('scale-info-name');
        const infoNotes = document.getElementById('scale-info-notes');
        const infoFormula = document.getElementById('scale-info-formula');
        if (infoName) infoName.innerText = preset.name;
        if (infoNotes) infoNotes.innerText = preset.notesAr;
        if (infoFormula) infoFormula.innerText = preset.formula;
      }
    }

    // Render White and Black keys with accurate offsets
    const whiteKeysHtml = [];
    const blackKeysHtml = [];

    this.pianoNotesDefinition.forEach(noteObj => {
      const isHighlighted = highlights.includes(noteObj.note);
      const finger = fingerings[noteObj.note] || '';
      const pcHint = this.showKeyboardHints && noteObj.pcKey ? `<span class="pc-key-hint">${noteObj.pcKey}</span>` : '';

      if (noteObj.type === 'white') {
        whiteKeysHtml.push(`
          <div onclick="app.onPianoKeyPress('${noteObj.note}')" class="piano-key-white ${isHighlighted ? 'piano-key-highlight-magenta' : ''}" data-note="${noteObj.note}">
            ${finger ? `<span class="finger-badge">${finger.slice(0, 1)}</span>` : ''}
            <span class="note-name-label">${noteObj.label}</span>
            ${pcHint}
          </div>
        `);
      } else {
        blackKeysHtml.push(`
          <div onclick="app.onPianoKeyPress('${noteObj.note}')" class="piano-key-black ${isHighlighted ? 'piano-key-highlight-magenta' : ''}" style="right: ${noteObj.leftOffset}px;" data-note="${noteObj.note}">
            ${finger ? `<span class="finger-badge finger-badge-gold">${finger.slice(0, 1)}</span>` : ''}
            <span class="note-name-label">${noteObj.label}</span>
            ${pcHint}
          </div>
        `);
      }
    });

    container.innerHTML = whiteKeysHtml.join('') + blackKeysHtml.join('');
  }

  onScaleChordSelect(key) {
    this.activeScaleKey = key;
    window.musicAudio.playClick();
    this.renderVisualPiano();

    if (key !== 'current') {
      const preset = this.scalesAndChords[key];
      if (preset && preset.keys) {
        this.showToast(`تم إضاءة ${preset.name} على البيانو 🎹✨`, 'info');
        // Play chord/scale notes with pleasant arpeggio
        window.musicAudio.playPianoChord(preset.keys.slice(0, 7), true);
      }
    }
  }

  resetScaleSelection() {
    this.activeScaleKey = 'current';
    window.musicAudio.playClick();
    const selector = document.getElementById('scale-chord-selector');
    if (selector) selector.value = 'current';
    this.renderVisualPiano();
    this.showToast('تمت العودة لمخطط أصابع الدرس الحالي 🎹', 'info');
  }

  onPianoKeyPress(noteName) {
    window.musicAudio.playPianoNote(noteName);

    // Visual press animation on key
    const key = document.querySelector(`[data-note="${noteName}"]`);
    if (key) {
      key.classList.add('active');
      setTimeout(() => key.classList.remove('active'), 120);
    }
  }

  playCurrentLessonChord() {
    let keysToPlay = [];

    if (this.activeScaleKey === 'current') {
      const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === this.currentLessonId);
      if (lesson && lesson.pianoDiagram && lesson.pianoDiagram.highlightKeys) {
        keysToPlay = lesson.pianoDiagram.highlightKeys;
      }
    } else {
      const preset = this.scalesAndChords[this.activeScaleKey];
      if (preset && preset.keys) keysToPlay = preset.keys;
    }

    if (keysToPlay.length === 0) return;

    this.showToast('جاري عزف النغمات المضيئة بالترتيب... 🎹🎶', 'info');
    window.musicAudio.playPianoChord(keysToPlay, true);
  }

  // --- Feature 2: Built-in Metronome Controller ---
  openMetronomeModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-metronome');
    if (modal) {
      modal.classList.remove('hidden');
      this.updateMetronomeDisplay();
    }
  }

  closeMetronomeModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-metronome');
    if (modal) modal.classList.add('hidden');
  }

  toggleMetronome() {
    if (this.metronomeIsRunning) {
      this.stopMetronome();
    } else {
      this.startMetronome();
    }
  }

  startMetronome() {
    this.metronomeIsRunning = true;
    this.metronomeCurrentBeat = 0;
    const intervalMs = Math.round((60 / this.metronomeBpm) * 1000);

    if (this.metronomeInterval) clearInterval(this.metronomeInterval);

    // Play first beat immediately
    this.metronomeTick();

    this.metronomeInterval = setInterval(() => {
      this.metronomeTick();
    }, intervalMs);

    this.updateMetronomeDisplay();
    this.showToast(`تم تشغيل المترونوم: ${this.metronomeBpm} BPM ⏱️`, 'info');
  }

  stopMetronome() {
    this.metronomeIsRunning = false;
    if (this.metronomeInterval) {
      clearInterval(this.metronomeInterval);
      this.metronomeInterval = null;
    }
    this.metronomeCurrentBeat = 0;
    this.updateMetronomeDisplay();
  }

  metronomeTick() {
    this.metronomeCurrentBeat = (this.metronomeCurrentBeat % this.metronomeSignature) + 1;
    const isAccent = this.metronomeCurrentBeat === 1;

    // Woodblock Web Audio Tick
    window.musicAudio.playMetronomeTick(isAccent);

    // Swing Pendulum Arm
    this.metronomeArmAngle = this.metronomeArmAngle > 0 ? -22 : 22;
    const arm = document.getElementById('metronome-arm');
    if (arm) {
      arm.style.transform = `rotate(${this.metronomeArmAngle}deg)`;
    }

    // Light up beat dots
    const dotsContainer = document.getElementById('metronome-beat-dots');
    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('.metronome-beat-dot');
      dots.forEach((dot, idx) => {
        dot.classList.remove('active-accent', 'active-sub');
        if (idx === (this.metronomeCurrentBeat - 1)) {
          if (isAccent) {
            dot.classList.add('active-accent');
          } else {
            dot.classList.add('active-sub');
          }
        }
      });
    }
  }

  setMetronomeBpm(val) {
    const num = Math.min(240, Math.max(40, parseInt(val, 10) || 100));
    this.metronomeBpm = num;
    if (this.metronomeIsRunning) {
      this.startMetronome(); // Restart with new interval
    } else {
      this.updateMetronomeDisplay();
    }
  }

  adjustMetronomeBpm(delta) {
    window.musicAudio.playClick();
    this.setMetronomeBpm(this.metronomeBpm + delta);
  }

  setMetronomeSignature(sig) {
    window.musicAudio.playClick();
    this.metronomeSignature = parseInt(sig, 10) || 4;
    this.metronomeCurrentBeat = 0;

    // Update signature buttons UI
    [2, 3, 4, 6].forEach(s => {
      const btn = document.getElementById(`sig-btn-${s}`);
      if (btn) {
        if (s === this.metronomeSignature) {
          btn.className = 'px-3 py-1 rounded-lg text-xs font-bold bg-[#FF3366] text-white shadow-sm';
        } else {
          btn.className = 'px-3 py-1 rounded-lg text-xs font-bold bg-[#191C36] text-[#A5B4FC] hover:bg-[#252A4A]';
        }
      }
    });

    // Re-render beat dots
    this.renderMetronomeBeatDots();

    if (this.metronomeIsRunning) {
      this.startMetronome();
    }
  }

  renderMetronomeBeatDots() {
    const dotsContainer = document.getElementById('metronome-beat-dots');
    if (!dotsContainer) return;
    let dotsHtml = '';
    for (let i = 0; i < this.metronomeSignature; i++) {
      dotsHtml += '<span class="metronome-beat-dot"></span>';
    }
    dotsContainer.innerHTML = dotsHtml;
  }

  updateMetronomeDisplay() {
    const bpmDisplay = document.getElementById('metronome-bpm-display');
    const bpmSlider = document.getElementById('metronome-bpm-slider');
    const tempoName = document.getElementById('metronome-tempo-name');
    const playBtn = document.getElementById('btn-metronome-toggle-play');
    const playIcon = document.getElementById('metronome-play-icon');
    const playLabel = document.getElementById('metronome-play-label');

    if (bpmDisplay) bpmDisplay.innerText = this.metronomeBpm;
    if (bpmSlider) bpmSlider.value = this.metronomeBpm;

    if (tempoName) {
      if (this.metronomeBpm < 66) tempoName.innerText = 'Largo / بطيء وعريض';
      else if (this.metronomeBpm < 76) tempoName.innerText = 'Adagio / بطيء ومعبر';
      else if (this.metronomeBpm < 108) tempoName.innerText = 'Andante / معتدل مريح';
      else if (this.metronomeBpm < 120) tempoName.innerText = 'Moderato / سرعة متوسطة';
      else if (this.metronomeBpm < 168) tempoName.innerText = 'Allegro / سريع وحيوي';
      else tempoName.innerText = 'Presto / سريع جداً';
    }

    if (playBtn && playIcon && playLabel) {
      if (this.metronomeIsRunning) {
        playBtn.className = 'w-full bg-gradient-to-r from-red-500 to-[#FF3366] text-white font-black py-3.5 rounded-xl shadow-lg shadow-red-500/25 transition flex items-center justify-center gap-2 active:scale-95 text-base';
        playIcon.className = 'fa-solid fa-stop';
        playLabel.innerText = 'إيقاف النبض الموسيقي';
      } else {
        playBtn.className = 'w-full btn-primary-glow font-black py-3.5 rounded-xl transition flex items-center justify-center gap-2 active:scale-95 text-base';
        playIcon.className = 'fa-solid fa-play';
        playLabel.innerText = 'بدء تشغيل النبض الموسيقي';
      }
    }
  }

  // --- Feature 3: Per-Lesson Personal Study Notes ---
  loadLessonNote(lessonId) {
    const noteObj = window.academyStore.getLessonNote(lessonId);
    const textarea = document.getElementById('lesson-personal-note-input');
    const timeElem = document.getElementById('lesson-note-saved-time');
    const countElem = document.getElementById('lesson-note-char-count');

    if (textarea) textarea.value = noteObj.text || '';
    if (timeElem) {
      timeElem.innerText = noteObj.updatedAt ? `آخر حفظ: ${noteObj.updatedAt}` : '';
    }
    if (countElem) {
      const len = (noteObj.text || '').length;
      countElem.innerText = `${len} حرف`;
    }
  }

  onLessonNoteInput(val) {
    const countElem = document.getElementById('lesson-note-char-count');
    if (countElem) {
      countElem.innerText = `${(val || '').length} حرف`;
    }
  }

  saveCurrentLessonNote() {
    window.musicAudio.playClick();
    const textarea = document.getElementById('lesson-personal-note-input');
    const text = textarea ? textarea.value : '';

    const res = window.academyStore.saveLessonNote(this.currentLessonId, text);
    const timeElem = document.getElementById('lesson-note-saved-time');
    if (timeElem) {
      timeElem.innerText = `آخر حفظ: ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`;
    }
    this.showToast(res.message, 'success');
  }

  clearCurrentLessonNote() {
    window.musicAudio.playClick();
    const textarea = document.getElementById('lesson-personal-note-input');
    if (textarea) textarea.value = '';
    window.academyStore.deleteLessonNote(this.currentLessonId);

    const timeElem = document.getElementById('lesson-note-saved-time');
    if (timeElem) timeElem.innerText = '';

    const countElem = document.getElementById('lesson-note-char-count');
    if (countElem) countElem.innerText = '0 حرف';

    this.showToast('تم مسح ملاحظة هذا الدرس 🗑️', 'info');
  }

  renderDashboardNotesJournal() {
    const grid = document.getElementById('dash-study-notes-grid');
    const counter = document.getElementById('dash-notes-counter');
    if (!grid) return;

    const allNotes = window.academyStore.getAllLessonNotes();
    const noteKeys = Object.keys(allNotes);

    if (counter) counter.innerText = `${noteKeys.length} ملاحظات دراسية محفوظة`;

    if (noteKeys.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full text-center p-8 bg-[#090A14] rounded-2xl border border-[#252A4A] space-y-2">
          <i class="fa-solid fa-pen-nib text-2xl text-[#A5B4FC]/40"></i>
          <p class="text-xs text-[#A5B4FC]">لم تدون أي ملاحظات دراسية حتى الآن.</p>
          <p class="text-[11px] text-[#A5B4FC]/60">ادخل إلى أي درس من الـ 20 واكتب ملاحظاتك وتكنيكات عزفك لتظهر هنا تلقائياً!</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = noteKeys.map(lessonId => {
      const note = allNotes[lessonId];
      const noteText = typeof note === 'object' ? note.text : note;
      const noteTime = typeof note === 'object' ? (note.updatedAt || '') : '';
      const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === lessonId);
      const title = lesson ? `الدرس ${lesson.number}: ${lesson.title}` : lessonId;

      return `
        <div class="bg-[#090A14] p-4 rounded-2xl border border-[#252A4A] hover:border-[#FF3366]/40 transition space-y-3 flex flex-col justify-between">
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-white truncate">${title}</span>
              <span class="text-[10px] text-[#A5B4FC]/70 font-mono">${noteTime}</span>
            </div>
            <p class="text-xs text-[#CBD5E1] bg-[#121426] p-3 rounded-xl border border-[#252A4A] leading-relaxed line-clamp-3">
              ${noteText}
            </p>
          </div>

          <div class="flex items-center justify-between pt-1 text-xs">
            <button onclick="app.openClassroom('${lessonId}')" class="text-[#FF3366] hover:text-white font-bold flex items-center gap-1 transition">
              <i class="fa-solid fa-arrow-up-right-from-square text-[11px]"></i> فتح الدرس
            </button>
            <span class="text-[10px] text-[#10B981] font-mono">محفوظ في المتصفح</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Feature 4: Daily Streak & Shareable Progress Engine ---
  openShareModal(context = 'progress') {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-share');
    if (!modal) return;

    const student = window.academyStore.getStudent();
    const completed = window.academyStore.getCompletedCount();
    const total = window.academyStore.getTotalLessonsCount();
    const percent = window.academyStore.getProgressPercent();

    // Set Card content
    const nameElem = document.getElementById('share-card-student-name');
    const badgeElem = document.getElementById('share-card-badge');
    const headElem = document.getElementById('share-card-headline');
    const streakElem = document.getElementById('share-card-streak');
    const xpElem = document.getElementById('share-card-xp');
    const textBox = document.getElementById('share-text-box');

    if (nameElem) nameElem.innerText = student.name;
    if (streakElem) streakElem.innerText = `${student.streakDays || 6} أيام`;
    if (xpElem) xpElem.innerText = `${student.xpPoints || 350} XP`;

    let shareText = '';

    if (context === 'certificate' || completed === 20) {
      if (badgeElem) badgeElem.innerText = 'شهادة التخرج 🎓';
      if (headElem) headElem.innerText = 'تخرجت بنجاح من أكاديمية يوسف لتعليم الأورج والبيانو!';
      shareText = `🎓 فخور بإتمام كورس العزف الشامل (20 درساً من الصفر إلى الاحتراف) في «أكاديمية يوسف للموسيقى والأورج»! 🎹✨\n\n🏆 الطالب: ${student.name}\n🔥 أيام التدريب المتتالية: ${student.streakDays || 6} أيام\n⭐ نقاط الخبرة الموسيقية: ${student.xpPoints || 350} XP\n🌟 تصميم وبرمجة المنصة: يوسف جميل\n\n#أكاديمية_يوسف #بيانو #عزف_أورج #تصميم_يوسف_جميل`;
    } else if (context === 'quiz') {
      const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === this.currentLessonId);
      const title = lesson ? lesson.title : '';
      if (badgeElem) badgeElem.innerText = 'تفوق في الكويز 🌟';
      if (headElem) headElem.innerText = `حققت الدرجة الكاملة في كويز: ${title}`;
      shareText = `🌟 حصلت على الدرجة الكاملة في كويز ${title} في «أكاديمية يوسف للموسيقى والأورج»! 🎹\n\n🔥 أيام التدريب: ${student.streakDays || 6} أيام متتالية\n✨ تصميم وبرمجة المنصة: يوسف جميل\n#أكاديمية_يوسف #عزف_أورج #تصميم_يوسف_جميل`;
    } else {
      if (badgeElem) badgeElem.innerText = 'تقدم دراسي 🚀';
      if (headElem) headElem.innerText = `أنجزت ${completed} من 20 درساً بنسبة ${percent}% 🎹`;
      shareText = `🎹 أتعلم عزف الأورج والبيانو في «أكاديمية يوسف» الرائدة!\n\n📊 أنجزت: ${completed} من 20 درساً (${percent}% من المنهج)\n🔥 أيام التدريب المتتالية: ${student.streakDays || 6} أيام\n⭐ نقاط الخبرة: ${student.xpPoints || 350} XP\n✨ تصميم وبرمجة: يوسف جميل\n\n#أكاديمية_يوسف #بيانو #عزف_أورج #تصميم_يوسف_جميل`;
    }

    if (textBox) textBox.value = shareText;
    modal.classList.remove('hidden');
  }

  closeShareModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-share');
    if (modal) modal.classList.add('hidden');
  }

  copyShareText() {
    window.musicAudio.playClick();
    const textBox = document.getElementById('share-text-box');
    if (textBox) {
      textBox.select();
      navigator.clipboard.writeText(textBox.value).then(() => {
        window.musicAudio.playSuccess();
        this.showToast('تم نسخ نص المشاركة إلى الحافظة بنجاح! 📋✨', 'success');
      }).catch(() => {
        document.execCommand('copy');
        this.showToast('تم نسخ النص بنجاح!', 'success');
      });
    }
  }

  shareToWhatsapp() {
    const textBox = document.getElementById('share-text-box');
    const text = textBox ? encodeURIComponent(textBox.value) : '';
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  }

  shareToTelegram() {
    const textBox = document.getElementById('share-text-box');
    const text = textBox ? encodeURIComponent(textBox.value) : '';
    window.open(`https://t.me/share/url?text=${text}`, '_blank');
  }

  shareToTwitter() {
    const textBox = document.getElementById('share-text-box');
    const text = textBox ? encodeURIComponent(textBox.value) : '';
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  }

  // --- Feature 5: Instructor / Admin Console Controller ---
  openAdminModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-admin');
    if (modal) {
      modal.classList.remove('hidden');
      this.switchAdminTab(this.adminActiveTab);
      this.populateAdminLessonSelect();
    }
  }

  closeAdminModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-admin');
    if (modal) modal.classList.add('hidden');
  }

  switchAdminTab(tabName) {
    this.adminActiveTab = tabName;
    window.musicAudio.playClick();

    // Toggle Tab Buttons
    ['codes', 'lessons', 'controls'].forEach(t => {
      const btn = document.getElementById(`admin-tab-${t}`);
      const panel = document.getElementById(`admin-panel-${t}`);
      if (btn) {
        if (t === tabName) {
          btn.className = 'admin-tab-btn active px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5';
        } else {
          btn.className = 'admin-tab-btn bg-[#191C36] hover:bg-[#252A4A] text-[#A5B4FC] hover:text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5';
        }
      }
      if (panel) {
        if (t === tabName) panel.classList.remove('hidden');
        else panel.classList.add('hidden');
      }
    });

    if (tabName === 'codes') {
      this.renderAdminCodesList();
    } else if (tabName === 'controls') {
      this.renderAdminStats();
    }
  }

  renderAdminCodesList() {
    const tbody = document.getElementById('admin-codes-table-body');
    if (!tbody) return;

    const codes = window.academyStore.getState().activationCodes || {};
    const codeKeys = Object.keys(codes);

    tbody.innerHTML = codeKeys.map(codeKey => {
      const code = codes[codeKey];
      const isActive = code.status === 'active';

      return `
        <tr class="hover:bg-[#121426] transition">
          <td class="p-3 font-mono font-bold text-[#FFB800]">${codeKey}</td>
          <td class="p-3 text-white font-medium">${code.name || 'كود تفعيل'}</td>
          <td class="p-3 text-[#A5B4FC] font-mono">${code.discount || '100%'}</td>
          <td class="p-3">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isActive ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }">
              ${isActive ? 'نشط ومفعل' : 'معطل'}
            </span>
          </td>
          <td class="p-3 text-[#A5B4FC] font-mono">${code.used || 0} / ${code.maxUses || 100}</td>
          <td class="p-3 text-center">
            <div class="flex items-center justify-center gap-2">
              <button onclick="app.toggleAdminCodeStatus('${codeKey}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                isActive ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30' : 'bg-[#10B981]/20 text-[#10B981] hover:bg-[#10B981]/30'
              } transition">
                ${isActive ? 'تعطيل' : 'تفعيل'}
              </button>
              <button onclick="app.deleteAdminCode('${codeKey}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-500/20 text-red-400 hover:bg-red-500/30 transition">
                حذف
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  handleCreateAdminCode(e) {
    e.preventDefault();
    const codeInput = document.getElementById('admin-new-code-input');
    const nameInput = document.getElementById('admin-new-code-name');
    const discountInput = document.getElementById('admin-new-code-discount');

    const code = codeInput ? codeInput.value : '';
    const name = nameInput ? nameInput.value : '';
    const discount = discountInput ? discountInput.value : '100%';

    const res = window.academyStore.addActivationCode(code, { name, discount });

    if (res.success) {
      window.musicAudio.playSuccess();
      this.showToast(res.message, 'success');
      if (codeInput) codeInput.value = '';
      if (nameInput) nameInput.value = '';
      this.renderAdminCodesList();
    } else {
      window.musicAudio.playError();
      this.showToast(res.message, 'error');
    }
  }

  toggleAdminCodeStatus(codeKey) {
    window.musicAudio.playClick();
    const res = window.academyStore.toggleActivationCode(codeKey);
    if (res.success) {
      this.showToast(`تم تغيير حالة الكود ${codeKey} إلى ${res.status === 'active' ? 'نشط' : 'معطل'}`, 'info');
      this.renderAdminCodesList();
    }
  }

  deleteAdminCode(codeKey) {
    if (!confirm(`هل أنت متأكد من حذف كود التفعيل [${codeKey}] نهائياً؟`)) return;
    window.musicAudio.playClick();
    const res = window.academyStore.deleteActivationCode(codeKey);
    if (res.success) {
      this.showToast(res.message, 'info');
      this.renderAdminCodesList();
    }
  }

  populateAdminLessonSelect() {
    const select = document.getElementById('admin-lesson-select');
    if (!select) return;

    const lessons = window.ACADEMY_DATA.lessons;
    select.innerHTML = lessons.map(l => `
      <option value="${l.id}">الدرس ${l.number}: ${l.title} (${l.level})</option>
    `).join('');

    if (lessons.length > 0) {
      this.loadLessonToAdminEditor(lessons[0].id);
    }
  }

  loadLessonToAdminEditor(lessonId) {
    const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === lessonId);
    if (!lesson) return;

    const titleInput = document.getElementById('admin-edit-lesson-title');
    const descInput = document.getElementById('admin-edit-lesson-desc');
    const levelInput = document.getElementById('admin-edit-lesson-level');
    const durationInput = document.getElementById('admin-edit-lesson-duration');
    const quizInput = document.getElementById('admin-edit-quiz-question');

    if (titleInput) titleInput.value = lesson.title || '';
    if (descInput) descInput.value = lesson.description || '';
    if (levelInput) levelInput.value = lesson.level || '';
    if (durationInput) durationInput.value = lesson.duration || '';
    if (quizInput) {
      const q = (lesson.quiz && lesson.quiz.length > 0) ? lesson.quiz[0].question : '';
      quizInput.value = q;
    }
  }

  handleSaveAdminLessonEdit(e) {
    e.preventDefault();
    const select = document.getElementById('admin-lesson-select');
    const lessonId = select ? select.value : this.currentLessonId;

    const titleInput = document.getElementById('admin-edit-lesson-title');
    const descInput = document.getElementById('admin-edit-lesson-desc');
    const levelInput = document.getElementById('admin-edit-lesson-level');
    const durationInput = document.getElementById('admin-edit-lesson-duration');
    const quizInput = document.getElementById('admin-edit-quiz-question');

    const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === lessonId);
    if (!lesson) return;

    const updatedData = {
      title: titleInput ? titleInput.value : lesson.title,
      description: descInput ? descInput.value : lesson.description,
      level: levelInput ? levelInput.value : lesson.level,
      duration: durationInput ? durationInput.value : lesson.duration
    };

    if (quizInput && lesson.quiz && lesson.quiz.length > 0) {
      const quizCopy = JSON.parse(JSON.stringify(lesson.quiz));
      quizCopy[0].question = quizInput.value;
      updatedData.quiz = quizCopy;
    }

    const res = window.academyStore.updateLessonData(lessonId, updatedData);
    window.musicAudio.playSuccess();
    this.showToast(res.message, 'success');

    // Refresh active views
    this.renderCurriculum();
    if (this.currentLessonId === lessonId) {
      this.renderClassroom(lesson);
    }
  }

  renderAdminStats() {
    const codesCountElem = document.getElementById('admin-stat-codes-count');
    const notesCountElem = document.getElementById('admin-stat-notes-count');

    const codes = window.academyStore.getState().activationCodes || {};
    const notes = window.academyStore.getAllLessonNotes();

    if (codesCountElem) codesCountElem.innerText = Object.keys(codes).length;
    if (notesCountElem) notesCountElem.innerText = Object.keys(notes).length;
  }

  adminUnlockAllLessons() {
    window.academyStore.markAllLessonsCompletedForDemo();
    window.musicAudio.playFanfare();
    if (window.confetti) window.confetti({ particleCount: 80 });
    this.showToast('تم فتح كافة الـ 20 درساً بنجاح لأغراض الفحص والتدريب! 🎓', 'success');
    this.closeAdminModal();
    this.renderCurriculum();
  }

  adminResetAllData() {
    if (!confirm('هل أنت متأكد من رغبتك في إعادة ضبط المنصة بالكامل لبيانات المصنع الافتراضية؟')) return;
    window.academyStore.resetToDefaults();
    window.musicAudio.playClick();
    this.showToast('تمت إعادة ضبط المنصة بنجاح 🔄', 'info');
    setTimeout(() => window.location.reload(), 600);
  }

  // --- Classroom Playlist, Quiz & Certificate ---
  renderClassroomPlaylist() {
    const container = document.getElementById('classroom-playlist-items');
    if (!container) return;

    const lessons = window.ACADEMY_DATA.lessons;
    container.innerHTML = lessons.map(l => {
      const isCurrent = l.id === this.currentLessonId;
      const isCompleted = window.academyStore.isLessonCompleted(l.id);
      const isUnlocked = window.academyStore.isLessonUnlocked(l);

      let icon = '';
      if (isCurrent) {
        icon = `<span class="w-6 h-6 rounded-full bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white flex items-center justify-center text-xs shadow-md shadow-[#FF3366]/30"><i class="fa-solid fa-play text-[9px]"></i></span>`;
      } else if (isCompleted) {
        icon = `<span class="w-6 h-6 rounded-full bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 flex items-center justify-center text-xs"><i class="fa-solid fa-check"></i></span>`;
      } else if (!isUnlocked) {
        icon = `<span class="w-6 h-6 rounded-full bg-[#191C36] text-[#A5B4FC]/40 flex items-center justify-center text-xs"><i class="fa-solid fa-lock text-[10px]"></i></span>`;
      } else {
        icon = `<span class="w-6 h-6 rounded-full bg-[#191C36] text-[#A5B4FC] flex items-center justify-center text-xs font-mono font-bold">${l.number}</span>`;
      }

      return `
        <div onclick="app.openClassroom('${l.id}')" class="p-3 rounded-xl transition cursor-pointer flex items-center justify-between gap-3 ${
          isCurrent
            ? 'bg-gradient-to-r from-[#FF3366]/20 to-[#7C3AED]/20 border border-[#FF3366]/60 text-white shadow-md shadow-[#FF3366]/10'
            : 'bg-[#090A14]/70 hover:bg-[#191C36] border border-[#252A4A] text-[#CBD5E1]'
        }">
          <div class="flex items-center gap-3 overflow-hidden">
            ${icon}
            <div class="truncate">
              <div class="text-xs font-bold truncate">الدرس ${l.number}: ${l.title}</div>
              <div class="text-[10px] text-[#A5B4FC]/70 font-mono mt-0.5">${l.duration}</div>
            </div>
          </div>
          ${isCompleted ? '<span class="text-[9px] bg-[#10B981]/20 text-[#10B981] font-bold px-2 py-0.5 rounded border border-[#10B981]/30">مكتمل</span>' : ''}
        </div>
      `;
    }).join('');
  }

  renderLessonQuiz(lesson) {
    const container = document.getElementById('classroom-quiz-area');
    if (!container) return;

    const quizList = lesson.quiz || [];
    if (quizList.length === 0) {
      container.innerHTML = `<p class="text-xs text-[#A5B4FC]">لا يوجد كويز مخصص لهذا الدرس.</p>`;
      return;
    }

    container.innerHTML = quizList.map((q, idx) => `
      <div class="p-4 bg-[#090A14]/85 rounded-2xl border border-[#252A4A] space-y-3 shadow-sm" id="lesson-q-${idx}">
        <h4 class="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
          <span class="w-6 h-6 rounded-full bg-[#FF3366]/20 text-[#FF3366] border border-[#FF3366]/30 flex items-center justify-center text-xs font-mono font-bold">${idx + 1}</span>
          <span>${q.question}</span>
        </h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          ${q.options.map((opt, optIdx) => `
            <button onclick="app.checkLessonQuizAnswer(${idx}, ${optIdx}, ${q.correct}, '${q.explanation.replace(/'/g, "\\'")}')" class="p-2.5 rounded-xl bg-[#121426] hover:bg-[#191C36] text-right text-xs text-[#CBD5E1] hover:text-white transition border border-[#252A4A] hover:border-[#FF3366]/40">
              ${opt}
            </button>
          `).join('')}
        </div>
        <div id="quiz-feedback-${idx}" class="hidden text-xs p-3 rounded-xl mt-2 leading-relaxed"></div>
      </div>
    `).join('');
  }

  checkLessonQuizAnswer(qIdx, selected, correct, explanation) {
    const feedback = document.getElementById(`quiz-feedback-${qIdx}`);
    if (!feedback) return;

    feedback.classList.remove('hidden');

    if (selected === correct) {
      window.musicAudio.playSuccess();
      feedback.className = 'text-xs p-3 rounded-xl mt-2 bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 font-semibold space-y-2';
      feedback.innerHTML = `
        <div class="font-bold flex items-center gap-1.5"><i class="fa-solid fa-circle-check"></i> إجابة صحيحة ومتقنة! (+15 XP)</div>
        <div>${explanation}</div>
        <div class="pt-1">
          <button onclick="app.openShareModal('quiz')" class="inline-flex items-center gap-1 text-[11px] bg-[#121426] hover:bg-[#191C36] text-[#FFB800] px-3 py-1 rounded-lg border border-[#FFB800]/30 transition font-bold">
            <i class="fa-solid fa-share-nodes"></i> مشاركة هذه النتيجة الممتازة
          </button>
        </div>
      `;
      this.showToast('إجابة صحيحة! أحسنت 🌟', 'success');
    } else {
      window.musicAudio.playError();
      feedback.className = 'text-xs p-3 rounded-xl mt-2 bg-red-500/20 text-red-300 border border-red-500/40 font-semibold';
      feedback.innerHTML = `<div class="font-bold flex items-center gap-1.5 mb-1"><i class="fa-solid fa-circle-xmark"></i> إجابة غير صحيحة، حاول التركيز!</div><div>${explanation}</div>`;
      this.showToast('حاول مجدداً!', 'error');
    }
  }

  markCurrentLessonComplete() {
    const res = window.academyStore.completeLesson(this.currentLessonId);
    if (res.isNew) {
      window.musicAudio.playFanfare();
      if (window.confetti) {
        window.confetti({ particleCount: 70, spread: 60 });
      }
      this.showToast(`تهانينا! أنجزت الدرس ${res.total} من 20 بنجاح (+50 XP) 🎹🌟`, 'success');

      if (window.academyStore.isCertificateUnlocked()) {
        setTimeout(() => {
          this.showToast('🏆 رائع جداً! أتممت جميع الـ 20 درساً وفتحت شهادة التخرج المعتمدة!', 'success');
        }, 1500);
      }
    } else {
      this.showToast('هذا الدرس مسجل كمكتمل مسبقاً', 'info');
    }

    const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === this.currentLessonId);
    if (lesson) this.renderClassroom(lesson);
  }

  downloadSheetPdf() {
    window.musicAudio.playClick();
    const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === this.currentLessonId);
    if (!lesson) return;

    const printArea = document.getElementById('printable-certificate-area');
    if (printArea) {
      printArea.innerHTML = `
        <div style="font-family: 'Cairo', sans-serif; direction: rtl; text-align: right; padding: 30px; color: #FFFFFF; background: #090A14;">
          <div style="border-bottom: 3px solid #FF3366; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between;">
            <div>
              <h1 style="color: #FF3366; margin: 0; font-size: 24px; font-weight: 900;">أكاديمية يوسف لتعليم الأورج والبيانو</h1>
              <p style="color: #A5B4FC; font-size: 13px; margin: 4px 0 0 0;">كورس العزف الشامل: من الصفر إلى الاحتراف (20 درساً) • تصميم يوسف جميل</p>
            </div>
            <div style="text-align: left; font-size: 14px; color: #FFB800; font-weight: bold;">
              نوتة ومخطط الدرس رقم ${lesson.number}
            </div>
          </div>
          <h2 style="color: #FFFFFF; font-size: 18px; margin-bottom: 15px;">${lesson.title}</h2>
          <div style="background: #121426; padding: 20px; border-radius: 12px; border: 1px solid #252A4A; margin-bottom: 20px;">
            <h3 style="color: #FF3366; margin-top: 0;">🎹 مخطط الأصابع والمفاتيح:</h3>
            <p style="font-size: 14px; line-height: 1.8; color: #FFFFFF;">${lesson.pianoDiagram.title}</p>
            <p style="font-size: 13px; color: #A5B4FC;">💡 نصيحة التمرين: ${lesson.pianoDiagram.tips}</p>
          </div>
          <div style="line-height: 1.8; font-size: 13px; color: #CBD5E1;">
            ${lesson.sheetSummary}
          </div>
        </div>
      `;

      this.showToast('جاري تحضير ملخص النوتة والتمرين للطباعة والتحميل...', 'info');
      setTimeout(() => window.print(), 300);
    }
  }

  // --- Background Player Simulation ---
  initPlayerTimeline() {
    if (this.playerInterval) clearInterval(this.playerInterval);
    this.playerInterval = setInterval(() => {
      if (this.currentView === 'classroom' && this.isPlaying) {
        this.playerSec += 1;
        this.updatePlayerDisplay();
      }
    }, 1000);
  }

  togglePlayPause() {
    this.isPlaying = !this.isPlaying;
    window.musicAudio.playClick();
    const icon = document.getElementById('player-play-icon');
    const badge = document.getElementById('player-status-badge');
    if (icon) icon.className = this.isPlaying ? 'fa-solid fa-pause text-xs' : 'fa-solid fa-play text-xs';
    if (badge) badge.innerText = this.isPlaying ? 'جاري العرض بجودة 1080p HD' : 'متوقف مؤقتاً';
  }

  updatePlayerDisplay() {
    const curElem = document.getElementById('player-cur-time');
    const slider = document.getElementById('player-scrub-bar');
    if (!curElem) return;

    const min = Math.floor(this.playerSec / 60);
    const sec = Math.floor(this.playerSec % 60);
    curElem.innerText = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

    if (slider) {
      slider.value = Math.min(100, Math.round((this.playerSec / 1500) * 100));
    }
  }

  // ================= MODULE 5: STUDENT DASHBOARD =================
  renderDashboard() {
    const student = window.academyStore.getStudent();
    const completed = window.academyStore.getCompletedCount();
    const total = window.academyStore.getTotalLessonsCount();
    const percent = window.academyStore.getProgressPercent();

    const nameElem = document.getElementById('dash-student-name');
    if (nameElem) nameElem.innerText = student.name;

    const completedElem = document.getElementById('dash-completed-count');
    if (completedElem) completedElem.innerText = `${completed} / ${total}`;

    const percentElem = document.getElementById('dash-progress-percent');
    if (percentElem) percentElem.innerText = `${percent}%`;

    const fillElem = document.getElementById('dash-progress-fill');
    if (fillElem) fillElem.style.width = `${percent}%`;

    const hoursElem = document.getElementById('dash-practice-hours');
    if (hoursElem) hoursElem.innerText = `${Math.round(student.practiceMinutes / 60)} ساعة`;

    const streakElem = document.getElementById('dash-streak-days');
    if (streakElem) streakElem.innerText = `${student.streakDays || 6} أيام`;

    // Render Student Study Notes Journal
    this.renderDashboardNotesJournal();

    // Milestones Checklist
    const milestone1 = document.getElementById('milestone-badge-1');
    if (milestone1 && completed >= 5) milestone1.className = 'milestone-card active p-4 rounded-2xl bg-[#FF3366]/15 border border-[#FF3366]/40 text-[#FF3366] font-bold';

    const milestone2 = document.getElementById('milestone-badge-2');
    if (milestone2 && completed >= 10) milestone2.className = 'milestone-card active p-4 rounded-2xl bg-[#7C3AED]/15 border border-[#7C3AED]/40 text-[#A5B4FC] font-bold';

    const milestone3 = document.getElementById('milestone-badge-3');
    if (milestone3 && completed >= 15) milestone3.className = 'milestone-card active p-4 rounded-2xl bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] font-bold';

    const milestone4 = document.getElementById('milestone-badge-4');
    if (milestone4 && completed === 20) milestone4.className = 'milestone-card active p-4 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] font-bold';
  }

  // ================= MODULE 6: COMPLETION CERTIFICATE =================
  renderCertificate() {
    const student = window.academyStore.getStudent();
    const isUnlocked = window.academyStore.isCertificateUnlocked();

    const nameElem = document.getElementById('cert-student-name-display');
    if (nameElem) nameElem.innerText = student.name;

    const inputName = document.getElementById('cert-edit-name-input');
    if (inputName) inputName.value = student.name;

    const serialElem = document.getElementById('cert-serial-display');
    if (serialElem) serialElem.innerText = window.academyStore.getState().certificate.serialNumber;

    const dateElem = document.getElementById('cert-date-display');
    if (dateElem) dateElem.innerText = window.academyStore.getState().certificate.issuedDate;

    // Lock overlay handling
    const lockOverlay = document.getElementById('cert-lock-overlay');
    if (lockOverlay) {
      if (isUnlocked) {
        lockOverlay.classList.add('hidden');
      } else {
        lockOverlay.classList.remove('hidden');
      }
    }
  }

  updateCertificateStudentName(val) {
    window.academyStore.updateStudentName(val);
    const display = document.getElementById('cert-student-name-display');
    if (display) display.innerText = val.trim() || 'يوسف جميل';
  }

  unlockDemoCertificate() {
    window.academyStore.markAllLessonsCompletedForDemo();
    window.musicAudio.playFanfare();
    if (window.confetti) {
      window.confetti({ particleCount: 100, spread: 70 });
    }
    this.showToast('تم إكمال جميع الـ 20 درساً تجريبياً وفتح الشهادة المعتمدة! 🎓🎉', 'success');
    this.renderCertificate();
  }

  printCertificate() {
    window.musicAudio.playClick();
    const printArea = document.getElementById('printable-certificate-area');
    const certFrame = document.getElementById('rendered-certificate-frame');
    if (printArea && certFrame) {
      printArea.innerHTML = certFrame.outerHTML;
      this.showToast('جاري إعداد شهادة التخرج للطباعة والتحميل...', 'info');
      setTimeout(() => window.print(), 300);
    }
  }

  // ================= ACTIVATION MODAL =================
  openActivationModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-activation');
    const input = document.getElementById('activation-code-input');
    if (input) input.value = '';
    const feedback = document.getElementById('activation-feedback');
    if (feedback) feedback.className = 'hidden';
    if (modal) modal.classList.remove('hidden');
  }

  closeActivationModal() {
    window.musicAudio.playClick();
    const modal = document.getElementById('modal-activation');
    if (modal) modal.classList.add('hidden');
  }

  fillActivationCode(code) {
    window.musicAudio.playClick();
    const input = document.getElementById('activation-code-input');
    if (input) input.value = code;
  }

  handleApplyActivation(e) {
    e.preventDefault();
    const input = document.getElementById('activation-code-input');
    const code = input ? input.value : '';

    const res = window.academyStore.unlockAllWithCode(code);
    const feedback = document.getElementById('activation-feedback');

    if (res.success) {
      window.musicAudio.playFanfare();
      if (window.confetti) {
        window.confetti({ particleCount: 90, spread: 70 });
      }

      if (feedback) {
        feedback.className = 'text-xs p-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold';
        feedback.innerText = res.message;
      }

      this.showToast(res.message, 'success');
      setTimeout(() => {
        this.closeActivationModal();
        this.navigate('curriculum');
      }, 1200);
    } else {
      window.musicAudio.playError();
      if (feedback) {
        feedback.className = 'text-xs p-3 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 font-bold';
        feedback.innerText = res.message;
      }
      this.showToast(res.message, 'error');
    }
  }

  // ================= UTILITIES & TOASTS =================
  showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;

    let icon = 'fa-music text-[#FF3366]';
    if (type === 'success') icon = 'fa-circle-check text-[#10B981]';
    else if (type === 'error') icon = 'fa-circle-exclamation text-red-400';
    else if (type === 'warning') icon = 'fa-triangle-exclamation text-[#FFB800]';

    toast.innerHTML = `
      <i class="fa-solid ${icon} text-lg"></i>
      <span class="text-xs sm:text-sm font-semibold flex-1 leading-relaxed">${msg}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
}

// Global Startup
document.addEventListener('DOMContentLoaded', () => {
  window.app = new YoussefAcademyApp();
  window.app.init();
});
