// الموسيقار يوسف جميل – كورس تعليم العزف على الأورج من الصفر حتى الاحتراف
// Main UI Controller for Course Home, Lecture Detail, 5-Question Quiz, Real Printable Notation Studio, and Content Management System (CMS).

class OrgCourseController {
  constructor() {
    this.subView = 'home'; // 'home' | 'lecture' | 'notation' | 'cms'
    this.activeLevelFilter = 'all';
    this.currentLectureId = null;
    this.cmsLectureId = null;
    this.cmsTab = 'info'; // 'info' | 'media' | 'exercises' | 'quiz'
    this.draftQuizAnswers = {}; // { [lectureId]: { [qIdx]: optIdx } }
    this.activeNotationCategory = 'all';
    this.studioPlayBpm = 85;
    this.lecturePlayBpm = 80;

    // Interactive Composer State
    this.composer = {
      title: 'تمرين نوتة مخصص',
      clef: 'treble',
      timeSignature: '4/4',
      selectedDur: 'q',
      selectedAcc: '',
      selectedFinger: '1',
      notes: [
        { pitch: 'C4', dur: 'q', finger: '1', label: 'دو' },
        { pitch: 'D4', dur: 'q', finger: '2', label: 'ري' },
        { pitch: 'E4', dur: 'q', finger: '3', label: 'مي' },
        { pitch: 'F4', dur: 'q', finger: '4', label: 'فا' }
      ]
    };
  }

  init() {
    const lectures = window.orgCourseStore.getLectures();
    if (lectures.length > 0) {
      this.currentLectureId = lectures[0].id;
      this.cmsLectureId = lectures[0].id;
    }

    window.orgCourseStore.subscribe(() => {
      if (this.isVisible()) {
        this.renderActiveSubView(false);
      }
    });

    if (this.isVisible()) {
      const hash = window.location.hash.replace('#', '');
      const [, queryStr] = hash.split('?');
      this.onShow(new URLSearchParams(queryStr || ''));
    }
  }

  isVisible() {
    const sec = document.getElementById('view-org-course');
    return sec && !sec.classList.contains('hidden');
  }

  onShow(params = null) {
    if (params) {
      const lecParam = params.get('lecture');
      const tabParam = params.get('tab');
      if (lecParam && window.orgCourseStore.getLectureById(lecParam)) {
        this.currentLectureId = lecParam;
        this.subView = 'lecture';
      } else if (tabParam && ['home', 'notation', 'cms'].includes(tabParam)) {
        this.subView = tabParam;
      }
    }
    this.renderActiveSubView(true);
  }

  switchSubView(viewName, extra = {}) {
    if (window.orgNotation) window.orgNotation.stopPlayback();
    if (window.musicAudio) window.musicAudio.playClick();

    this.subView = viewName;
    if (extra.lectureId) {
      this.currentLectureId = extra.lectureId;
      this.cmsLectureId = extra.lectureId;
    }
    if (extra.cmsTab) {
      this.cmsTab = extra.cmsTab;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.renderActiveSubView(true);
  }

  renderActiveSubView(scrollReset = false) {
    const container = document.getElementById('org-course-root');
    if (!container) return;

    if (this.subView === 'lecture') {
      this.renderLectureView(container);
    } else if (this.subView === 'notation') {
      this.renderNotationStudioView(container);
    } else if (this.subView === 'cms') {
      this.renderCmsView(container);
    } else {
      this.renderCourseHomeView(container);
    }

    if (scrollReset) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // ==================== SHARED TOP BAR ====================
  renderTopBar() {
    const stats = window.orgCourseStore.getProgressStats();
    const btnClass = (name) =>
      this.subView === name
        ? 'bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white shadow-lg shadow-[#FF3366]/25'
        : 'bg-[#121426] hover:bg-[#191C36] text-[#A5B4FC] hover:text-white border border-[#252A4A]';

    return `
      <div class="glass-panel rounded-3xl p-4 sm:p-5 border border-[#252A4A] mb-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#FF3366] to-[#7C3AED] flex items-center justify-center text-white text-xl shadow-lg shadow-[#FF3366]/30 flex-shrink-0">
            <i class="fa-solid fa-music"></i>
          </div>
          <div>
            <div class="text-[11px] font-bold text-[#FFB800]">أكاديمية تعليم الأورج المستقلة</div>
            <h2 class="text-sm sm:text-base font-black text-white leading-snug">${this.esc(window.ORG_COURSE_DATA.academyHeading)}</h2>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button onclick="orgCourseApp.switchSubView('home')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${btnClass('home')}">
            <i class="fa-solid fa-house"></i>
            <span>الرئيسية للكورس (${stats.completedCount}/${stats.totalCount})</span>
          </button>
          <button onclick="orgCourseApp.switchSubView('notation')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${btnClass('notation')}">
            <i class="fa-solid fa-scroll"></i>
            <span>قسم النوتات الموسيقية 🎼</span>
          </button>
          <button onclick="orgCourseApp.switchSubView('cms')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${btnClass('cms')}">
            <i class="fa-solid fa-sliders"></i>
            <span>إدارة وإضافة المحتوى ⚙️</span>
          </button>
        </div>
      </div>
    `;
  }

  // ==================== 1. COURSE HOME PAGE ====================
  renderCourseHomeView(container) {
    const data = window.ORG_COURSE_DATA;
    const lectures = window.orgCourseStore.getLectures();
    const stats = window.orgCourseStore.getProgressStats();
    const nextLecture = window.orgCourseStore.getNextRecommendedLecture();

    const levelsToRender = this.activeLevelFilter === 'all'
      ? data.levels
      : data.levels.filter(lvl => String(lvl.id) === String(this.activeLevelFilter));

    container.innerHTML = `
      ${this.renderTopBar()}

      <!-- HERO COVER SECTION -->
      <div class="glass-panel rounded-3xl border border-[#252A4A] overflow-hidden mb-8 shadow-2xl">
        <div class="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          
          <!-- Course Info (Right in RTL) -->
          <div class="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div class="space-y-4">
              <div class="flex flex-wrap items-center gap-2.5">
                <span class="bg-[#FF3366]/15 text-[#FF3366] border border-[#FF3366]/35 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                  <i class="fa-solid fa-graduation-cap"></i> أكاديمية إلكترونية متكاملة
                </span>
                <span class="bg-[#FFB800]/15 text-[#FFB800] border border-[#FFB800]/35 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                  <i class="fa-solid fa-layer-group"></i> ${stats.totalCount} محاضرة • 4 مستويات
                </span>
              </div>

              <h1 class="text-2xl sm:text-4xl font-black text-white leading-tight">
                ${this.esc(data.courseTitle)}
              </h1>

              <div class="flex items-center gap-3 bg-[#090A14]/80 border border-[#252A4A] px-4 py-2.5 rounded-2xl w-fit">
                <img src="avatar.jpg" onerror="this.style.display='none'" alt="${this.esc(data.instructorName)}" class="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#FF3366]">
                <div>
                  <div class="text-[11px] text-[#A5B4FC]">إعداد وتقديم</div>
                  <div class="text-sm font-black text-white">${this.esc(data.instructorName)}</div>
                </div>
              </div>

              <p class="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                ${this.esc(data.shortDescription)}
              </p>

              <!-- 4 Key Metadata Cards -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div class="bg-[#090A14]/90 border border-[#252A4A] rounded-2xl p-3 text-center">
                  <div class="text-[11px] text-[#A5B4FC]">عدد المحاضرات</div>
                  <div class="text-base font-black text-[#FF3366] mt-0.5">${stats.totalCount} محاضرة</div>
                </div>
                <div class="bg-[#090A14]/90 border border-[#252A4A] rounded-2xl p-3 text-center">
                  <div class="text-[11px] text-[#A5B4FC]">مستوى الكورس</div>
                  <div class="text-base font-black text-[#FFB800] mt-0.5">${this.esc(data.levelLabel)}</div>
                </div>
                <div class="bg-[#090A14]/90 border border-[#252A4A] rounded-2xl p-3 text-center">
                  <div class="text-[11px] text-[#A5B4FC]">الاختبارات</div>
                  <div class="text-base font-black text-[#7C3AED] mt-0.5">5 أسئلة / محاضرة</div>
                </div>
                <div class="bg-[#090A14]/90 border border-[#252A4A] rounded-2xl p-3 text-center">
                  <div class="text-[11px] text-[#A5B4FC]">النوتة الموسيقية</div>
                  <div class="text-base font-black text-[#10B981] mt-0.5">مدرج حقيقي للطباعة</div>
                </div>
              </div>
            </div>

            <!-- Progress Bar + Start Learning CTA -->
            <div class="space-y-4 pt-2 border-t border-[#252A4A]">
              <div class="bg-[#090A14] p-4 rounded-2xl border border-[#252A4A] space-y-2.5">
                <div class="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span class="text-[#A5B4FC] flex items-center gap-2">
                    <i class="fa-solid fa-chart-line text-[#10B981]"></i>
                    نسبة تقدم الطالب في الكورس
                  </span>
                  <span class="text-white font-mono">
                    <span class="text-[#FFB800]">${stats.percent}%</span>
                    <span class="text-xs text-[#A5B4FC] mr-1">(${stats.completedCount} من ${stats.totalCount} محاضرة مكتملة)</span>
                  </span>
                </div>
                <div class="w-full h-3 bg-[#191C36] rounded-full overflow-hidden border border-[#252A4A]">
                  <div class="h-full bg-gradient-to-r from-[#FF3366] via-[#7C3AED] to-[#10B981] rounded-full transition-all duration-500" style="width: ${stats.percent}%;"></div>
                </div>
                <p class="text-[11px] text-[#A5B4FC]/80">
                  * لا تُحتسب المحاضرة مكتملة إلا بعد ضغطك على زر «تم إكمال المحاضرة» داخل صفحة المحاضرة.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                ${
                  nextLecture
                    ? `<button onclick="orgCourseApp.openLecture('${nextLecture.id}')" class="btn-primary-glow px-7 py-3.5 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2.5 shadow-xl active:scale-95">
                        <i class="fa-solid fa-play"></i>
                        <span>${stats.completedCount > 0 && stats.completedCount < stats.totalCount ? `متابعة التعلم: المحاضرة ${nextLecture.number}` : 'ابدأ التعلم الآن'}</span>
                      </button>`
                    : ''
                }
                <button onclick="orgCourseApp.switchSubView('notation')" class="bg-[#191C36] hover:bg-[#252A4A] text-white border border-[#252A4A] px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition">
                  <i class="fa-solid fa-music text-[#FFB800]"></i>
                  <span>استكشف النوتات الموسيقية</span>
                </button>
                <button onclick="orgCourseApp.switchSubView('cms')" class="bg-[#121426] hover:bg-[#191C36] text-[#A5B4FC] hover:text-white border border-[#252A4A] px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition">
                  <i class="fa-solid fa-cloud-arrow-up text-[#FF3366]"></i>
                  <span>رفع فيديوهات و PDF</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Professional Org Cover Image (Left in RTL) -->
          <div class="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#090A14]">
            <img src="${this.esc(data.coverImage)}" alt="صورة غلاف كورس الأورج الاحترافي" class="w-full h-full object-cover object-center">
            <div class="absolute inset-0 bg-gradient-to-t from-[#090A14] via-[#090A14]/35 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#090A14]/20 lg:to-[#121426]"></div>
            <div class="absolute bottom-4 right-4 left-4 glass-panel rounded-2xl p-4 border border-white/10 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-[#FFB800]">🎹 منهج عملي متدرج</span>
                <span class="text-[11px] bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 px-2 py-0.5 rounded-full font-bold">متاح للجميع</span>
              </div>
              <p class="text-xs text-[#E2E8F0]">من التعرف على المفاتيح حتى عزف الأغاني والترانيم والمقامات الشرقية.</p>
            </div>
          </div>

        </div>
      </div>

      <!-- LEVEL FILTER TABS -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 class="text-xl sm:text-2xl font-black text-white">المستويات الأربعة والمحاضرات (${stats.totalCount} محاضرة)</h2>
          <p class="text-xs text-[#A5B4FC] mt-0.5">اضغط على أي محاضرة لفتح صفحتها المستقلة مع الشرح والنوتة والتدريبات والاختبار.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button onclick="orgCourseApp.setLevelFilter('all')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.activeLevelFilter === 'all' ? 'bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white' : 'bg-[#121426] text-[#A5B4FC] border border-[#252A4A] hover:text-white'}">
            كل المستويات (${stats.totalCount})
          </button>
          ${data.levels.map(lvl => {
            const ls = stats.levelStats[lvl.id] || { total: 0, completed: 0 };
            const active = String(this.activeLevelFilter) === String(lvl.id);
            return `
              <button onclick="orgCourseApp.setLevelFilter(${lvl.id})" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${active ? 'bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white' : 'bg-[#121426] text-[#A5B4FC] border border-[#252A4A] hover:text-white'}">
                المستوى ${lvl.id} (${ls.completed}/${ls.total})
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- LEVELS & LECTURES LIST -->
      <div class="space-y-8">
        ${levelsToRender.map(lvl => {
          const lvlLectures = lectures.filter(l => Number(l.levelId) === Number(lvl.id));
          const ls = stats.levelStats[lvl.id] || { total: 0, completed: 0, percent: 0 };
          return `
            <div class="glass-panel rounded-3xl p-5 sm:p-7 border border-[#252A4A] space-y-5">
              <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#252A4A] pb-4">
                <div class="flex items-start gap-3.5">
                  <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 border" style="background: ${lvl.accent}1A; color: ${lvl.accent}; border-color: ${lvl.accent}4D;">
                    <i class="fa-solid ${lvl.icon}"></i>
                  </div>
                  <div>
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border" style="background: ${lvl.accent}1A; color: ${lvl.accent}; border-color: ${lvl.accent}40;">
                        ${this.esc(lvl.badge)}
                      </span>
                      <span class="text-xs text-[#10B981] font-bold">${ls.completed} / ${ls.total} مكتملة</span>
                    </div>
                    <h3 class="text-lg sm:text-xl font-black text-white mt-1">${this.esc(lvl.title)}</h3>
                    <p class="text-xs text-[#A5B4FC] mt-0.5">${this.esc(lvl.subtitle)}</p>
                  </div>
                </div>

                <div class="w-full md:w-48 space-y-1">
                  <div class="flex justify-between text-[11px] text-[#A5B4FC] font-bold">
                    <span>تقدم المستوى</span>
                    <span class="text-[#FFB800] font-mono">${ls.percent}%</span>
                  </div>
                  <div class="w-full h-2 bg-[#090A14] rounded-full overflow-hidden border border-[#252A4A]">
                    <div class="h-full rounded-full transition-all duration-300" style="width:${ls.percent}%; background:${lvl.accent};"></div>
                  </div>
                </div>
              </div>

              ${
                lvlLectures.length === 0
                  ? `<div class="text-center py-6 text-xs text-[#A5B4FC]">لا توجد محاضرات في هذا المستوى حالياً. يمكنك إضافة محاضرة من لوحة إدارة المحتوى.</div>`
                  : `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      ${lvlLectures.map(lec => this.renderLectureCard(lec, lvl)).join('')}
                    </div>`
              }
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  renderLectureCard(lec, lvl) {
    const isCompleted = window.orgCourseStore.isLectureCompleted(lec.id);
    const attempt = window.orgCourseStore.getQuizAttempt(lec.id);
    const hasVideo = lec.video && lec.video.type && lec.video.type !== 'none';
    const hasPdf = lec.pdf && lec.pdf.mediaId;
    const sheetCount = Array.isArray(lec.sheetImages) ? lec.sheetImages.length : 0;

    return `
      <div class="bg-[#090A14]/90 hover:bg-[#14172B] border ${isCompleted ? 'border-[#10B981]/50' : 'border-[#252A4A] hover:border-[#FF3366]/50'} rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all group">
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-xl text-xs font-black border" style="background: ${lvl.accent}1A; color: ${lvl.accent}; border-color: ${lvl.accent}40;">
              محاضرة ${lec.number}
            </span>
            ${
              isCompleted
                ? `<span class="bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <i class="fa-solid fa-circle-check"></i> مكتملة
                  </span>`
                : `<span class="bg-[#191C36] text-[#A5B4FC] border border-[#252A4A] text-[11px] font-bold px-2.5 py-1 rounded-full">
                    غير مكتملة
                  </span>`
            }
          </div>

          <h4 class="text-base font-black text-white group-hover:text-[#FF3366] transition-colors leading-snug">
            ${this.esc(lec.title)}
          </h4>

          <p class="text-xs text-[#CBD5E1] leading-relaxed line-clamp-2">
            ${this.esc(lec.description)}
          </p>

          <!-- Honest Content Badges -->
          <div class="flex flex-wrap gap-1.5 text-[10px]">
            ${
              hasVideo
                ? `<span class="bg-[#FF3366]/15 text-[#FF5C85] border border-[#FF3366]/30 px-2 py-0.5 rounded-md font-bold"><i class="fa-solid fa-video ml-1"></i>فيديو مرفوع</span>`
                : `<span class="bg-[#121426] text-[#A5B4FC]/65 border border-[#252A4A] px-2 py-0.5 rounded-md">بدون فيديو بعد</span>`
            }
            ${
              hasPdf
                ? `<span class="bg-[#FFB800]/15 text-[#FFB800] border border-[#FFB800]/30 px-2 py-0.5 rounded-md font-bold"><i class="fa-solid fa-file-pdf ml-1"></i>PDF مرفوع</span>`
                : ''
            }
            ${
              sheetCount > 0
                ? `<span class="bg-[#7C3AED]/15 text-[#A5B4FC] border border-[#7C3AED]/30 px-2 py-0.5 rounded-md font-bold"><i class="fa-solid fa-image ml-1"></i>${sheetCount} صورة نوتة</span>`
                : ''
            }
            <span class="bg-[#191C36] text-[#10B981] border border-[#252A4A] px-2 py-0.5 rounded-md font-bold">
              <i class="fa-solid fa-music ml-1"></i>نوتة + ${(lec.quiz || []).length} أسئلة
            </span>
          </div>
        </div>

        <div class="pt-3 border-t border-[#252A4A] flex items-center justify-between gap-2">
          ${
            attempt && attempt.submitted
              ? `<span class="text-[11px] font-bold text-[#FFB800]">نتيجة الاختبار: ${attempt.score}/${attempt.total}</span>`
              : `<span class="text-[11px] text-[#A5B4FC]">${(lec.exercises || []).length} تدريبات عملية</span>`
          }
          <button onclick="orgCourseApp.openLecture('${lec.id}')" class="bg-gradient-to-r from-[#FF3366] to-[#7C3AED] hover:opacity-95 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md active:scale-95">
            <span>فتح المحاضرة</span>
            <i class="fa-solid fa-arrow-left text-[10px]"></i>
          </button>
        </div>
      </div>
    `;
  }

  setLevelFilter(lvl) {
    if (window.musicAudio) window.musicAudio.playClick();
    this.activeLevelFilter = lvl;
    this.renderCourseHomeView(document.getElementById('org-course-root'));
  }

  openLecture(lectureId) {
    if (!window.orgCourseStore.getLectureById(lectureId)) return;
    this.switchSubView('lecture', { lectureId });
  }

  // ==================== 2. DEDICATED LECTURE PAGE ====================
  renderLectureView(container) {
    const lec = window.orgCourseStore.getLectureById(this.currentLectureId) || window.orgCourseStore.getLectures()[0];
    if (!lec) {
      this.switchSubView('home');
      return;
    }
    this.currentLectureId = lec.id;

    const totalCount = window.orgCourseStore.getLectures().length;
    const isCompleted = window.orgCourseStore.isLectureCompleted(lec.id);
    const { prev, next } = window.orgCourseStore.getAdjacentLectures(lec.id);
    const levelObj = (window.ORG_COURSE_DATA.levels || []).find(l => Number(l.id) === Number(lec.levelId));
    const stats = window.orgCourseStore.getProgressStats();

    container.innerHTML = `
      ${this.renderTopBar()}

      <!-- Breadcrumb & Progress Strip -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <button onclick="orgCourseApp.switchSubView('home')" class="text-[#A5B4FC] hover:text-[#FF3366] font-bold flex items-center gap-1.5 transition">
            <i class="fa-solid fa-arrow-right"></i>
            <span>العودة لصفحة الكورس</span>
          </button>
          <span class="text-[#252A4A]">/</span>
          <span class="text-[#FFB800] font-bold">${levelObj ? this.esc(levelObj.title) : ''}</span>
          <span class="text-[#252A4A]">/</span>
          <span class="text-white font-black">المحاضرة ${lec.number} من ${totalCount}</span>
        </div>

        <div class="flex items-center gap-2">
          <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'media' })" class="bg-[#121426] hover:bg-[#191C36] text-[#A5B4FC] hover:text-white border border-[#252A4A] px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5">
            <i class="fa-solid fa-pen-to-square text-[#FFB800]"></i>
            <span>تعديل / رفع محتوى لهذه المحاضرة</span>
          </button>
        </div>
      </div>

      <!-- 1. LECTURE HEADER & 2. DESCRIPTION & 3. OBJECTIVES -->
      <div class="glass-panel rounded-3xl p-6 sm:p-8 border border-[#252A4A] mb-6 space-y-6">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#252A4A] pb-5">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white text-xs font-black px-3 py-1 rounded-full">
                المحاضرة رقم ${lec.number}
              </span>
              ${
                isCompleted
                  ? `<span class="bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1"><i class="fa-solid fa-circle-check"></i> تم إكمال المحاضرة</span>`
                  : `<span class="bg-[#191C36] text-[#A5B4FC] border border-[#252A4A] text-xs font-bold px-3 py-1 rounded-full">قيد الدراسة</span>`
              }
              <span class="text-xs text-[#A5B4FC] font-mono">تقدم الكورس: ${stats.percent}%</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-white">${this.esc(lec.title)}</h1>
            <p class="text-sm text-[#CBD5E1] leading-relaxed max-w-4xl">${this.esc(lec.description)}</p>
          </div>

          <!-- Mark Complete CTA (Top) -->
          <div class="flex-shrink-0">
            ${this.renderCompleteButtonHtml(lec.id, isCompleted)}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Detailed Explanation -->
          <div class="lg:col-span-7 bg-[#090A14]/90 rounded-2xl p-5 border border-[#252A4A] space-y-2">
            <h3 class="text-sm font-black text-[#FFB800] flex items-center gap-2">
              <i class="fa-solid fa-book-open"></i>
              <span>شرح المحاضرة التفصيلي:</span>
            </h3>
            <p class="text-xs sm:text-sm text-[#CBD5E1] leading-loose whitespace-pre-line">
              ${this.esc(lec.detailedNotes || lec.description)}
            </p>
          </div>

          <!-- 3. Learning Objectives -->
          <div class="lg:col-span-5 bg-[#090A14]/90 rounded-2xl p-5 border border-[#252A4A] space-y-3">
            <h3 class="text-sm font-black text-[#10B981] flex items-center gap-2">
              <i class="fa-solid fa-bullseye"></i>
              <span>أهداف التعلم في هذه المحاضرة:</span>
            </h3>
            <ul class="space-y-2">
              ${(lec.objectives || []).map(obj => `
                <li class="flex items-start gap-2 text-xs sm:text-sm text-[#E2E8F0]">
                  <i class="fa-solid fa-check text-[#10B981] mt-1 flex-shrink-0"></i>
                  <span>${this.esc(obj)}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- 4. VIDEO SECTION & 5. PDF MEMO SECTION -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <!-- 4. Video Player -->
        <div class="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-6 border border-[#252A4A] space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#252A4A] pb-3">
            <h3 class="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-circle-play text-[#FF3366]"></i>
              <span>فيديو شرح المحاضرة</span>
            </h3>
            <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'media' })" class="text-xs bg-[#191C36] hover:bg-[#252A4A] text-[#FFB800] font-bold px-3 py-1.5 rounded-xl border border-[#252A4A] transition">
              <i class="fa-solid fa-upload ml-1"></i> رفع MP4 أو رابط YouTube
            </button>
          </div>
          <div id="org-lecture-video-slot">
            ${this.renderVideoInitialSlot(lec)}
          </div>
        </div>

        <!-- 5. PDF Explanation Memo -->
        <div class="lg:col-span-4 glass-panel rounded-3xl p-5 sm:p-6 border border-[#252A4A] flex flex-col justify-between space-y-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between border-b border-[#252A4A] pb-3">
              <h3 class="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <i class="fa-solid fa-file-pdf text-[#FFB800]"></i>
                <span>مذكرة الشرح (PDF)</span>
              </h3>
            </div>
            <div id="org-lecture-pdf-slot">
              ${this.renderPdfInitialSlot(lec)}
            </div>
          </div>

          <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'media' })" class="w-full bg-[#191C36] hover:bg-[#252A4A] text-[#A5B4FC] hover:text-white text-xs font-bold py-2.5 rounded-xl border border-[#252A4A] transition flex items-center justify-center gap-2">
            <i class="fa-solid fa-cloud-arrow-up text-[#FFB800]"></i>
            <span>${lec.pdf && lec.pdf.mediaId ? 'تغيير ملف PDF' : 'رفع مذكرة PDF الآن'}</span>
          </button>
        </div>
      </div>

      <!-- 6. REAL MUSICAL NOTATION ON STAFF & UPLOADED SHEET IMAGES -->
      <div class="glass-panel rounded-3xl p-5 sm:p-7 border border-[#252A4A] mb-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#252A4A] pb-4">
          <div>
            <h3 class="text-base sm:text-xl font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-music text-[#FF3366]"></i>
              <span>النوتة الموسيقية الحقيقية على المدرج</span>
            </h3>
            <p class="text-xs text-[#A5B4FC] mt-0.5">${lec.notation ? this.esc(lec.notation.title) : 'مدرج موسيقي تفاعلي قابل للتشغيل والطباعة'}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-2 bg-[#090A14] px-3 py-1.5 rounded-xl border border-[#252A4A] text-xs">
              <span class="text-[#A5B4FC]">السرعة:</span>
              <input type="range" min="50" max="150" value="${this.lecturePlayBpm}" oninput="orgCourseApp.lecturePlayBpm=Number(this.value); document.getElementById('lec-bpm-val').innerText=this.value+' BPM';" class="w-20 accent-[#FF3366]">
              <span id="lec-bpm-val" class="font-mono text-[#FFB800] font-bold">${this.lecturePlayBpm} BPM</span>
            </div>
            <button onclick="orgCourseApp.playLectureNotation()" class="btn-primary-glow text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5">
              <i class="fa-solid fa-play"></i> <span>عزف النوتة</span>
            </button>
            <button onclick="orgCourseApp.stopLectureNotation()" class="bg-[#191C36] hover:bg-[#252A4A] text-[#A5B4FC] hover:text-white text-xs font-bold px-3 py-2 rounded-xl border border-[#252A4A]">
              <i class="fa-solid fa-stop"></i>
            </button>
            <button onclick="orgCourseApp.printLectureNotation()" class="bg-[#121426] hover:bg-[#191C36] text-[#FFB800] text-xs font-bold px-4 py-2 rounded-xl border border-[#FFB800]/35 flex items-center gap-1.5">
              <i class="fa-solid fa-print"></i> <span>طباعة النوتة</span>
            </button>
          </div>
        </div>

        <div id="org-lecture-notation-svg-wrap" class="overflow-x-auto pb-1">
          ${lec.notation ? window.orgNotation.renderSVG(lec.notation) : '<p class="text-xs text-[#A5B4FC]">لا توجد نوتة مدرجة بعد.</p>'}
        </div>

        ${lec.notation && lec.notation.subtitle ? `
          <div class="bg-[#090A14] p-3.5 rounded-xl border border-[#252A4A] text-xs text-[#CBD5E1] flex items-center gap-2">
            <i class="fa-solid fa-lightbulb text-[#FFB800]"></i>
            <span>${this.esc(lec.notation.subtitle)}</span>
          </div>
        ` : ''}

        <!-- Uploaded Sheet Images (if any) -->
        <div id="org-lecture-sheet-images-slot" class="pt-2 border-t border-[#252A4A]/60">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold text-[#A5B4FC] flex items-center gap-1.5">
              <i class="fa-solid fa-images text-[#7C3AED]"></i>
              صور النوتات المرفوعة للمحاضرة (${(lec.sheetImages || []).length})
            </span>
            <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'media' })" class="text-xs text-[#FF3366] hover:underline font-bold">
              + رفع صور نوتات
            </button>
          </div>
          <div id="org-lecture-sheet-images-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${
              (!lec.sheetImages || lec.sheetImages.length === 0)
                ? `<div class="col-span-full bg-[#090A14]/70 border border-dashed border-[#252A4A] rounded-2xl p-4 text-center text-xs text-[#A5B4FC]">لم يتم رفع صور نوتات إضافية لهذه المحاضرة بعد. النوتة الموسيقية الحقيقية على المدرج أعلاه جاهزة للعرض والطباعة.</div>`
                : `<div class="col-span-full text-xs text-[#A5B4FC]">جاري تحميل صور النوتة...</div>`
            }
          </div>
        </div>
      </div>

      <!-- 7. NOTE NAMES & FINGER NUMBERS + 8. PRACTICAL EXERCISES -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        
        <!-- 7. Notes & Fingerings Guide + Playable Note Buttons -->
        <div class="lg:col-span-6 glass-panel rounded-3xl p-5 sm:p-6 border border-[#252A4A] space-y-4">
          <div class="flex items-center justify-between border-b border-[#252A4A] pb-3">
            <h3 class="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-hand text-[#FFB800]"></i>
              <span>نوتة أسماء النغمات وأرقام الأصابع</span>
            </h3>
            <span class="text-[11px] text-[#A5B4FC]">اضغط على النغمة لسماعها 🎹</span>
          </div>

          <!-- Quick Playable Note Strip extracted from lecture notation -->
          ${this.renderLecturePlayableStrip(lec)}

          <div class="space-y-2.5">
            ${
              (lec.noteFingerGuide || []).length === 0
                ? `<p class="text-xs text-[#A5B4FC]">يمكنك إضافة دليل أسماء النغمات والأصابع من لوحة إدارة المحتوى.</p>`
                : (lec.noteFingerGuide || []).map(item => `
                  <div class="bg-[#090A14] border border-[#252A4A] rounded-2xl p-3.5 space-y-1">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <span class="text-sm font-black text-white">${this.esc(item.ar)}</span>
                        <span class="text-xs font-mono bg-[#191C36] text-[#A5B4FC] px-2 py-0.5 rounded-md">${this.esc(item.eng)}</span>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <span class="text-[11px] bg-[#FFB800]/15 text-[#FFB800] border border-[#FFB800]/30 px-2.5 py-0.5 rounded-full font-bold">الإصبع: ${this.esc(item.finger)}</span>
                        <span class="text-[11px] bg-[#7C3AED]/15 text-[#A5B4FC] border border-[#7C3AED]/30 px-2 py-0.5 rounded-full font-bold">${this.esc(item.hand)}</span>
                      </div>
                    </div>
                    <p class="text-xs text-[#CBD5E1]">${this.esc(item.tip)}</p>
                  </div>
                `).join('')
            }
          </div>
        </div>

        <!-- 8. Practical Exercises -->
        <div class="lg:col-span-6 glass-panel rounded-3xl p-5 sm:p-6 border border-[#252A4A] space-y-4">
          <div class="flex items-center justify-between border-b border-[#252A4A] pb-3">
            <h3 class="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-dumbbell text-[#10B981]"></i>
              <span>التدريبات العملية</span>
            </h3>
            <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'exercises' })" class="text-xs text-[#FF3366] hover:underline font-bold">
              + إضافة / تعديل تدريبات
            </button>
          </div>

          <div class="space-y-3">
            ${
              (lec.exercises || []).length === 0
                ? `<div class="bg-[#090A14] border border-dashed border-[#252A4A] rounded-2xl p-6 text-center text-xs text-[#A5B4FC]">لا توجد تدريبات مضافة لهذه المحاضرة بعد.</div>`
                : (lec.exercises || []).map((ex, idx) => {
                    const checked = window.orgCourseStore.isExerciseChecked(lec.id, idx);
                    return `
                      <div class="bg-[#090A14] border ${checked ? 'border-[#10B981]/50' : 'border-[#252A4A]'} rounded-2xl p-4 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <h4 class="text-sm font-black text-white flex items-center gap-2">
                            <span class="w-6 h-6 rounded-full bg-[#10B981]/20 text-[#10B981] text-xs font-mono flex items-center justify-center">${idx + 1}</span>
                            ${this.esc(ex.title)}
                          </h4>
                          <div class="flex items-center gap-2 text-[11px]">
                            <span class="bg-[#191C36] text-[#A5B4FC] px-2 py-0.5 rounded-md border border-[#252A4A]">${this.esc(ex.hand)}</span>
                            <span class="bg-[#FF3366]/15 text-[#FF5C85] px-2 py-0.5 rounded-md font-mono font-bold">${ex.bpm || 70} BPM</span>
                          </div>
                        </div>
                        <p class="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">${this.esc(ex.steps)}</p>
                        <div class="pt-1 flex items-center justify-between">
                          <button onclick="orgCourseApp.toggleExercise('${lec.id}', ${idx})" class="text-xs font-bold px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 ${checked ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/40' : 'bg-[#121426] text-[#A5B4FC] hover:text-white border-[#252A4A]'}">
                            <i class="fa-solid ${checked ? 'fa-circle-check' : 'fa-circle'}"></i>
                            <span>${checked ? 'تم التدريب على التمرين' : 'تحديد كـ تم التدريب'}</span>
                          </button>
                          <button onclick="if(window.app) app.openMetronomeModal();" class="text-[11px] text-[#FFB800] hover:underline font-bold">
                            <i class="fa-solid fa-stopwatch ml-1"></i> فتح المترونوم
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')
            }
          </div>
        </div>

      </div>

      <!-- 9. SHORT 5-QUESTION MULTIPLE-CHOICE QUIZ -->
      <div class="glass-panel rounded-3xl p-6 sm:p-8 border border-[#252A4A] mb-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#252A4A] pb-4">
          <div>
            <h3 class="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-clipboard-question text-[#7C3AED]"></i>
              <span>الاختبار القصير للمحاضرة (${(lec.quiz || []).length} أسئلة اختيار من متعدد)</span>
            </h3>
            <p class="text-xs text-[#A5B4FC] mt-0.5">اختر الإجابة الصحيحة لكل سؤال ثم اضغط «تصحيح الاختبار وعرض النتيجة» لرؤية التصحيح والشرح.</p>
          </div>
          <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'quiz' })" class="text-xs bg-[#191C36] hover:bg-[#252A4A] text-[#A5B4FC] hover:text-white px-3.5 py-2 rounded-xl border border-[#252A4A] font-bold">
            <i class="fa-solid fa-pen ml-1"></i> تعديل / إضافة أسئلة
          </button>
        </div>
        <div id="org-lecture-quiz-box">
          ${this.renderQuizHtml(lec)}
        </div>
      </div>

      <!-- 10. PREVIOUS LECTURE, 11. NEXT LECTURE, 12. MARK LECTURE COMPLETE -->
      <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-[#252A4A] flex flex-wrap items-center justify-between gap-4">
        <div>
          ${
            prev
              ? `<button onclick="orgCourseApp.openLecture('${prev.id}')" class="bg-[#191C36] hover:bg-[#252A4A] text-white border border-[#252A4A] px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center gap-2">
                  <i class="fa-solid fa-arrow-right text-[#FF3366]"></i>
                  <span>المحاضرة السابقة (${prev.number})</span>
                </button>`
              : `<button disabled class="bg-[#090A14] text-[#A5B4FC]/40 border border-[#252A4A] px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold cursor-not-allowed flex items-center gap-2">
                  <i class="fa-solid fa-arrow-right"></i>
                  <span>المحاضرة السابقة</span>
                </button>`
          }
        </div>

        <div class="order-first sm:order-none w-full sm:w-auto flex justify-center">
          ${this.renderCompleteButtonHtml(lec.id, isCompleted)}
        </div>

        <div>
          ${
            next
              ? `<button onclick="orgCourseApp.openLecture('${next.id}')" class="btn-primary-glow px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center gap-2">
                  <span>المحاضرة التالية (${next.number})</span>
                  <i class="fa-solid fa-arrow-left"></i>
                </button>`
              : `<button onclick="orgCourseApp.switchSubView('home')" class="bg-[#10B981] hover:bg-[#059669] text-white px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition flex items-center gap-2">
                  <span>إنهاء والعودة لصفحة الكورس</span>
                  <i class="fa-solid fa-trophy"></i>
                </button>`
          }
        </div>
      </div>
    `;

    // Hydrate IndexedDB media asynchronously (MP4, PDF, Sheet Images)
    this.hydrateLectureMedia(lec);
  }

  renderCompleteButtonHtml(lectureId, isCompleted) {
    if (isCompleted) {
      return `
        <div class="flex items-center gap-2">
          <span class="bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 px-5 py-3 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2">
            <i class="fa-solid fa-circle-check"></i>
            <span>تم إكمال المحاضرة ✓</span>
          </span>
          <button onclick="orgCourseApp.unmarkComplete('${lectureId}')" title="إلغاء الإكمال" class="bg-[#191C36] hover:bg-red-500/20 text-[#A5B4FC] hover:text-red-300 border border-[#252A4A] px-3 py-3 rounded-2xl text-xs font-bold transition">
            تراجع
          </button>
        </div>
      `;
    }
    return `
      <button onclick="orgCourseApp.markComplete('${lectureId}')" class="bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#34D399] hover:to-[#10B981] text-white px-6 py-3 rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-[#10B981]/25 transition active:scale-95 flex items-center gap-2">
        <i class="fa-solid fa-check"></i>
        <span>تم إكمال المحاضرة</span>
      </button>
    `;
  }

  markComplete(lectureId) {
    const res = window.orgCourseStore.markLectureComplete(lectureId);
    if (res.success) {
      if (window.musicAudio) window.musicAudio.playFanfare();
      if (res.isNew && window.confetti) {
        window.confetti({ particleCount: 70, spread: 60 });
      }
      this.toast(`تم إكمال المحاضرة! تقدمك الآن ${res.stats.completedCount} من ${res.stats.totalCount} (${res.stats.percent}%) 🎹`, 'success');
      this.renderActiveSubView(false);
    }
  }

  unmarkComplete(lectureId) {
    window.orgCourseStore.unmarkLectureComplete(lectureId);
    if (window.musicAudio) window.musicAudio.playClick();
    this.toast('تمت إزالة علامة إكمال المحاضرة', 'info');
    this.renderActiveSubView(false);
  }

  renderVideoInitialSlot(lec) {
    const vid = lec.video || { type: 'none' };
    if (vid.type === 'youtube' && vid.youtubeUrl) {
      const embedUrl = this.toYoutubeEmbed(vid.youtubeUrl);
      if (embedUrl) {
        return `
          <div class="aspect-video w-full rounded-2xl overflow-hidden border border-[#252A4A] bg-black">
            <iframe src="${this.esc(embedUrl)}" class="w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        `;
      }
      return `
        <div class="bg-[#090A14] border border-[#252A4A] rounded-2xl p-6 text-center space-y-3">
          <p class="text-xs text-[#FFB800]">رابط يوتيوب مضاف: <a href="${this.esc(vid.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="underline">${this.esc(vid.youtubeUrl)}</a></p>
        </div>
      `;
    }
    if (vid.type === 'mp4' && vid.mediaId) {
      return `
        <div class="aspect-video w-full rounded-2xl overflow-hidden border border-[#252A4A] bg-black flex items-center justify-center text-xs text-[#A5B4FC]">
          جاري تحميل فيديو المحاضرة (${this.esc(vid.fileName || 'MP4')})...
        </div>
      `;
    }
    // Honest empty state (No fake video!)
    return `
      <div class="aspect-video w-full rounded-2xl border-2 border-dashed border-[#252A4A] bg-[#090A14]/85 flex flex-col items-center justify-center text-center p-6 space-y-3">
        <div class="w-16 h-16 rounded-2xl bg-[#191C36] text-[#FF3366] flex items-center justify-center text-2xl border border-[#252A4A]">
          <i class="fa-solid fa-film"></i>
        </div>
        <h4 class="text-sm sm:text-base font-black text-white">لم يتم رفع فيديو الشرح لهذه المحاضرة بعد</h4>
        <p class="text-xs text-[#A5B4FC] max-w-md leading-relaxed">
          يمكن للمدرس (الموسيقار يوسف جميل) رفع ملف فيديو MP4 مباشرة أو إضافة رابط فيديو YouTube من خلال لوحة إدارة المحتوى.
        </p>
        <button onclick="orgCourseApp.switchSubView('cms', { lectureId: '${lec.id}', cmsTab: 'media' })" class="btn-primary-glow px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
          <i class="fa-solid fa-plus"></i>
          <span>إضافة فيديو لهذه المحاضرة</span>
        </button>
      </div>
    `;
  }

  renderPdfInitialSlot(lec) {
    if (lec.pdf && lec.pdf.mediaId) {
      return `
        <div class="bg-[#090A14] border border-[#252A4A] rounded-2xl p-4 text-center space-y-2 text-xs text-[#A5B4FC]">
          <i class="fa-solid fa-spinner fa-spin text-[#FFB800] text-lg"></i>
          <div>جاري تجهيز ملف PDF (${this.esc(lec.pdf.fileName)})...</div>
        </div>
      `;
    }
    return `
      <div class="bg-[#090A14]/85 border-2 border-dashed border-[#252A4A] rounded-2xl p-6 text-center space-y-3">
        <div class="w-12 h-12 rounded-2xl bg-[#191C36] text-[#FFB800] flex items-center justify-center text-xl mx-auto border border-[#252A4A]">
          <i class="fa-regular fa-file-pdf"></i>
        </div>
        <h4 class="text-sm font-bold text-white">لم يتم رفع مذكرة PDF بعد</h4>
        <p class="text-xs text-[#A5B4FC] leading-relaxed">
          لا توجد مذكرة PDF مرفوعة لهذه المحاضرة حالياً. يمكنك رفع ملف PDF حقيقي في أي وقت.
        </p>
      </div>
    `;
  }

  async hydrateLectureMedia(lec) {
    if (!window.orgMediaDB) return;

    // 1. Hydrate MP4 video if attached
    if (lec.video && lec.video.type === 'mp4' && lec.video.mediaId) {
      const slot = document.getElementById('org-lecture-video-slot');
      const url = await window.orgMediaDB.getFileUrl(lec.video.mediaId).catch(() => null);
      if (slot && this.currentLectureId === lec.id) {
        if (url) {
          slot.innerHTML = `
            <div class="space-y-2">
              <div class="aspect-video w-full rounded-2xl overflow-hidden border border-[#252A4A] bg-black">
                <video controls playsinline class="w-full h-full" src="${url}"></video>
              </div>
              <div class="flex items-center justify-between text-[11px] text-[#A5B4FC]">
                <span><i class="fa-solid fa-file-video text-[#FF3366] ml-1"></i> ${this.esc(lec.video.fileName)}</span>
                <span>${window.orgMediaDB.formatFileSize(lec.video.size)}</span>
              </div>
            </div>
          `;
        } else {
          slot.innerHTML = `<div class="p-6 text-center text-xs text-red-400 bg-[#090A14] rounded-2xl border border-red-500/30">تعذر العثور على ملف الفيديو في المتصفح الحالي. يرجى إعادة رفعه من لوحة المحتوى.</div>`;
        }
      }
    }

    // 2. Hydrate PDF if attached
    if (lec.pdf && lec.pdf.mediaId) {
      const pdfSlot = document.getElementById('org-lecture-pdf-slot');
      const url = await window.orgMediaDB.getFileUrl(lec.pdf.mediaId).catch(() => null);
      if (pdfSlot && this.currentLectureId === lec.id) {
        if (url) {
          pdfSlot.innerHTML = `
            <div class="bg-[#090A14] border border-[#FFB800]/35 rounded-2xl p-4 space-y-3">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-xl bg-[#FFB800]/20 text-[#FFB800] flex items-center justify-center text-xl flex-shrink-0">
                  <i class="fa-solid fa-file-pdf"></i>
                </div>
                <div class="overflow-hidden">
                  <div class="text-xs font-black text-white truncate">${this.esc(lec.pdf.fileName)}</div>
                  <div class="text-[11px] text-[#10B981] font-mono">${window.orgMediaDB.formatFileSize(lec.pdf.size)} • ملف مرفوع وجاهز</div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="bg-[#191C36] hover:bg-[#252A4A] text-white text-xs font-bold py-2 rounded-xl text-center border border-[#252A4A] transition">
                  <i class="fa-solid fa-eye ml-1"></i> معاينة
                </a>
                <a href="${url}" download="${this.esc(lec.pdf.fileName || 'lesson-memo.pdf')}" class="btn-primary-glow text-xs font-bold py-2 rounded-xl text-center">
                  <i class="fa-solid fa-download ml-1"></i> تحميل PDF
                </a>
              </div>
            </div>
          `;
        } else {
          pdfSlot.innerHTML = `<div class="p-4 text-xs text-red-400 bg-[#090A14] rounded-2xl border border-red-500/30">ملف PDF غير متاح على هذا المتصفح.</div>`;
        }
      }
    }

    // 3. Hydrate Sheet Images if attached
    if (Array.isArray(lec.sheetImages) && lec.sheetImages.length > 0) {
      const grid = document.getElementById('org-lecture-sheet-images-grid');
      if (grid && this.currentLectureId === lec.id) {
        const itemsHtml = [];
        for (const img of lec.sheetImages) {
          const url = await window.orgMediaDB.getFileUrl(img.mediaId).catch(() => null);
          if (url) {
            itemsHtml.push(`
              <div class="bg-[#090A14] border border-[#252A4A] rounded-2xl overflow-hidden group">
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="block aspect-[4/3] bg-black overflow-hidden">
                  <img src="${url}" alt="${this.esc(img.fileName)}" class="w-full h-full object-contain group-hover:scale-105 transition duration-300">
                </a>
                <div class="p-2.5 flex items-center justify-between text-[11px] text-[#A5B4FC]">
                  <span class="truncate">${this.esc(img.fileName)}</span>
                  <a href="${url}" download="${this.esc(img.fileName)}" class="text-[#FFB800] font-bold hover:underline flex-shrink-0 mr-2">تحميل</a>
                </div>
              </div>
            `);
          }
        }
        grid.innerHTML = itemsHtml.length > 0
          ? itemsHtml.join('')
          : `<div class="col-span-full text-xs text-[#A5B4FC]">لم يتم العثور على صور النوتات في المتصفح الحالي.</div>`;
      }
    }
  }

  renderLecturePlayableStrip(lec) {
    if (!lec.notation) return '';
    const notes = lec.notation.clef === 'grand'
      ? (lec.notation.trebleNotes || [])
      : (lec.notation.notes || []);
    const uniquePitches = [];
    const seen = new Set();
    notes.forEach(item => {
      const list = Array.isArray(item.pitches) ? item.pitches : [item.pitch];
      list.forEach(p => {
        const parsed = window.orgNotation.parsePitch(p);
        if (!parsed.isRest && parsed.audioNote && !seen.has(parsed.audioNote)) {
          seen.add(parsed.audioNote);
          uniquePitches.push(parsed);
        }
      });
    });
    if (uniquePitches.length === 0) return '';
    return `
      <div class="flex flex-wrap gap-2 bg-[#090A14] p-3 rounded-2xl border border-[#252A4A]">
        ${uniquePitches.map(p => `
          <button onclick="if(window.musicAudio) window.musicAudio.playPianoNote('${p.audioNote}')" class="px-3 py-2 rounded-xl bg-[#191C36] hover:bg-[#FF3366] text-white border border-[#252A4A] transition text-xs font-bold flex items-center gap-1.5 active:scale-95">
            <span>${this.esc(p.arLabel)}</span>
            <span class="text-[10px] font-mono text-[#FFB800]">${this.esc(p.engLabel)}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  playLectureNotation() {
    const lec = window.orgCourseStore.getLectureById(this.currentLectureId);
    const wrap = document.getElementById('org-lecture-notation-svg-wrap');
    if (lec && lec.notation && wrap) {
      window.orgNotation.playNotation(lec.notation, wrap, this.lecturePlayBpm);
    }
  }

  stopLectureNotation() {
    window.orgNotation.stopPlayback();
    const lec = window.orgCourseStore.getLectureById(this.currentLectureId);
    const wrap = document.getElementById('org-lecture-notation-svg-wrap');
    if (lec && lec.notation && wrap) {
      wrap.innerHTML = window.orgNotation.renderSVG(lec.notation);
    }
  }

  printLectureNotation() {
    const lec = window.orgCourseStore.getLectureById(this.currentLectureId);
    if (lec && lec.notation) {
      window.orgNotation.printNotation(lec.notation, `المحاضرة ${lec.number}: ${lec.title}`);
    }
  }

  toggleExercise(lectureId, exIdx) {
    if (window.musicAudio) window.musicAudio.playClick();
    window.orgCourseStore.toggleExerciseChecked(lectureId, exIdx);
    this.renderActiveSubView(false);
  }

  // ==================== 5-QUESTION QUIZ ENGINE (ثامنًا) ====================
  renderQuizHtml(lec) {
    const quiz = lec.quiz || [];
    if (quiz.length === 0) {
      return `<p class="text-xs text-[#A5B4FC]">لا توجد أسئلة مضافة لهذه المحاضرة حتى الآن.</p>`;
    }

    const attempt = window.orgCourseStore.getQuizAttempt(lec.id);
    const isSubmitted = attempt && attempt.submitted;
    const draft = this.draftQuizAnswers[lec.id] || {};

    let summaryHtml = '';
    if (isSubmitted) {
      const passed = attempt.percent >= 60;
      summaryHtml = `
        <div class="p-5 rounded-2xl border ${passed ? 'bg-[#10B981]/15 border-[#10B981]/40' : 'bg-[#FFB800]/15 border-[#FFB800]/40'} flex flex-wrap items-center justify-between gap-4 mb-5">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-2xl ${passed ? 'bg-[#10B981] text-white' : 'bg-[#FFB800] text-[#090A14]'} flex items-center justify-center text-xl font-black">
              ${attempt.score}/${attempt.total}
            </div>
            <div>
              <h4 class="text-base font-black text-white">
                نتيجة الاختبار: ${attempt.score} من ${attempt.total} (${attempt.percent}%)
              </h4>
              <p class="text-xs text-[#E2E8F0]">
                ${passed ? 'أداء ممتاز! راجع التصحيح بالأسفل لتثبيت المعلومات.' : 'لا بأس! راجع التصحيح بالأسفل ثم أعد الاختبار للتحسن.'}
              </p>
            </div>
          </div>
          <button onclick="orgCourseApp.retakeQuiz('${lec.id}')" class="bg-[#121426] hover:bg-[#191C36] text-white border border-[#252A4A] px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2">
            <i class="fa-solid fa-rotate-right text-[#FF3366]"></i>
            <span>إعادة الاختبار</span>
          </button>
        </div>
      `;
    }

    const questionsHtml = quiz.map((q, qIdx) => {
      const selectedOpt = isSubmitted ? attempt.selectedAnswers[qIdx] : draft[qIdx];
      const isCorrect = isSubmitted && selectedOpt === q.correct;

      return `
        <div class="bg-[#090A14]/90 rounded-2xl p-4 sm:p-5 border ${
          isSubmitted
            ? (isCorrect ? 'border-[#10B981]/50' : 'border-red-500/50')
            : 'border-[#252A4A]'
        } space-y-3">
          <div class="flex items-start justify-between gap-3">
            <h4 class="text-sm font-black text-white flex items-start gap-2.5">
              <span class="w-6 h-6 rounded-full bg-[#7C3AED]/25 text-[#A5B4FC] border border-[#7C3AED]/40 text-xs font-mono flex items-center justify-center flex-shrink-0 mt-0.5">${qIdx + 1}</span>
              <span>${this.esc(q.question)}</span>
            </h4>
            ${
              isSubmitted
                ? (isCorrect
                    ? `<span class="text-[11px] bg-[#10B981]/20 text-[#10B981] px-2.5 py-0.5 rounded-full font-bold flex-shrink-0">إجابة صحيحة ✓</span>`
                    : `<span class="text-[11px] bg-red-500/20 text-red-300 px-2.5 py-0.5 rounded-full font-bold flex-shrink-0">إجابة خاطئة ✕</span>`)
                : ''
            }
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${(q.options || []).map((opt, optIdx) => {
              let optClass = 'bg-[#121426] hover:bg-[#191C36] border-[#252A4A] text-[#CBD5E1]';
              let iconHtml = `<span class="w-5 h-5 rounded-full border border-[#252A4A] flex items-center justify-center text-[10px] flex-shrink-0">${optIdx + 1}</span>`;

              if (isSubmitted) {
                if (optIdx === q.correct) {
                  optClass = 'bg-[#10B981]/20 border-[#10B981] text-white font-bold';
                  iconHtml = `<i class="fa-solid fa-circle-check text-[#10B981]"></i>`;
                } else if (optIdx === selectedOpt && selectedOpt !== q.correct) {
                  optClass = 'bg-red-500/20 border-red-500 text-red-200';
                  iconHtml = `<i class="fa-solid fa-circle-xmark text-red-400"></i>`;
                } else {
                  optClass = 'bg-[#121426]/60 border-[#252A4A]/60 text-[#A5B4FC]/60';
                }
              } else if (selectedOpt === optIdx) {
                optClass = 'bg-gradient-to-r from-[#FF3366]/25 to-[#7C3AED]/25 border-[#FF3366] text-white font-bold';
                iconHtml = `<i class="fa-solid fa-circle-dot text-[#FF3366]"></i>`;
              }

              return `
                <button type="button" ${isSubmitted ? 'disabled' : `onclick="orgCourseApp.selectQuizOption('${lec.id}', ${qIdx}, ${optIdx})"`} class="p-3 rounded-xl border text-right text-xs sm:text-sm transition flex items-center gap-2.5 ${optClass}">
                  ${iconHtml}
                  <span>${this.esc(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${
            isSubmitted
              ? `<div class="p-3 rounded-xl text-xs leading-relaxed ${isCorrect ? 'bg-[#10B981]/10 text-[#A7F3D0] border border-[#10B981]/30' : 'bg-[#FFB800]/10 text-[#FDE68A] border border-[#FFB800]/30'}">
                  <strong class="block mb-0.5"><i class="fa-solid fa-chalkboard-user ml-1"></i> التصحيح والتوضيح:</strong>
                  <span>الإجابة الصحيحة هي: <strong>${this.esc((q.options || [])[q.correct] || '')}</strong> — ${this.esc(q.explanation || '')}</span>
                </div>`
              : ''
          }
        </div>
      `;
    }).join('');

    const submitBtnHtml = isSubmitted
      ? ''
      : `
        <div class="pt-3 flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs text-[#A5B4FC]">أجب عن الأسئلة الخمسة ثم اضغط لاعتماد نتيجتك وعرض التصحيح.</span>
          <button onclick="orgCourseApp.submitQuiz('${lec.id}')" class="btn-primary-glow px-6 py-3 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2">
            <i class="fa-solid fa-check-double"></i>
            <span>تصحيح الاختبار وعرض النتيجة</span>
          </button>
        </div>
      `;

    return `${summaryHtml}<div class="space-y-4">${questionsHtml}</div>${submitBtnHtml}`;
  }

  selectQuizOption(lectureId, qIdx, optIdx) {
    if (window.musicAudio) window.musicAudio.playClick();
    if (!this.draftQuizAnswers[lectureId]) this.draftQuizAnswers[lectureId] = {};
    this.draftQuizAnswers[lectureId][qIdx] = optIdx;
    const box = document.getElementById('org-lecture-quiz-box');
    const lec = window.orgCourseStore.getLectureById(lectureId);
    if (box && lec) box.innerHTML = this.renderQuizHtml(lec);
  }

  submitQuiz(lectureId) {
    const lec = window.orgCourseStore.getLectureById(lectureId);
    if (!lec || !lec.quiz) return;
    const draft = this.draftQuizAnswers[lectureId] || {};
    const selectedList = lec.quiz.map((_, i) => (typeof draft[i] === 'number' ? draft[i] : -1));
    if (selectedList.some(v => v === -1)) {
      this.toast('يرجى الإجابة على جميع الأسئلة قبل التصحيح 📝', 'warning');
      return;
    }

    const attempt = window.orgCourseStore.submitQuizAttempt(lectureId, selectedList);
    if (attempt) {
      if (attempt.percent >= 60 && window.musicAudio) window.musicAudio.playSuccess();
      else if (window.musicAudio) window.musicAudio.playClick();
      this.toast(`تم تصحيح الاختبار! نتيجتك: ${attempt.score} من ${attempt.total} (${attempt.percent}%)`, 'success');
      const box = document.getElementById('org-lecture-quiz-box');
      if (box) box.innerHTML = this.renderQuizHtml(lec);
    }
  }

  retakeQuiz(lectureId) {
    if (window.musicAudio) window.musicAudio.playClick();
    window.orgCourseStore.resetQuizAttempt(lectureId);
    this.draftQuizAnswers[lectureId] = {};
    const lec = window.orgCourseStore.getLectureById(lectureId);
    const box = document.getElementById('org-lecture-quiz-box');
    if (box && lec) box.innerHTML = this.renderQuizHtml(lec);
  }

  // ==================== 3. SPECIALIZED MUSICAL NOTATION STUDIO (تاسعًا) ====================
  renderNotationStudioView(container) {
    const presets = window.ORG_NOTATION_PRESETS || [];
    const categories = ['all', 'اليد اليمنى', 'اليد اليسرى', 'اليدين معاً', 'العلامات الزمنية', 'المقامات الشرقية'];
    const filtered = this.activeNotationCategory === 'all'
      ? presets
      : presets.filter(p => p.category === this.activeNotationCategory);

    const customList = window.orgCourseStore.getCustomNotations();

    container.innerHTML = `
      ${this.renderTopBar()}

      <div class="glass-panel rounded-3xl p-6 sm:p-8 border border-[#252A4A] mb-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-[#252A4A] pb-4">
          <div>
            <span class="text-xs font-bold text-[#FFB800]">قسم متخصص • قابلة للتشغيل والطباعة</span>
            <h1 class="text-2xl sm:text-3xl font-black text-white mt-1">قسم النوتات الموسيقية الحقيقية على المدرج 🎼</h1>
            <p class="text-xs sm:text-sm text-[#A5B4FC] mt-1">يدعم مفتاح صول ومفتاح فا والمدرج المزدوج (اليدين معاً)، وأسماء النغمات والعلامات الزمنية وأرقام الأصابع.</p>
          </div>
          <div class="flex items-center gap-2 bg-[#090A14] px-3.5 py-2 rounded-xl border border-[#252A4A] text-xs">
            <span class="text-[#A5B4FC]">سرعة العزف:</span>
            <input type="range" min="50" max="150" value="${this.studioPlayBpm}" oninput="orgCourseApp.studioPlayBpm=Number(this.value); document.getElementById('studio-bpm-label').innerText=this.value+' BPM';" class="w-24 accent-[#FF3366]">
            <span id="studio-bpm-label" class="font-mono text-[#FFB800] font-bold">${this.studioPlayBpm} BPM</span>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          ${categories.map(cat => `
            <button onclick="orgCourseApp.setNotationCategory('${cat}')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.activeNotationCategory === cat ? 'bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white' : 'bg-[#090A14] text-[#A5B4FC] border border-[#252A4A] hover:text-white'}">
              ${cat === 'all' ? 'جميع النوتات التدريبية' : cat}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- PRESET REAL SHEET MUSIC EXERCISES -->
      <div class="space-y-6 mb-8">
        ${filtered.map(preset => `
          <div class="glass-panel rounded-3xl p-5 sm:p-6 border border-[#252A4A] space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span class="text-[11px] bg-[#FF3366]/15 text-[#FF5C85] border border-[#FF3366]/30 px-2.5 py-0.5 rounded-full font-bold">${this.esc(preset.category)}</span>
                <h3 class="text-base sm:text-lg font-black text-white mt-1">${this.esc(preset.title)}</h3>
                <p class="text-xs text-[#A5B4FC]">${this.esc(preset.subtitle)}</p>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="orgCourseApp.playPresetNotation('${preset.id}')" class="btn-primary-glow text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5">
                  <i class="fa-solid fa-play"></i> <span>تشغيل صوتي</span>
                </button>
                <button onclick="orgCourseApp.printPresetNotation('${preset.id}')" class="bg-[#191C36] hover:bg-[#252A4A] text-[#FFB800] text-xs font-bold px-4 py-2 rounded-xl border border-[#FFB800]/35 flex items-center gap-1.5">
                  <i class="fa-solid fa-print"></i> <span>طباعة PDF</span>
                </button>
              </div>
            </div>
            <div id="preset-svg-${preset.id}" class="overflow-x-auto">
              ${window.orgNotation.renderSVG(preset.config)}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- INTERACTIVE PRINTABLE NOTATION COMPOSER -->
      <div class="glass-panel rounded-3xl p-6 sm:p-8 border border-[#FFB800]/35 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#252A4A] pb-4">
          <div>
            <h2 class="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-wand-magic-sparkles text-[#FFB800]"></i>
              <span>كتابة وطباعة نوتة موسيقية مخصصة</span>
            </h2>
            <p class="text-xs text-[#A5B4FC]">اختر المفتاح والميزان والزمن وإصبع العزف ثم أضف النغمات على المدرج لطباعتها أو عزفها.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="orgCourseApp.playComposer()" class="btn-primary-glow text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5">
              <i class="fa-solid fa-play"></i> <span>عزف النوتة</span>
            </button>
            <button onclick="orgCourseApp.printComposer()" class="bg-[#191C36] hover:bg-[#252A4A] text-[#FFB800] text-xs font-bold px-4 py-2 rounded-xl border border-[#FFB800]/35 flex items-center gap-1.5">
              <i class="fa-solid fa-print"></i> <span>طباعة النوتة</span>
            </button>
            <button onclick="orgCourseApp.saveComposerNotation()" class="bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#10B981] text-xs font-bold px-4 py-2 rounded-xl border border-[#10B981]/40 flex items-center gap-1.5">
              <i class="fa-solid fa-floppy-disk"></i> <span>حفظ في قائمتي</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-5 gap-3 bg-[#090A14] p-4 rounded-2xl border border-[#252A4A]">
          <div class="md:col-span-2">
            <label class="block text-[11px] text-[#A5B4FC] mb-1">عنوان التمرين</label>
            <input type="text" value="${this.esc(this.composer.title)}" oninput="orgCourseApp.composer.title=this.value" class="w-full bg-[#121426] border border-[#252A4A] rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-[#FF3366]">
          </div>
          <div>
            <label class="block text-[11px] text-[#A5B4FC] mb-1">المفتاح الموسيقي</label>
            <select onchange="orgCourseApp.composer.clef=this.value; orgCourseApp.refreshComposerSvg();" class="w-full bg-[#121426] border border-[#252A4A] rounded-xl px-3 py-2 text-xs text-white outline-none">
              <option value="treble" ${this.composer.clef === 'treble' ? 'selected' : ''}>مفتاح صول (اليمنى)</option>
              <option value="bass" ${this.composer.clef === 'bass' ? 'selected' : ''}>مفتاح فا (اليسرى)</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] text-[#A5B4FC] mb-1">الميزان الزمني</label>
            <select onchange="orgCourseApp.composer.timeSignature=this.value; orgCourseApp.refreshComposerSvg();" class="w-full bg-[#121426] border border-[#252A4A] rounded-xl px-3 py-2 text-xs text-white outline-none">
              <option value="4/4" ${this.composer.timeSignature === '4/4' ? 'selected' : ''}>4/4</option>
              <option value="3/4" ${this.composer.timeSignature === '3/4' ? 'selected' : ''}>3/4</option>
              <option value="2/4" ${this.composer.timeSignature === '2/4' ? 'selected' : ''}>2/4</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] text-[#A5B4FC] mb-1">العلامة الزمنية</label>
            <select onchange="orgCourseApp.composer.selectedDur=this.value;" class="w-full bg-[#121426] border border-[#252A4A] rounded-xl px-3 py-2 text-xs text-white outline-none">
              <option value="w" ${this.composer.selectedDur === 'w' ? 'selected' : ''}>روند (4 عدات)</option>
              <option value="h" ${this.composer.selectedDur === 'h' ? 'selected' : ''}>بلانش (عدتان)</option>
              <option value="q" ${this.composer.selectedDur === 'q' ? 'selected' : ''}>نوار (عدة واحدة)</option>
              <option value="8" ${this.composer.selectedDur === '8' ? 'selected' : ''}>كروش (نصف عدة)</option>
            </select>
          </div>
        </div>

        <!-- Note & Finger Picker -->
        <div class="bg-[#090A14] p-4 rounded-2xl border border-[#252A4A] space-y-3">
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="text-[#A5B4FC] font-bold">التحويل:</span>
            ${[
              ['', 'طبيعي'], ['#', 'ديز ♯'], ['b', 'بيمول ♭'], ['hf', 'ربع تون ♭½']
            ].map(([val, lbl]) => `
              <button type="button" onclick="orgCourseApp.composer.selectedAcc='${val}'; orgCourseApp.renderNotationStudioView(document.getElementById('org-course-root'));" class="px-2.5 py-1 rounded-lg border font-bold ${this.composer.selectedAcc === val ? 'bg-[#FF3366] text-white border-[#FF3366]' : 'bg-[#121426] text-[#A5B4FC] border-[#252A4A]'}">${lbl}</button>
            `).join('')}

            <span class="text-[#A5B4FC] font-bold mr-2">رقم الإصبع:</span>
            ${['1','2','3','4','5'].map(f => `
              <button type="button" onclick="orgCourseApp.composer.selectedFinger='${f}'; orgCourseApp.renderNotationStudioView(document.getElementById('org-course-root'));" class="w-7 h-7 rounded-full border font-bold ${this.composer.selectedFinger === f ? 'bg-[#FFB800] text-[#090A14] border-[#FFB800]' : 'bg-[#121426] text-[#A5B4FC] border-[#252A4A]'}">${f}</button>
            `).join('')}
          </div>

          <div class="flex flex-wrap items-center gap-1.5 pt-1">
            ${(this.composer.clef === 'bass'
              ? [['C3','دو 3'],['D3','ري 3'],['E3','مي 3'],['F3','فا 3'],['G3','صول 3'],['A3','لا 3'],['B3','سي 3'],['C4','دو 4']]
              : [['C4','دو 4'],['D4','ري 4'],['E4','مي 4'],['F4','فا 4'],['G4','صول 4'],['A4','لا 4'],['B4','سي 4'],['C5','دو 5'],['D5','ري 5'],['E5','مي 5']]
            ).map(([pitch, label]) => `
              <button type="button" onclick="orgCourseApp.addComposerNote('${pitch}')" class="px-3 py-2 rounded-xl bg-[#191C36] hover:bg-[#7C3AED] text-white text-xs font-bold border border-[#252A4A] transition active:scale-95">
                + ${label}
              </button>
            `).join('')}
            <button type="button" onclick="orgCourseApp.addComposerRest()" class="px-3 py-2 rounded-xl bg-[#121426] hover:bg-[#252A4A] text-[#A5B4FC] text-xs font-bold border border-[#252A4A]">+ سكتة</button>
            <button type="button" onclick="orgCourseApp.undoComposerNote()" class="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-300 text-xs font-bold border border-amber-500/30 mr-auto">تراجع</button>
            <button type="button" onclick="orgCourseApp.clearComposerNotes()" class="px-3 py-2 rounded-xl bg-red-500/15 text-red-300 text-xs font-bold border border-red-500/30">مسح الكل</button>
          </div>
        </div>

        <div id="composer-svg-wrap" class="overflow-x-auto">
          ${this.getComposerSvg()}
        </div>

        ${customList.length > 0 ? `
          <div class="pt-4 border-t border-[#252A4A] space-y-3">
            <h3 class="text-sm font-black text-white">نوتاتي المحفوظة (${customList.length}):</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${customList.map(c => `
                <div class="bg-[#090A14] border border-[#252A4A] rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div class="text-xs font-black text-white">${this.esc(c.title)}</div>
                    <div class="text-[11px] text-[#A5B4FC]">${c.clef === 'bass' ? 'مفتاح فا' : 'مفتاح صول'} • ${c.timeSignature} • ${c.notes.length} علامات</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button onclick="orgCourseApp.loadCustomNotation('${c.id}')" class="px-3 py-1.5 rounded-lg bg-[#191C36] text-[#FFB800] text-xs font-bold border border-[#252A4A]">فتح</button>
                    <button onclick="orgCourseApp.deleteCustomNotation('${c.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 text-xs font-bold">حذف</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  setNotationCategory(cat) {
    if (window.musicAudio) window.musicAudio.playClick();
    this.activeNotationCategory = cat;
    this.renderNotationStudioView(document.getElementById('org-course-root'));
  }

  playPresetNotation(presetId) {
    const preset = (window.ORG_NOTATION_PRESETS || []).find(p => p.id === presetId);
    const wrap = document.getElementById(`preset-svg-${presetId}`);
    if (preset && wrap) {
      window.orgNotation.playNotation(preset.config, wrap, this.studioPlayBpm);
    }
  }

  printPresetNotation(presetId) {
    const preset = (window.ORG_NOTATION_PRESETS || []).find(p => p.id === presetId);
    if (preset) {
      window.orgNotation.printNotation(preset.config, preset.title);
    }
  }

  getComposerConfig() {
    return {
      clef: this.composer.clef,
      timeSignature: this.composer.timeSignature,
      title: this.composer.title,
      subtitle: 'نوتة موسيقية مخصصة من استوديو أكاديمية الموسيقار يوسف جميل',
      notes: this.composer.notes
    };
  }

  getComposerSvg() {
    return window.orgNotation.renderSVG(this.getComposerConfig());
  }

  refreshComposerSvg() {
    const wrap = document.getElementById('composer-svg-wrap');
    if (wrap) wrap.innerHTML = this.getComposerSvg();
  }

  addComposerNote(basePitch) {
    const m = basePitch.match(/^([A-G])(\d)$/);
    if (!m) return;
    const pitch = `${m[1]}${this.composer.selectedAcc}${m[2]}`;
    const parsed = window.orgNotation.parsePitch(pitch);
    if (window.musicAudio && parsed.audioNote) {
      window.musicAudio.playPianoNote(parsed.audioNote);
    }
    this.composer.notes.push({
      pitch,
      dur: this.composer.selectedDur,
      finger: this.composer.selectedFinger,
      label: parsed.arLabel
    });
    this.refreshComposerSvg();
  }

  addComposerRest() {
    if (window.musicAudio) window.musicAudio.playClick();
    this.composer.notes.push({
      pitch: 'R',
      dur: this.composer.selectedDur,
      finger: '',
      label: 'سكتة'
    });
    this.refreshComposerSvg();
  }

  undoComposerNote() {
    this.composer.notes.pop();
    this.refreshComposerSvg();
  }

  clearComposerNotes() {
    this.composer.notes = [];
    this.refreshComposerSvg();
  }

  playComposer() {
    const wrap = document.getElementById('composer-svg-wrap');
    if (wrap) {
      window.orgNotation.playNotation(this.getComposerConfig(), wrap, this.studioPlayBpm);
    }
  }

  printComposer() {
    window.orgNotation.printNotation(this.getComposerConfig(), this.composer.title);
  }

  saveComposerNotation() {
    if (this.composer.notes.length === 0) {
      this.toast('أضف نغمة واحدة على الأقل قبل الحفظ', 'warning');
      return;
    }
    window.orgCourseStore.saveCustomNotation(JSON.parse(JSON.stringify(this.composer)));
    this.toast('تم حفظ النوتة المخصصة في قائمتك بنجاح 🎼', 'success');
    this.renderNotationStudioView(document.getElementById('org-course-root'));
  }

  loadCustomNotation(id) {
    const found = window.orgCourseStore.getCustomNotations().find(n => n.id === id);
    if (!found) return;
    this.composer = JSON.parse(JSON.stringify(found));
    this.renderNotationStudioView(document.getElementById('org-course-root'));
    this.toast(`تم تحميل "${found.title}" للتعديل أو الطباعة`, 'info');
  }

  deleteCustomNotation(id) {
    window.orgCourseStore.deleteCustomNotation(id);
    this.renderNotationStudioView(document.getElementById('org-course-root'));
  }

  // ==================== 4. CONTENT MANAGEMENT SYSTEM (سادسًا) ====================
  renderCmsView(container) {
    const lectures = window.orgCourseStore.getLectures();
    if (!this.cmsLectureId || !window.orgCourseStore.getLectureById(this.cmsLectureId)) {
      this.cmsLectureId = lectures[0] ? lectures[0].id : null;
    }
    const lec = this.cmsLectureId ? window.orgCourseStore.getLectureById(this.cmsLectureId) : null;

    container.innerHTML = `
      ${this.renderTopBar()}

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- CMS Sidebar: Select / Add / Delete Lectures -->
        <div class="lg:col-span-4 glass-panel rounded-3xl p-5 border border-[#252A4A] space-y-4">
          <div class="flex items-center justify-between border-b border-[#252A4A] pb-3">
            <h2 class="text-base font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-folder-tree text-[#FF3366]"></i>
              <span>إدارة المحاضرات (${lectures.length})</span>
            </h2>
            <button onclick="orgCourseApp.createNewLecturePrompt()" class="btn-primary-glow text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1">
              <i class="fa-solid fa-plus"></i> <span>محاضرة جديدة</span>
            </button>
          </div>

          <div class="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            ${lectures.map(item => {
              const active = lec && item.id === lec.id;
              const hasMedia = (item.video && item.video.type !== 'none') || (item.pdf && item.pdf.mediaId);
              return `
                <button onclick="orgCourseApp.selectCmsLecture('${item.id}')" class="w-full text-right p-3 rounded-xl border transition flex items-center justify-between gap-2 ${active ? 'bg-gradient-to-r from-[#FF3366]/20 to-[#7C3AED]/20 border-[#FF3366] text-white' : 'bg-[#090A14] hover:bg-[#191C36] border-[#252A4A] text-[#CBD5E1]'}">
                  <div class="truncate">
                    <div class="text-xs font-bold truncate">${item.number}. ${this.esc(item.title)}</div>
                    <div class="text-[10px] text-[#A5B4FC]">المستوى ${item.levelId} ${hasMedia ? '• 📎 محتوى مرفوع' : ''}</div>
                  </div>
                  <i class="fa-solid fa-chevron-left text-[10px] opacity-60"></i>
                </button>
              `;
            }).join('')}
          </div>

          <div class="pt-3 border-t border-[#252A4A]">
            <button onclick="orgCourseApp.resetCourseDefaults()" class="w-full bg-[#090A14] hover:bg-red-500/15 text-red-400 border border-red-500/30 py-2 rounded-xl text-xs font-bold transition">
              <i class="fa-solid fa-rotate-left ml-1"></i> استعادة بيانات الكورس الافتراضية
            </button>
          </div>
        </div>

        <!-- CMS Main Editor -->
        <div class="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-7 border border-[#252A4A] space-y-5">
          ${
            !lec
              ? `<div class="text-center py-12 text-sm text-[#A5B4FC]">اختر محاضرة أو أنشئ محاضرة جديدة للبدء.</div>`
              : `
                <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#252A4A] pb-4">
                  <div>
                    <span class="text-xs font-bold text-[#FFB800]">تعديل المحاضرة رقم ${lec.number}</span>
                    <h3 class="text-lg sm:text-xl font-black text-white">${this.esc(lec.title)}</h3>
                  </div>
                  <div class="flex items-center gap-2">
                    <button onclick="orgCourseApp.openLecture('${lec.id}')" class="bg-[#191C36] hover:bg-[#252A4A] text-[#10B981] text-xs font-bold px-3.5 py-2 rounded-xl border border-[#10B981]/30">
                      <i class="fa-solid fa-eye ml-1"></i> معاينة المحاضرة
                    </button>
                    <button onclick="orgCourseApp.deleteCmsLecture('${lec.id}')" class="bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs font-bold px-3.5 py-2 rounded-xl border border-red-500/30">
                      <i class="fa-solid fa-trash ml-1"></i> حذف المحاضرة
                    </button>
                  </div>
                </div>

                <!-- CMS Tabs -->
                <div class="flex flex-wrap gap-2">
                  ${[
                    ['info', 'البيانات والشرح والأهداف', 'fa-pen-to-square'],
                    ['media', 'الفيديو والـ PDF وصور النوتة', 'fa-cloud-arrow-up'],
                    ['exercises', 'التدريبات العملية', 'fa-dumbbell'],
                    ['quiz', `الاختبار والأسئلة (${(lec.quiz || []).length})`, 'fa-circle-question']
                  ].map(([tabId, label, icon]) => `
                    <button onclick="orgCourseApp.setCmsTab('${tabId}')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${this.cmsTab === tabId ? 'bg-gradient-to-r from-[#FF3366] to-[#7C3AED] text-white' : 'bg-[#090A14] text-[#A5B4FC] border border-[#252A4A] hover:text-white'}">
                      <i class="fa-solid ${icon}"></i><span>${label}</span>
                    </button>
                  `).join('')}
                </div>

                <div id="cms-tab-content">
                  ${this.renderCmsTabContent(lec)}
                </div>
              `
          }
        </div>

      </div>
    `;
  }

  renderCmsTabContent(lec) {
    if (this.cmsTab === 'media') {
      const vid = lec.video || { type: 'none' };
      const pdf = lec.pdf || {};
      const imgs = lec.sheetImages || [];
      return `
        <div class="space-y-6">
          <!-- VIDEO UPLOAD & YOUTUBE -->
          <div class="bg-[#090A14] p-5 rounded-2xl border border-[#252A4A] space-y-4">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-black text-white flex items-center gap-2">
                <i class="fa-solid fa-video text-[#FF3366]"></i> فيديو شرح المحاضرة (MP4 أو YouTube)
              </h4>
              ${vid.type !== 'none' ? `<button onclick="orgCourseApp.removeLectureVideo('${lec.id}')" class="text-xs text-red-400 hover:underline font-bold">إزالة الفيديو</button>` : ''}
            </div>

            <div class="text-xs bg-[#121426] p-3 rounded-xl border border-[#252A4A] text-[#CBD5E1]">
              الحالة الحالية:
              ${
                vid.type === 'youtube'
                  ? `<strong class="text-[#10B981]">مربوط برابط YouTube:</strong> <span dir="ltr">${this.esc(vid.youtubeUrl)}</span>`
                  : vid.type === 'mp4'
                    ? `<strong class="text-[#10B981]">تم رفع ملف MP4:</strong> ${this.esc(vid.fileName)}`
                    : `<span class="text-[#A5B4FC]">لم يتم رفع فيديو أو ربط رابط يوتيوب بعد</span>`
              }
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- YouTube Form -->
              <form onsubmit="orgCourseApp.saveYoutubeUrl(event, '${lec.id}')" class="space-y-2">
                <label class="block text-xs font-bold text-[#A5B4FC]">إضافة رابط فيديو YouTube:</label>
                <div class="flex gap-2">
                  <input type="url" id="cms-youtube-input" value="${this.esc(vid.youtubeUrl || '')}" placeholder="https://www.youtube.com/watch?v=..." class="flex-1 bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none focus:border-[#FF3366]" dir="ltr">
                  <button type="submit" class="btn-primary-glow px-4 py-2 rounded-xl text-xs font-bold">حفظ الرابط</button>
                </div>
              </form>

              <!-- MP4 Upload -->
              <div class="space-y-2">
                <label class="block text-xs font-bold text-[#A5B4FC]">أو رفع ملف فيديو MP4 من جهازك:</label>
                <input type="file" accept="video/mp4,video/webm,video/*" onchange="orgCourseApp.handleMp4Upload(event, '${lec.id}')" class="w-full text-xs text-[#CBD5E1] file:ml-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#7C3AED] file:text-white hover:file:bg-[#6D28D9] cursor-pointer bg-[#121426] border border-[#252A4A] rounded-xl p-1.5">
              </div>
            </div>
          </div>

          <!-- PDF UPLOAD -->
          <div class="bg-[#090A14] p-5 rounded-2xl border border-[#252A4A] space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-black text-white flex items-center gap-2">
                <i class="fa-solid fa-file-pdf text-[#FFB800]"></i> رفع مذكرة الشرح (PDF)
              </h4>
              ${pdf.mediaId ? `<button onclick="orgCourseApp.removeLecturePdf('${lec.id}')" class="text-xs text-red-400 hover:underline font-bold">حذف ملف PDF</button>` : ''}
            </div>
            <div class="text-xs bg-[#121426] p-3 rounded-xl border border-[#252A4A] text-[#CBD5E1]">
              الحالة الحالية: ${pdf.mediaId ? `<strong class="text-[#10B981]">مرفوع: ${this.esc(pdf.fileName)}</strong>` : 'لم يتم رفع ملف PDF بعد'}
            </div>
            <input type="file" accept="application/pdf,.pdf" onchange="orgCourseApp.handlePdfUpload(event, '${lec.id}')" class="w-full text-xs text-[#CBD5E1] file:ml-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#FFB800] file:text-[#090A14] cursor-pointer bg-[#121426] border border-[#252A4A] rounded-xl p-1.5">
          </div>

          <!-- SHEET IMAGES UPLOAD -->
          <div class="bg-[#090A14] p-5 rounded-2xl border border-[#252A4A] space-y-3">
            <h4 class="text-sm font-black text-white flex items-center gap-2">
              <i class="fa-solid fa-images text-[#10B981]"></i> رفع صور النوتات الموسيقية (${imgs.length})
            </h4>
            <input type="file" accept="image/*" multiple onchange="orgCourseApp.handleSheetImagesUpload(event, '${lec.id}')" class="w-full text-xs text-[#CBD5E1] file:ml-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#10B981] file:text-white cursor-pointer bg-[#121426] border border-[#252A4A] rounded-xl p-1.5">
            ${imgs.length > 0 ? `
              <div class="space-y-2 pt-2">
                ${imgs.map(im => `
                  <div class="flex items-center justify-between bg-[#121426] px-3 py-2 rounded-xl border border-[#252A4A] text-xs">
                    <span class="text-white truncate">${this.esc(im.fileName)}</span>
                    <button onclick="orgCourseApp.removeSheetImage('${lec.id}', '${im.mediaId}')" class="text-red-400 hover:underline font-bold">حذف</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    if (this.cmsTab === 'exercises') {
      const exList = lec.exercises || [];
      return `
        <div class="space-y-5">
          <div class="space-y-2.5">
            ${exList.length === 0 ? `<p class="text-xs text-[#A5B4FC]">لا توجد تدريبات بعد.</p>` : exList.map((ex, idx) => `
              <div class="bg-[#090A14] p-4 rounded-2xl border border-[#252A4A] flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="text-xs font-black text-white">${idx + 1}. ${this.esc(ex.title)} <span class="text-[#FFB800]">(${this.esc(ex.hand)} • ${ex.bpm} BPM)</span></div>
                  <p class="text-xs text-[#CBD5E1]">${this.esc(ex.steps)}</p>
                </div>
                <button onclick="orgCourseApp.deleteCmsExercise('${lec.id}', ${idx})" class="text-xs text-red-400 hover:underline font-bold flex-shrink-0">حذف</button>
              </div>
            `).join('')}
          </div>

          <form onsubmit="orgCourseApp.addCmsExercise(event, '${lec.id}')" class="bg-[#090A14] p-5 rounded-2xl border border-[#252A4A] space-y-3">
            <h4 class="text-sm font-black text-[#10B981]">+ إضافة تدريب عملي جديد</h4>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" id="cms-ex-title" required placeholder="عنوان التمرين" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
              <input type="text" id="cms-ex-hand" value="اليدين معاً" placeholder="اليد المستخدمة" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
              <input type="number" id="cms-ex-bpm" value="75" min="40" max="200" placeholder="BPM" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
            </div>
            <textarea id="cms-ex-steps" rows="2" required placeholder="خطوات تنفيذ التمرين العملي..." class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none"></textarea>
            <button type="submit" class="btn-primary-glow px-5 py-2 rounded-xl text-xs font-bold">إضافة التمرين</button>
          </form>
        </div>
      `;
    }

    if (this.cmsTab === 'quiz') {
      const qList = lec.quiz || [];
      return `
        <div class="space-y-5">
          <div class="space-y-3">
            ${qList.map((q, idx) => `
              <div class="bg-[#090A14] p-4 rounded-2xl border border-[#252A4A] space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div class="text-xs font-black text-white">${idx + 1}. ${this.esc(q.question)}</div>
                  <button onclick="orgCourseApp.deleteCmsQuiz('${lec.id}', ${idx})" class="text-xs text-red-400 hover:underline font-bold flex-shrink-0">حذف</button>
                </div>
                <div class="text-[11px] text-[#10B981]">الإجابة الصحيحة: ${this.esc((q.options || [])[q.correct] || '')}</div>
                <div class="text-[11px] text-[#A5B4FC]">الشرح: ${this.esc(q.explanation || '')}</div>
              </div>
            `).join('')}
          </div>

          <form onsubmit="orgCourseApp.addCmsQuiz(event, '${lec.id}')" class="bg-[#090A14] p-5 rounded-2xl border border-[#252A4A] space-y-3">
            <h4 class="text-sm font-black text-[#FFB800]">+ إضافة سؤال اختيار من متعدد جديد</h4>
            <input type="text" id="cms-q-text" required placeholder="نص السؤال..." class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input type="text" id="cms-q-opt0" required placeholder="الخيار 1" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
              <input type="text" id="cms-q-opt1" required placeholder="الخيار 2" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
              <input type="text" id="cms-q-opt2" required placeholder="الخيار 3" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
              <input type="text" id="cms-q-opt3" required placeholder="الخيار 4" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select id="cms-q-correct" class="bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
                <option value="0">الإجابة الصحيحة: الخيار 1</option>
                <option value="1">الإجابة الصحيحة: الخيار 2</option>
                <option value="2">الإجابة الصحيحة: الخيار 3</option>
                <option value="3">الإجابة الصحيحة: الخيار 4</option>
              </select>
              <input type="text" id="cms-q-exp" required placeholder="توضيح التصحيح للطالب..." class="sm:col-span-2 bg-[#121426] border border-[#252A4A] text-white px-3 py-2 rounded-xl text-xs outline-none">
            </div>
            <button type="submit" class="btn-primary-glow px-5 py-2 rounded-xl text-xs font-bold">إضافة السؤال للاختبار</button>
          </form>
        </div>
      `;
    }

    // Default tab: 'info'
    return `
      <form onsubmit="orgCourseApp.saveCmsLectureInfo(event, '${lec.id}')" class="bg-[#090A14] p-5 rounded-2xl border border-[#252A4A] space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="sm:col-span-2">
            <label class="block text-xs font-bold text-[#A5B4FC] mb-1">عنوان المحاضرة *</label>
            <input type="text" id="cms-info-title" required value="${this.esc(lec.title)}" class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2.5 rounded-xl text-xs font-bold outline-none focus:border-[#FF3366]">
          </div>
          <div>
            <label class="block text-xs font-bold text-[#A5B4FC] mb-1">المستوى</label>
            <select id="cms-info-level" class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2.5 rounded-xl text-xs font-bold outline-none">
              ${(window.ORG_COURSE_DATA.levels || []).map(lvl => `
                <option value="${lvl.id}" ${Number(lec.levelId) === Number(lvl.id) ? 'selected' : ''}>${this.esc(lvl.title)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-[#A5B4FC] mb-1">وصف المحاضرة المختصر</label>
          <textarea id="cms-info-desc" rows="2" class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2.5 rounded-xl text-xs leading-relaxed outline-none focus:border-[#FF3366]">${this.esc(lec.description)}</textarea>
        </div>

        <div>
          <label class="block text-xs font-bold text-[#A5B4FC] mb-1">شرح المحاضرة التفصيلي</label>
          <textarea id="cms-info-notes" rows="4" class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2.5 rounded-xl text-xs leading-relaxed outline-none focus:border-[#FF3366]">${this.esc(lec.detailedNotes || '')}</textarea>
        </div>

        <div>
          <label class="block text-xs font-bold text-[#A5B4FC] mb-1">أهداف التعلم (هدف واحد في كل سطر)</label>
          <textarea id="cms-info-objectives" rows="4" class="w-full bg-[#121426] border border-[#252A4A] text-white px-3 py-2.5 rounded-xl text-xs leading-relaxed outline-none focus:border-[#FF3366]">${this.esc((lec.objectives || []).join('\n'))}</textarea>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="btn-primary-glow px-6 py-2.5 rounded-xl text-xs font-black flex items-center gap-2">
            <i class="fa-solid fa-floppy-disk"></i>
            <span>حفظ تعديلات المحاضرة</span>
          </button>
        </div>
      </form>
    `;
  }

  selectCmsLecture(id) {
    if (window.musicAudio) window.musicAudio.playClick();
    this.cmsLectureId = id;
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  setCmsTab(tab) {
    if (window.musicAudio) window.musicAudio.playClick();
    this.cmsTab = tab;
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  saveCmsLectureInfo(e, lectureId) {
    e.preventDefault();
    const title = document.getElementById('cms-info-title')?.value || '';
    const levelId = Number(document.getElementById('cms-info-level')?.value || 1);
    const description = document.getElementById('cms-info-desc')?.value || '';
    const detailedNotes = document.getElementById('cms-info-notes')?.value || '';
    const objRaw = document.getElementById('cms-info-objectives')?.value || '';
    const objectives = objRaw.split('\n').map(s => s.trim()).filter(Boolean);

    const res = window.orgCourseStore.updateLecture(lectureId, {
      title: title.trim(),
      levelId,
      description: description.trim(),
      detailedNotes: detailedNotes.trim(),
      objectives
    });
    if (res.success) {
      if (window.musicAudio) window.musicAudio.playSuccess();
      this.toast(res.message, 'success');
      this.renderCmsView(document.getElementById('org-course-root'));
    }
  }

  createNewLecturePrompt() {
    const title = prompt('أدخل عنوان المحاضرة الجديدة:');
    if (!title || !title.trim()) return;
    const lvlStr = prompt('أدخل رقم المستوى (1 أو 2 أو 3 أو 4):', '4');
    const levelId = Math.min(4, Math.max(1, parseInt(lvlStr, 10) || 4));
    const res = window.orgCourseStore.addLecture({
      title: title.trim(),
      levelId,
      description: 'محاضرة مضافة من لوحة إدارة المحتوى — يمكنك تعديل الوصف وإضافة الفيديو والمذكرة والتدريبات الآن.'
    });
    if (res.success) {
      this.cmsLectureId = res.lecture.id;
      this.currentLectureId = res.lecture.id;
      this.toast(res.message, 'success');
      this.renderCmsView(document.getElementById('org-course-root'));
    }
  }

  async deleteCmsLecture(lectureId) {
    const lec = window.orgCourseStore.getLectureById(lectureId);
    if (!lec) return;
    if (!confirm(`هل أنت متأكد من حذف "${lec.title}" نهائياً؟`)) return;
    const res = await window.orgCourseStore.deleteLecture(lectureId);
    if (res.success) {
      const remaining = window.orgCourseStore.getLectures();
      this.cmsLectureId = remaining[0] ? remaining[0].id : null;
      this.currentLectureId = this.cmsLectureId;
      this.toast(res.message, 'info');
      this.renderCmsView(document.getElementById('org-course-root'));
    }
  }

  saveYoutubeUrl(e, lectureId) {
    e.preventDefault();
    const url = document.getElementById('cms-youtube-input')?.value || '';
    const res = window.orgCourseStore.setLectureYoutube(lectureId, url);
    if (res.success) {
      if (window.musicAudio) window.musicAudio.playSuccess();
      this.toast(res.message, 'success');
      this.renderCmsView(document.getElementById('org-course-root'));
    } else {
      this.toast(res.message, 'error');
    }
  }

  async handleMp4Upload(e, lectureId) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    this.toast('جاري حفظ ملف الفيديو محلياً...', 'info');
    try {
      const res = await window.orgCourseStore.attachLectureMp4(lectureId, file);
      if (res.success) {
        if (window.musicAudio) window.musicAudio.playSuccess();
        this.toast(res.message, 'success');
        this.renderCmsView(document.getElementById('org-course-root'));
      }
    } catch (err) {
      this.toast('حدث خطأ أثناء حفظ الفيديو', 'error');
    }
  }

  async removeLectureVideo(lectureId) {
    await window.orgCourseStore.removeLectureVideo(lectureId);
    this.toast('تمت إزالة فيديو المحاضرة', 'info');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  async handlePdfUpload(e, lectureId) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const res = await window.orgCourseStore.attachLecturePdf(lectureId, file);
      if (res.success) {
        if (window.musicAudio) window.musicAudio.playSuccess();
        this.toast(res.message, 'success');
        this.renderCmsView(document.getElementById('org-course-root'));
      }
    } catch (err) {
      this.toast('حدث خطأ أثناء رفع ملف PDF', 'error');
    }
  }

  async removeLecturePdf(lectureId) {
    await window.orgCourseStore.removeLecturePdf(lectureId);
    this.toast('تم حذف ملف PDF', 'info');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  async handleSheetImagesUpload(e, lectureId) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    for (const file of files) {
      await window.orgCourseStore.addLectureSheetImage(lectureId, file);
    }
    if (window.musicAudio) window.musicAudio.playSuccess();
    this.toast(`تم رفع ${files.length} صورة نوتة بنجاح 🎼`, 'success');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  async removeSheetImage(lectureId, mediaId) {
    await window.orgCourseStore.removeLectureSheetImage(lectureId, mediaId);
    this.toast('تم حذف صورة النوتة', 'info');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  addCmsExercise(e, lectureId) {
    e.preventDefault();
    window.orgCourseStore.addExercise(lectureId, {
      title: document.getElementById('cms-ex-title')?.value,
      hand: document.getElementById('cms-ex-hand')?.value,
      bpm: document.getElementById('cms-ex-bpm')?.value,
      steps: document.getElementById('cms-ex-steps')?.value
    });
    if (window.musicAudio) window.musicAudio.playSuccess();
    this.toast('تمت إضافة التمرين العملي للمحاضرة ✅', 'success');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  deleteCmsExercise(lectureId, idx) {
    window.orgCourseStore.deleteExercise(lectureId, idx);
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  addCmsQuiz(e, lectureId) {
    e.preventDefault();
    window.orgCourseStore.addQuizQuestion(lectureId, {
      question: document.getElementById('cms-q-text')?.value,
      options: [
        document.getElementById('cms-q-opt0')?.value || '',
        document.getElementById('cms-q-opt1')?.value || '',
        document.getElementById('cms-q-opt2')?.value || '',
        document.getElementById('cms-q-opt3')?.value || ''
      ],
      correct: Number(document.getElementById('cms-q-correct')?.value || 0),
      explanation: document.getElementById('cms-q-exp')?.value || ''
    });
    if (window.musicAudio) window.musicAudio.playSuccess();
    this.toast('تمت إضافة السؤال بنجاح ✅', 'success');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  deleteCmsQuiz(lectureId, idx) {
    window.orgCourseStore.deleteQuizQuestion(lectureId, idx);
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  resetCourseDefaults() {
    if (!confirm('هل تريد استعادة المحاضرات العشرين وتصفير حالة التقدم في هذا الكورس؟')) return;
    window.orgCourseStore.resetToDefaults();
    const list = window.orgCourseStore.getLectures();
    this.currentLectureId = list[0] ? list[0].id : null;
    this.cmsLectureId = this.currentLectureId;
    this.toast('تمت استعادة البيانات الافتراضية للكورس 🔄', 'info');
    this.renderCmsView(document.getElementById('org-course-root'));
  }

  // ==================== HELPERS ====================
  toYoutubeEmbed(url) {
    if (!url) return '';
    try {
      const u = new URL(url.trim());
      if (u.hostname.includes('youtu.be')) {
        const id = u.pathname.replace('/', '').trim();
        return id ? `https://www.youtube.com/embed/${id}` : '';
      }
      if (u.hostname.includes('youtube.com')) {
        if (u.pathname.startsWith('/embed/')) return url.trim();
        if (u.pathname.startsWith('/shorts/')) {
          const id = u.pathname.split('/shorts/')[1]?.split('/')[0];
          return id ? `https://www.youtube.com/embed/${id}` : '';
        }
        const v = u.searchParams.get('v');
        return v ? `https://www.youtube.com/embed/${v}` : '';
      }
    } catch (e) {}
    return '';
  }

  toast(msg, type = 'info') {
    if (window.app && typeof window.app.showToast === 'function') {
      window.app.showToast(msg, type);
    }
  }

  esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.orgCourseApp = new OrgCourseController();
  window.orgCourseApp.init();
});
