// Youssef Music Academy - Reactive State Store & LocalStorage Persistence

class AcademyStore {
  constructor() {
    this.STORAGE_KEY = 'youssef_music_academy_v1';
    this.listeners = [];
    this.state = this.loadState();
    this.applyLessonOverrides();
    this.checkDailyStreak();
  }

  getDefaultState() {
    return {
      student: {
        name: "يوسف جميل",
        avatar: "avatar.jpg",
        avatarFallback: "avatar.jpg",
        title: "عازف الأورج والبيانو المتألق",
        practiceMinutes: 145,
        streakDays: 6,
        lastVisitDate: new Date().toISOString().slice(0, 10),
        xpPoints: 350
      },
      completedLessons: ["lesson-1", "lesson-2"], // 2 lessons completed as friendly starter
      unlockedAll: false, // Turned to true with activation code YOUSSEF2026
      quizScores: {
        "lesson-1": 100,
        "lesson-2": 100
      },
      lessonNotes: {
        "lesson-1": {
          text: "ملاحظة هامة: تذكر دائماً وضع اليد المقوس مثل مسكة التفاحة، والإبهام هو رقم 1 دائماً.",
          updatedAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        }
      },
      lessonOverrides: {},
      activationCodes: JSON.parse(JSON.stringify(window.ACADEMY_DATA ? window.ACADEMY_DATA.activationCodes : {})),
      certificate: {
        serialNumber: "YA-2026-" + Math.floor(1000 + Math.random() * 9000),
        issuedDate: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
      }
    };
  }

  loadState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const defaults = this.getDefaultState();
        return {
          ...defaults,
          ...parsed,
          student: { ...defaults.student, ...(parsed.student || {}) },
          activationCodes: { ...defaults.activationCodes, ...(parsed.activationCodes || {}) },
          lessonNotes: { ...defaults.lessonNotes, ...(parsed.lessonNotes || {}) },
          lessonOverrides: { ...defaults.lessonOverrides, ...(parsed.lessonOverrides || {}) },
          certificate: { ...defaults.certificate, ...(parsed.certificate || {}) }
        };
      }
    } catch (e) {
      console.error('Failed to load academy state:', e);
    }
    return this.getDefaultState();
  }

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
      this.notify();
    } catch (e) {
      console.error('Failed to save academy state:', e);
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state));
  }

  // --- Daily Streak Tracking Logic ---
  checkDailyStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const lastVisit = this.state.student.lastVisitDate;

    if (!lastVisit) {
      this.state.student.lastVisitDate = today;
      this.save();
      return;
    }

    if (lastVisit === today) {
      return; // Already recorded today
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (lastVisit === yesterdayStr) {
      // Consecutive visit!
      this.state.student.streakDays = (this.state.student.streakDays || 0) + 1;
      this.state.student.lastVisitDate = today;
      this.state.student.xpPoints = (this.state.student.xpPoints || 0) + 30; // Bonus XP
      this.save();
    } else if (lastVisit < yesterdayStr) {
      // Missed one or more days -> start fresh
      this.state.student.streakDays = 1;
      this.state.student.lastVisitDate = today;
      this.save();
    }
  }

  // --- Curriculum Overrides (Instructor Admin) ---
  applyLessonOverrides() {
    if (!window.ACADEMY_DATA || !window.ACADEMY_DATA.lessons) return;
    const overrides = this.state.lessonOverrides || {};
    window.ACADEMY_DATA.lessons.forEach(lesson => {
      if (overrides[lesson.id]) {
        Object.assign(lesson, overrides[lesson.id]);
      }
    });
  }

  updateLessonData(lessonId, updatedFields) {
    if (!this.state.lessonOverrides) this.state.lessonOverrides = {};
    this.state.lessonOverrides[lessonId] = {
      ...(this.state.lessonOverrides[lessonId] || {}),
      ...updatedFields
    };

    // Update in-memory ACADEMY_DATA immediately
    if (window.ACADEMY_DATA && window.ACADEMY_DATA.lessons) {
      const lesson = window.ACADEMY_DATA.lessons.find(l => l.id === lessonId);
      if (lesson) Object.assign(lesson, updatedFields);
    }

    this.save();
    return { success: true, message: 'تم حفظ تعديلات محتوى الدرس بنجاح' };
  }

  // --- Getters ---
  getState() {
    return this.state;
  }

  getStudent() {
    return this.state.student;
  }

  isLessonUnlocked(lesson) {
    if (this.state.unlockedAll) return true;
    if (lesson.isFree) return true;
    return false;
  }

  isLessonCompleted(lessonId) {
    return this.state.completedLessons.includes(lessonId);
  }

  getCompletedCount() {
    return this.state.completedLessons.length;
  }

  getTotalLessonsCount() {
    return window.ACADEMY_DATA ? window.ACADEMY_DATA.lessons.length : 20; // Exactly 20
  }

  getProgressPercent() {
    const total = this.getTotalLessonsCount();
    const completed = this.getCompletedCount();
    return Math.min(100, Math.round((completed / total) * 100));
  }

  isCertificateUnlocked() {
    return this.getCompletedCount() >= this.getTotalLessonsCount() || this.state.completedLessons.length === 20;
  }

  // --- Study Notes System ---
  getLessonNote(lessonId) {
    if (!this.state.lessonNotes) return { text: '', updatedAt: '' };
    const note = this.state.lessonNotes[lessonId];
    if (typeof note === 'object' && note !== null) return note;
    if (typeof note === 'string') return { text: note, updatedAt: '' };
    return { text: '', updatedAt: '' };
  }

  getAllLessonNotes() {
    return this.state.lessonNotes || {};
  }

  saveLessonNote(lessonId, text) {
    if (!this.state.lessonNotes) this.state.lessonNotes = {};
    const clean = (text || '').trim();
    if (!clean) {
      delete this.state.lessonNotes[lessonId];
    } else {
      this.state.lessonNotes[lessonId] = {
        text: clean,
        updatedAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      };
    }
    this.save();
    return { success: true, message: 'تم حفظ ملاحظتك الدراسية في المتصفح 📝' };
  }

  deleteLessonNote(lessonId) {
    if (this.state.lessonNotes && this.state.lessonNotes[lessonId]) {
      delete this.state.lessonNotes[lessonId];
      this.save();
    }
  }

  // --- Mutators ---
  completeLesson(lessonId) {
    let isNew = false;
    if (!this.state.completedLessons.includes(lessonId)) {
      this.state.completedLessons.push(lessonId);
      this.state.student.practiceMinutes += 25;
      this.state.student.xpPoints += 50;
      isNew = true;
      this.save();
    }
    return { isNew, progress: this.getProgressPercent(), total: this.getCompletedCount() };
  }

  updateStudentName(newName) {
    const clean = (newName || "").trim();
    if (clean) {
      this.state.student.name = clean;
      this.save();
    }
  }

  // --- Activation Codes System (Student & Admin) ---
  unlockAllWithCode(codeRaw) {
    const code = (codeRaw || "").trim().toUpperCase();
    if (!code) {
      return { success: false, message: "يرجى إدخال رمز الكود أولاً" };
    }

    const codeObj = this.state.activationCodes[code];
    if (!codeObj || codeObj.status !== "active") {
      return { success: false, message: "عذراً، هذا الكود غير صالح أو معطل" };
    }

    codeObj.used = (codeObj.used || 0) + 1;
    this.state.unlockedAll = true;
    this.state.student.xpPoints += 100;
    this.save();

    return {
      success: true,
      message: `تهانينا! تم تفعيل كورس الـ 20 درساً بالكامل بكود [${code}] بنجاح 🎹🎉`
    };
  }

  addActivationCode(codeRaw, options = {}) {
    const code = (codeRaw || "").trim().toUpperCase();
    if (!code) {
      return { success: false, message: "يرجى تحديد رمز الكود" };
    }
    if (this.state.activationCodes[code]) {
      return { success: false, message: "هذا الكود مسجل بالفعل في النظام" };
    }

    this.state.activationCodes[code] = {
      name: options.name || `كود خاص (${code})`,
      discount: options.discount || "100% كامل",
      status: "active",
      maxUses: options.maxUses || 100,
      used: 0,
      createdAt: new Date().toLocaleDateString('ar-EG')
    };

    this.save();
    return { success: true, message: `تم إنشاء الكود [${code}] بنجاح 🔑` };
  }

  toggleActivationCode(code) {
    if (this.state.activationCodes[code]) {
      const cur = this.state.activationCodes[code].status;
      this.state.activationCodes[code].status = cur === "active" ? "inactive" : "active";
      this.save();
      return { success: true, status: this.state.activationCodes[code].status };
    }
    return { success: false, message: "الكود غير موجود" };
  }

  deleteActivationCode(code) {
    if (this.state.activationCodes[code]) {
      delete this.state.activationCodes[code];
      this.save();
      return { success: true, message: `تم حذف الكود [${code}]` };
    }
    return { success: false, message: "الكود غير موجود" };
  }

  markAllLessonsCompletedForDemo() {
    if (!window.ACADEMY_DATA || !window.ACADEMY_DATA.lessons) return;
    const allIds = window.ACADEMY_DATA.lessons.map(l => l.id);
    this.state.completedLessons = allIds;
    this.state.unlockedAll = true;
    this.save();
  }

  resetToDefaults() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.state = this.getDefaultState();
    this.save();
  }
}

window.academyStore = new AcademyStore();
