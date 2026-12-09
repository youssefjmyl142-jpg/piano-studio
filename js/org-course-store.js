// Youssef Gamil Org Course - Reactive State & Persistence Store
// Uses LocalStorage for structured course data, student progress, and quiz results,
// and coordinates with OrgMediaDB (IndexedDB) for uploaded MP4, PDF, and sheet images.

class OrgCourseStore {
  constructor() {
    this.STORAGE_KEY = 'youssef_org_course_v1';
    this.listeners = [];
    this.state = this.loadState();
  }

  getDefaultState() {
    const baseData = window.ORG_COURSE_DATA || { lectures: [] };
    return {
      lectures: JSON.parse(JSON.stringify(baseData.lectures || [])),
      completedLectures: [], // Strictly starts empty: only marked when student clicks "تم إكمال المحاضرة"
      quizAttempts: {},      // { [lectureId]: { selectedAnswers: [], score: 0, total: 5, submitted: false, date: '' } }
      checkedExercises: {},  // { [lectureId]: [0, 1] }
      customNotations: []    // Custom notations created in Sheet Music Studio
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
          lectures: Array.isArray(parsed.lectures) && parsed.lectures.length > 0
            ? parsed.lectures
            : defaults.lectures,
          completedLectures: Array.isArray(parsed.completedLectures) ? parsed.completedLectures : [],
          quizAttempts: parsed.quizAttempts || {},
          checkedExercises: parsed.checkedExercises || {},
          customNotations: Array.isArray(parsed.customNotations) ? parsed.customNotations : []
        };
      }
    } catch (e) {
      console.error('Failed to load org course state:', e);
    }
    return this.getDefaultState();
  }

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
      this.notify();
    } catch (e) {
      console.error('Failed to save org course state:', e);
    }
  }

  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  notify() {
    this.listeners.forEach(fn => {
      try { fn(this.state); } catch (e) {}
    });
  }

  // --- Lectures Getters ---
  getLectures() {
    return this.state.lectures || [];
  }

  getLectureById(id) {
    return this.getLectures().find(l => l.id === id) || null;
  }

  getLecturesByLevel(levelId) {
    return this.getLectures().filter(l => Number(l.levelId) === Number(levelId));
  }

  getAdjacentLectures(id) {
    const list = this.getLectures();
    const idx = list.findIndex(l => l.id === id);
    return {
      prev: idx > 0 ? list[idx - 1] : null,
      next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
      index: idx
    };
  }

  // --- Student Progress ---
  isLectureCompleted(id) {
    return this.state.completedLectures.includes(id);
  }

  markLectureComplete(id) {
    if (!this.getLectureById(id)) return { success: false };
    let isNew = false;
    if (!this.state.completedLectures.includes(id)) {
      this.state.completedLectures.push(id);
      isNew = true;
      this.save();
    }
    return { success: true, isNew, stats: this.getProgressStats() };
  }

  unmarkLectureComplete(id) {
    const before = this.state.completedLectures.length;
    this.state.completedLectures = this.state.completedLectures.filter(x => x !== id);
    if (this.state.completedLectures.length !== before) {
      this.save();
    }
    return { success: true, stats: this.getProgressStats() };
  }

  getProgressStats() {
    const lectures = this.getLectures();
    const totalCount = lectures.length;
    const validIds = new Set(lectures.map(l => l.id));
    const completedCount = this.state.completedLectures.filter(id => validIds.has(id)).length;
    const percent = totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : 0;

    const levels = (window.ORG_COURSE_DATA && window.ORG_COURSE_DATA.levels) || [];
    const levelStats = {};
    levels.forEach(lvl => {
      const lvlLecs = lectures.filter(l => Number(l.levelId) === Number(lvl.id));
      const lvlDone = lvlLecs.filter(l => this.isLectureCompleted(l.id)).length;
      levelStats[lvl.id] = {
        total: lvlLecs.length,
        completed: lvlDone,
        percent: lvlLecs.length > 0 ? Math.round((lvlDone / lvlLecs.length) * 100) : 0
      };
    });

    return { completedCount, totalCount, percent, levelStats };
  }

  getNextRecommendedLecture() {
    const list = this.getLectures();
    const firstIncomplete = list.find(l => !this.isLectureCompleted(l.id));
    return firstIncomplete || list[0] || null;
  }

  // --- Quiz Attempts ---
  getQuizAttempt(lectureId) {
    return this.state.quizAttempts[lectureId] || null;
  }

  submitQuizAttempt(lectureId, selectedAnswers) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !Array.isArray(lec.quiz)) return null;
    let score = 0;
    lec.quiz.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) score++;
    });
    const attempt = {
      selectedAnswers: [...selectedAnswers],
      score,
      total: lec.quiz.length,
      percent: lec.quiz.length > 0 ? Math.round((score / lec.quiz.length) * 100) : 0,
      submitted: true,
      date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })
    };
    this.state.quizAttempts[lectureId] = attempt;
    this.save();
    return attempt;
  }

  resetQuizAttempt(lectureId) {
    if (this.state.quizAttempts[lectureId]) {
      delete this.state.quizAttempts[lectureId];
      this.save();
    }
  }

  // --- Exercises Checklist ---
  isExerciseChecked(lectureId, exIdx) {
    const arr = this.state.checkedExercises[lectureId] || [];
    return arr.includes(exIdx);
  }

  toggleExerciseChecked(lectureId, exIdx) {
    if (!this.state.checkedExercises[lectureId]) {
      this.state.checkedExercises[lectureId] = [];
    }
    const arr = this.state.checkedExercises[lectureId];
    if (arr.includes(exIdx)) {
      this.state.checkedExercises[lectureId] = arr.filter(i => i !== exIdx);
    } else {
      arr.push(exIdx);
    }
    this.save();
  }

  // --- CMS: Lecture CRUD ---
  renumberLectures() {
    this.state.lectures.forEach((lec, idx) => {
      lec.number = idx + 1;
    });
  }

  updateLecture(lectureId, updates) {
    const idx = this.state.lectures.findIndex(l => l.id === lectureId);
    if (idx === -1) return { success: false, message: 'المحاضرة غير موجودة' };
    this.state.lectures[idx] = {
      ...this.state.lectures[idx],
      ...updates
    };
    this.save();
    return { success: true, message: 'تم حفظ بيانات المحاضرة بنجاح ✅', lecture: this.state.lectures[idx] };
  }

  addLecture(data) {
    const list = this.state.lectures;
    const newId = `org-lec-${Date.now()}`;
    const newNumber = list.length + 1;
    const newLecture = {
      id: newId,
      number: newNumber,
      levelId: Number(data.levelId) || 1,
      title: (data.title || `محاضرة جديدة ${newNumber}`).trim(),
      description: (data.description || '').trim(),
      detailedNotes: (data.detailedNotes || '').trim(),
      objectives: Array.isArray(data.objectives) && data.objectives.length > 0
        ? data.objectives
        : ['فهم أهداف المحاضرة وتطبيقها عملياً على الأورج.'],
      video: { type: 'none', youtubeUrl: '', mediaId: '', fileName: '' },
      pdf: { mediaId: '', fileName: '', size: 0 },
      sheetImages: [],
      notation: data.notation || {
        clef: 'treble',
        timeSignature: '4/4',
        title: `نوتة تدريبية - ${data.title || 'محاضرة جديدة'}`,
        subtitle: 'يمكنك تعديل النوتة من قسم النوتات الموسيقية أو رفع صورة نوتة.',
        notes: [
          { pitch: 'C4', dur: 'q', finger: '1', label: 'دو' },
          { pitch: 'D4', dur: 'q', finger: '2', label: 'ري' },
          { pitch: 'E4', dur: 'q', finger: '3', label: 'مي' },
          { pitch: 'C4', dur: 'q', finger: '1', label: 'دو' }
        ]
      },
      noteFingerGuide: Array.isArray(data.noteFingerGuide) ? data.noteFingerGuide : [],
      exercises: Array.isArray(data.exercises) ? data.exercises : [],
      quiz: Array.isArray(data.quiz) ? data.quiz : []
    };

    // Insert cleanly after the last lecture of the chosen level
    let insertIdx = list.length;
    for (let i = list.length - 1; i >= 0; i--) {
      if (Number(list[i].levelId) <= Number(newLecture.levelId)) {
        insertIdx = i + 1;
        break;
      }
      if (i === 0) insertIdx = 0;
    }
    list.splice(insertIdx, 0, newLecture);
    this.renumberLectures();
    this.save();
    return { success: true, message: 'تمت إضافة المحاضرة الجديدة بنجاح 🎹', lecture: newLecture };
  }

  async deleteLecture(lectureId) {
    const lec = this.getLectureById(lectureId);
    if (!lec) return { success: false, message: 'المحاضرة غير موجودة' };

    // Clean up attached media from IndexedDB
    if (window.orgMediaDB) {
      if (lec.video && lec.video.mediaId) {
        await window.orgMediaDB.deleteFile(lec.video.mediaId).catch(() => {});
      }
      if (lec.pdf && lec.pdf.mediaId) {
        await window.orgMediaDB.deleteFile(lec.pdf.mediaId).catch(() => {});
      }
      if (Array.isArray(lec.sheetImages)) {
        for (const img of lec.sheetImages) {
          if (img.mediaId) await window.orgMediaDB.deleteFile(img.mediaId).catch(() => {});
        }
      }
    }

    this.state.lectures = this.state.lectures.filter(l => l.id !== lectureId);
    this.state.completedLectures = this.state.completedLectures.filter(id => id !== lectureId);
    delete this.state.quizAttempts[lectureId];
    delete this.state.checkedExercises[lectureId];
    this.renumberLectures();
    this.save();
    return { success: true, message: 'تم حذف المحاضرة بنجاح 🗑️' };
  }

  // --- CMS: Media Attachments (MP4 / YouTube / PDF / Sheet Images) ---
  setLectureYoutube(lectureId, url) {
    const lec = this.getLectureById(lectureId);
    if (!lec) return { success: false, message: 'المحاضرة غير موجودة' };
    const cleanUrl = (url || '').trim();
    if (!cleanUrl) return { success: false, message: 'يرجى إدخال رابط يوتيوب صحيح' };
    lec.video = {
      type: 'youtube',
      youtubeUrl: cleanUrl,
      mediaId: lec.video && lec.video.mediaId ? lec.video.mediaId : '',
      fileName: ''
    };
    this.save();
    return { success: true, message: 'تم ربط فيديو YouTube بالمحاضرة بنجاح ▶️' };
  }

  async attachLectureMp4(lectureId, file) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !file || !window.orgMediaDB) return { success: false, message: 'تعذر رفع الفيديو' };

    if (lec.video && lec.video.mediaId) {
      await window.orgMediaDB.deleteFile(lec.video.mediaId).catch(() => {});
    }

    const saved = await window.orgMediaDB.saveFile(file);
    lec.video = {
      type: 'mp4',
      youtubeUrl: '',
      mediaId: saved.id,
      fileName: saved.name,
      size: saved.size
    };
    this.save();
    return { success: true, message: `تم رفع فيديو MP4 (${saved.name}) وحفظه محلياً 🎬` };
  }

  async removeLectureVideo(lectureId) {
    const lec = this.getLectureById(lectureId);
    if (!lec) return;
    if (lec.video && lec.video.mediaId && window.orgMediaDB) {
      await window.orgMediaDB.deleteFile(lec.video.mediaId).catch(() => {});
    }
    lec.video = { type: 'none', youtubeUrl: '', mediaId: '', fileName: '' };
    this.save();
    return { success: true, message: 'تمت إزالة فيديو المحاضرة' };
  }

  async attachLecturePdf(lectureId, file) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !file || !window.orgMediaDB) return { success: false, message: 'تعذر رفع ملف PDF' };

    if (lec.pdf && lec.pdf.mediaId) {
      await window.orgMediaDB.deleteFile(lec.pdf.mediaId).catch(() => {});
    }

    const saved = await window.orgMediaDB.saveFile(file);
    lec.pdf = {
      mediaId: saved.id,
      fileName: saved.name,
      size: saved.size
    };
    this.save();
    return { success: true, message: `تم رفع مذكرة PDF (${saved.name}) بنجاح 📄` };
  }

  async removeLecturePdf(lectureId) {
    const lec = this.getLectureById(lectureId);
    if (!lec) return;
    if (lec.pdf && lec.pdf.mediaId && window.orgMediaDB) {
      await window.orgMediaDB.deleteFile(lec.pdf.mediaId).catch(() => {});
    }
    lec.pdf = { mediaId: '', fileName: '', size: 0 };
    this.save();
    return { success: true, message: 'تمت إزالة ملف PDF' };
  }

  async addLectureSheetImage(lectureId, file) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !file || !window.orgMediaDB) return { success: false, message: 'تعذر رفع صورة النوتة' };
    const saved = await window.orgMediaDB.saveFile(file);
    if (!Array.isArray(lec.sheetImages)) lec.sheetImages = [];
    lec.sheetImages.push({
      mediaId: saved.id,
      fileName: saved.name,
      size: saved.size
    });
    this.save();
    return { success: true, message: `تم رفع صورة النوتة (${saved.name}) بنجاح 🎼` };
  }

  async removeLectureSheetImage(lectureId, mediaId) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !Array.isArray(lec.sheetImages)) return;
    if (window.orgMediaDB) {
      await window.orgMediaDB.deleteFile(mediaId).catch(() => {});
    }
    lec.sheetImages = lec.sheetImages.filter(img => img.mediaId !== mediaId);
    this.save();
    return { success: true, message: 'تم حذف صورة النوتة' };
  }

  // --- CMS: Exercises & Quiz CRUD ---
  addExercise(lectureId, ex) {
    const lec = this.getLectureById(lectureId);
    if (!lec) return;
    if (!Array.isArray(lec.exercises)) lec.exercises = [];
    lec.exercises.push({
      title: (ex.title || 'تمرين عملي').trim(),
      hand: (ex.hand || 'اليمنى واليسرى').trim(),
      bpm: Number(ex.bpm) || 75,
      steps: (ex.steps || '').trim()
    });
    this.save();
  }

  deleteExercise(lectureId, idx) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !Array.isArray(lec.exercises)) return;
    lec.exercises.splice(idx, 1);
    this.save();
  }

  addQuizQuestion(lectureId, q) {
    const lec = this.getLectureById(lectureId);
    if (!lec) return;
    if (!Array.isArray(lec.quiz)) lec.quiz = [];
    lec.quiz.push({
      question: (q.question || '').trim(),
      options: q.options || ['', '', '', ''],
      correct: Number(q.correct) || 0,
      explanation: (q.explanation || '').trim()
    });
    this.save();
  }

  updateQuizQuestion(lectureId, idx, q) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !Array.isArray(lec.quiz) || !lec.quiz[idx]) return;
    lec.quiz[idx] = {
      question: (q.question || '').trim(),
      options: q.options || ['', '', '', ''],
      correct: Number(q.correct) || 0,
      explanation: (q.explanation || '').trim()
    };
    this.save();
  }

  deleteQuizQuestion(lectureId, idx) {
    const lec = this.getLectureById(lectureId);
    if (!lec || !Array.isArray(lec.quiz)) return;
    lec.quiz.splice(idx, 1);
    this.save();
  }

  // --- Custom Notations in Studio ---
  getCustomNotations() {
    return this.state.customNotations || [];
  }

  saveCustomNotation(item) {
    if (!Array.isArray(this.state.customNotations)) this.state.customNotations = [];
    this.state.customNotations.unshift({
      id: `custom_${Date.now()}`,
      ...item
    });
    this.save();
  }

  deleteCustomNotation(id) {
    this.state.customNotations = (this.state.customNotations || []).filter(n => n.id !== id);
    this.save();
  }

  resetToDefaults() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.state = this.getDefaultState();
    this.save();
  }
}

window.orgCourseStore = new OrgCourseStore();
