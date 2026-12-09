// Youssef Music Academy - 20 Structured Lessons Curriculum & Master Data

const ACADEMY_DATA = {
  creator: {
    name: "يوسف جميل",
    badgeText: "تصميم يوسف جميل",
    avatar: "C:/Users/Z/.gemini/antigravity/brain/44b673b1-0afe-4951-a377-ac9ec0892cb3/.user_uploaded/media_1794995853554_80db019f.jpg",
    avatarFallback: "avatar.jpg",
    title: "مؤسس أكاديمية يوسف ومصمم المنصة الموسيقية",
    bio: "عازف ومطور واجهات تفاعلية، صاحب منهج 'الأورج من الصفر إلى الاحتراف' المكون من 20 درساً عملياً متدرجاً لمساعدة الطلاب على إتقان العزف وقراءة النوتة والكوردات بكل سهولة.",
    stats: {
      lessonsCount: 20,
      totalHours: "16+ ساعة",
      chordsTaught: "48+ كورد",
      studentsCount: "12,400+"
    }
  },

  activationCodes: {
    "YOUSSEF2026": {
      code: "YOUSSEF2026",
      description: "كود تفعيل VIP شامل لجميع الـ 20 درساً وفتح شهادة التخرج المعتمدة",
      discount: "100%",
      status: "active"
    },
    "PIANO2026": {
      code: "PIANO2026",
      description: "كود ترويجي مجاني للطلاب الجدد",
      discount: "100%",
      status: "active"
    },
    "MUSICVIP": {
      code: "MUSICVIP",
      description: "كود المنحة التدريبية الخاصة",
      discount: "100%",
      status: "active"
    }
  },

  // Exactly 20 Lessons from Zero to Hero
  lessons: [
    {
      id: "lesson-1",
      number: 1,
      title: "مدخل إلى عالم الأورج والبيانو وأوضاع الجلوس وترقيم الأصابع",
      category: "تأسيس",
      level: "المستوى 1: التأسيس وقراءة المفاتيح",
      duration: "18:40",
      isFree: true,
      description: "التعرف على لوحة المفاتيح، الجلسة الصحية الصحيحة، وقواعد ترقيم أصابع اليدين (1: الإبهام إلى 5: الخنصر) مع تمرين القوس الطبيعي.",
      pianoDiagram: {
        title: "ترقيم أصابع اليدين ونغمة دو الوسطى (Middle C)",
        highlightKeys: ["C4"],
        fingerings: { "C4": "1 (الإبهام الأيمن)" },
        tips: "المس المفتاح برفق وكأن يدك تحتضن كرة صغيرة أو تفاحة، مع إبقاء المعصم مسترخياً ومرناً."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 ترقيم الأصابع الدولي:</h4>
          <ul class="list-disc list-inside space-y-1 text-slate-300 text-sm">
            <li><span class="text-white font-bold">1: الإبهام (Thumb)</span> - نقطة الارتكاز واللف تحت اليد.</li>
            <li><span class="text-white font-bold">2: السبابة (Index)</span> - العزف والتنقل السريع.</li>
            <li><span class="text-white font-bold">3: الوسطى (Middle)</span> - أطول الأصابع وتثبيت التوازن.</li>
            <li><span class="text-white font-bold">4: البنصر (Ring)</span> - يحتاج تدريباً لتقوية استقلاليته.</li>
            <li><span class="text-white font-bold">5: الخنصر (Pinky)</span> - عازف النغمات الحادة ونغمات البيز.</li>
          </ul>
        </div>
      `,
      quiz: [
        {
          question: "ما هو رقم إصبع الإبهام في الترقيم الموسيقي المعتمد للبيانو؟",
          options: ["رقم 1", "رقم 3", "رقم 5", "رقم 2"],
          correct: 0,
          explanation: "إصبع الإبهام في اليدين اليمنى واليسرى يأخذ دائماً الرقم (1)."
        },
        {
          question: "أين تقع نغمة دو الوسطى (Middle C) على الأورج؟",
          options: [
            "على يسار المفتاحين الأسودين في منتصف لوحة المفاتيح",
            "على يمين المفاتيح الثلاثة السوداء",
            "بين المفتاحين الأسودين تماماً",
            "في أقصى يمين الأورج"
          ],
          correct: 0,
          explanation: "نغمة دو (C) تقع دائماً على يسار أي زوج من المفاتيح السوداء (المفتاحين الأسودين)."
        }
      ]
    },

    {
      id: "lesson-2",
      number: 2,
      title: "المفاتيح البيضاء والسباعية الموسيقية (دو - ري - مي - فا - صول - لا - سي)",
      category: "تأسيس",
      level: "المستوى 1: التأسيس وقراءة المفاتيح",
      duration: "22:15",
      isFree: true,
      description: "حفظ أماكن النغمات البيضاء السبعة عبر الخريطة البصرية للـ 2 مفاتيح سوداء و 3 مفاتيح سوداء في الأوكتاف.",
      pianoDiagram: {
        title: "الأوكتاف الطبيعي للنغمات البيضاء السبعة (C D E F G A B)",
        highlightKeys: ["C4", "D4", "E4", "F4", "G4", "A4", "B4"],
        fingerings: { "C4": "1", "D4": "2", "E4": "3", "F4": "4", "G4": "5", "A4": "1", "B4": "2" },
        tips: "قبل المفتاحين الأسودين نجد دو (C)، وقبل المفاتيح الثلاثة السوداء نجد فا (F)."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 النغمات بالأسماء اللاتينية والإنجليزية:</h4>
          <p class="text-slate-300 text-sm">Do = C | Re = D | Mi = E | Fa = F | Sol = G | La = A | Si = B</p>
        </div>
      `,
      quiz: [
        {
          question: "أي نغمة تقع مباشرة قبل مجموعة المفاتيح الثلاثة السوداء؟",
          options: ["فا (F)", "دو (C)", "لا (A)", "ري (D)"],
          correct: 0,
          explanation: "نغمة فا (Fa / F) تقع دائماً على يسار المفتاح الأول من المفاتيح الثلاثة السوداء."
        }
      ]
    },

    {
      id: "lesson-3",
      number: 3,
      title: "المفاتيح السوداء وعلامات التحويل: الديز (#) والبيمول (b) ونصف البعد",
      category: "تأسيس",
      level: "المستوى 1: التأسيس وقراءة المفاتيح",
      duration: "24:30",
      isFree: true,
      description: "فهم نصف البعد والبعد الكامل، وكيف يرفع الديز النغمة نصف درجة، ويخفض البيمول النغمة نصف درجة.",
      pianoDiagram: {
        title: "المفاتيح السوداء الخمسة في الأوكتاف (#C/Db, #D/Eb, #F/Gb, #G/Ab, #A/Bb)",
        highlightKeys: ["C#4", "D#4", "F#4", "G#4", "A#4"],
        fingerings: { "C#4": "2", "D#4": "3", "F#4": "2", "G#4": "3", "A#4": "4" },
        tips: "المفتاح الأسود نفسه له اسمان (Enharmonic): مثلاً دو ديز هو نفسه ري بيمول."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 علامات التحويل الموسيقية:</h4>
          <p class="text-slate-300 text-sm">الديز (#): يرفع نصف بعد (إلى اليمين). البيمول (b): يخفض نصف بعد (إلى اليسار). البكار (♮): يعيد النغمة لأصلها.</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هو الاسم الآخر لنغمة (دو ديز - C#)؟",
          options: ["ري بيمول (Db)", "مي بيمول (Eb)", "سي ديز (B#)", "فا ديز (F#)"],
          correct: 0,
          explanation: "نفس المفتاح الأسود الواقع بين دو وري يسمى دو ديز (صعوداً) أو ري بيمول (هبوطاً)."
        }
      ]
    },

    {
      id: "lesson-4",
      number: 4,
      title: "قراءة النوتة الموسيقية والمدرج الموسيقي (مفتاح صول ومفتاح فا)",
      category: "تأسيس",
      level: "المستوى 1: التأسيس وقراءة المفاتيح",
      duration: "26:10",
      isFree: false,
      description: "المدرج ذو الخمسة خطوط والأربعة فراغات، مفتاح صول لليمنى ومفتاح فا لليسرى، وحفظ ترتيب الخطوط والفراغات بسهولة.",
      pianoDiagram: {
        title: "مواقع النغمات على المدرج ومفتاح صول لليد اليمنى",
        highlightKeys: ["E4", "G4", "B4", "D5", "F5"],
        fingerings: { "E4": "1", "G4": "2", "B4": "3", "D5": "4", "F5": "5" },
        tips: "خطوط مفتاح صول من الأسفل للأعلى: مي - صول - سي - ري - فا (E G B D F)."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎼 خطوط وفراغات مفتاح صول:</h4>
          <p class="text-slate-300 text-sm">الخطوط: E - G - B - D - F | الفراغات: F - A - C - E (كلمة FACE)</p>
        </div>
      `,
      quiz: [
        {
          question: "النغمة الواقعة على الخط الثاني في مفتاح صول هي:",
          options: ["صول (G)", "مي (E)", "سي (B)", "ري (D)"],
          correct: 0,
          explanation: "الخط الثاني يلتف حوله مفتاح صول ولهذا سمي بمفتاح صول."
        }
      ]
    },

    {
      id: "lesson-5",
      number: 5,
      title: "النبض الموسيقي، المترونوم، والقيم الزمنية (الروند، البلانش، النوار، الكروش)",
      category: "تأسيس",
      level: "المستوى 1: التأسيس وقراءة المفاتيح",
      duration: "25:00",
      isFree: false,
      description: "التحكم في سرعة العزف (BPM)، قراءة الأزمنة الإيقاعية والتصفيق مع المترونوم بدقة لضبط التكنيك.",
      pianoDiagram: {
        title: "تمرين النبض الزمني 4/4 على نغمة دو الوسطى",
        highlightKeys: ["C4"],
        fingerings: { "C4": "1" },
        tips: "اضغط النوار لعدّة واحدة (1)، البلانش لعدتين (1-2)، والروند لأربع عدات كاملة (1-2-3-4)."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">⏱️ الأزمنة الإيقاعية:</h4>
          <p class="text-slate-300 text-sm">الروند (Whole Note) = 4 عدات | البلانش (Half Note) = عدتان | النوار (Quarter Note) = عدة واحدة | الكروش (Eighth) = نصف عدة.</p>
        </div>
      `,
      quiz: [
        {
          question: "كم عدة زمنية يستغرق رمز النوار (Quarter Note) في ميزان 4/4؟",
          options: ["عدة واحدة (1 beat)", "عدتان", "أربع عدات", "نصف عدة"],
          correct: 0,
          explanation: "النوار يساوي نبضة واحدة كاملة في الميزان الرباعي."
        }
      ]
    },

    {
      id: "lesson-6",
      number: 6,
      title: "سلم دو الكبير (C Major Scale) وحركة لف الإبهام السحرية (Thumb-Under)",
      category: "سلالم",
      level: "المستوى 2: السلالم وتكنيك اليدين",
      duration: "28:15",
      isFree: false,
      description: "أهم سلم في الموسيقى الغربية، وقاعدة تمرير الإبهام من تحت الإصبع الثالث للانتقال بسلاسة عبر 8 نغمات كاملة.",
      pianoDiagram: {
        title: "أصابع سلم دو الكبير: 1 - 2 - 3 ثم لف الإبهام 1 - 2 - 3 - 4 - 5",
        highlightKeys: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"],
        fingerings: { "C4": "1", "D4": "2", "E4": "3", "F4": "1 (لف الإبهام)", "G4": "2", "A4": "3", "B4": "4", "C5": "5" },
        tips: "عند الوصول لنغمة مي بالإصبع 3، مرر الإبهام بسلاسة من تحته ليصل إلى نغمة فا دون رفع المعصم لأعلى."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 أبعاد السلم الكبير (Major Scale Formula):</h4>
          <p class="text-slate-300 text-sm">بعد - بعد - نصف بعد - بعد - بعد - بعد - نصف بعد (W - W - H - W - W - W - H).</p>
        </div>
      `,
      quiz: [
        {
          question: "أي إصبع يعزف نغمة فا (F) عند صعود سلم دو الكبير باليد اليمنى؟",
          options: ["الإبهام (1) بعد لفه تحت الإصبع الثالث", "السبابة (2)", "الخنصر (5)", "البنصر (4)"],
          correct: 0,
          explanation: "تكتيك البيانو الأساسي هو لف الإبهام (1) تحت الإصبع الثالث ليعزف فا ويكمل السلم."
        }
      ]
    },

    {
      id: "lesson-7",
      number: 7,
      title: "سلم صول الكبير (G Major) وعائلة سلالم الديز في دائرة الأخماس",
      category: "سلالم",
      level: "المستوى 2: السلالم وتكنيك اليدين",
      duration: "27:00",
      isFree: false,
      description: "إضافة علامة فا ديز (F#) لضبط أبعاد السلم الكبير، وتطبيق نفس حركة ترقيم الأصابع في مفتاح صول.",
      pianoDiagram: {
        title: "سلم صول الكبير (G A B C D E F# G)",
        highlightKeys: ["G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5"],
        fingerings: { "G4": "1", "A4": "2", "B4": "3", "C5": "1", "D5": "2", "E5": "3", "F#5": "4", "G5": "5" },
        tips: "لاحظ أن نغمة فا تحولت إلى مفتاح أسود فا ديز (F#) للمحافظة على مسافة نصف البعد قبل النغمة الأخيرة."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 دليل المقام لسلم صول الكبير:</h4>
          <p class="text-slate-300 text-sm">يحتوي على علامة تحويل واحدة فقط في دليله وهي (فا ديز - F#).</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هي علامة التحويل الموجودة في سلم صول الكبير (G Major)؟",
          options: ["فا ديز (F#)", "سي بيمول (Bb)", "دو ديز (C#)", "لا بيمول (Ab)"],
          correct: 0,
          explanation: "سلم صول الكبير يملك علامة ديز واحدة وهي فا ديز."
        }
      ]
    },

    {
      id: "lesson-8",
      number: 8,
      title: "سلم فا الكبير (F Major) وسلالم البيمول وتغيير حركة الأصابع",
      category: "سلالم",
      level: "المستوى 2: السلالم وتكنيك اليدين",
      duration: "26:40",
      isFree: false,
      description: "دراسة سلم فا الكبير المحتوي على سي بيمول (Bb)، والتعرف على الترقيم الخاص به لتجنب وضع الإبهام على مفتاح أسود.",
      pianoDiagram: {
        title: "سلم فا الكبير (F G A Bb C D E F)",
        highlightKeys: ["F4", "G4", "A4", "A#4", "C5", "D5", "E5", "F5"],
        fingerings: { "F4": "1", "G4": "2", "A4": "3", "A#4": "4 (على سي بيمول)", "C5": "1", "D5": "2", "E5": "3", "F5": "4" },
        tips: "في سلم فا لا نستخدم الخنصر (5) في الصعود، بل نمرر الإبهام بعد الإصبع 4 لنصل إلى دو."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 قاعدة ذهبية:</h4>
          <p class="text-slate-300 text-sm">تجنب قدر الإمكان وضع الإبهام (1) على المفاتيح السوداء في عزف السلالم القياسية.</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هي علامة التحويل في سلم فا الكبير (F Major)؟",
          options: ["سي بيمول (Bb)", "مي بيمول (Eb)", "صول ديز (G#)", "ري بيمول (Db)"],
          correct: 0,
          explanation: "سلم فا الكبير يحتوي على علامة بيمول واحدة وهي سي بيمول (Bb)."
        }
      ]
    },

    {
      id: "lesson-9",
      number: 9,
      title: "السلالم الصغيرة الطبيعية (A Minor والمقامات المرادفة الحزينة)",
      category: "سلالم",
      level: "المستوى 2: السلالم وتكنيك اليدين",
      duration: "29:00",
      isFree: false,
      description: "الفرق الوجداني بين السلم الكبير المبهج والسلم الصغير الشجي، وعزف سلم لا الصغير على المفاتيح البيضاء بالكامل.",
      pianoDiagram: {
        title: "سلم لا الصغير الطبيعي (A B C D E F G A)",
        highlightKeys: ["A3", "B3", "C4", "D4", "E4", "F4", "G4", "A4"],
        fingerings: { "A3": "1", "B3": "2", "C4": "3", "D4": "1", "E4": "2", "F4": "3", "G4": "4", "A4": "5" },
        tips: "سلم لا الصغير هو القريب النسبي (Relative Minor) لسلم دو الكبير، وكلاهما يُعزف على المفاتيح البيضاء فقط!"
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 أبعاد السلم الصغير الطبيعي (Natural Minor):</h4>
          <p class="text-slate-300 text-sm">بعد - نصف - بعد - بعد - نصف - بعد - بعد (Tone - Semi - Tone - Tone - Semi - Tone - Tone).</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هو السلم الصغير المقابل (النسبي) لسلم دو الكبير؟",
          options: ["لا الصغير (A Minor)", "ري الصغير (D Minor)", "مي الصغير (E Minor)", "صول الصغير (G Minor)"],
          correct: 0,
          explanation: "سلم لا الصغير الطبيعي يتشارك نفس نغمات سلم دو الكبير دون أي علامات تحويل."
        }
      ]
    },

    {
      id: "lesson-10",
      number: 10,
      title: "استقلال اليدين (Hand Independence) والتكنيك الحركي المشترك",
      category: "سلالم",
      level: "المستوى 2: السلالم وتكنيك اليدين",
      duration: "31:20",
      isFree: false,
      description: "تمارين فصل نصفي الدماغ الموسيقي: عزف اليد اليمنى لحناً سريعاً بينما اليد اليسرى تعزف نبضاً ثابتاً منتظماً.",
      pianoDiagram: {
        title: "تمرين الحركة العكسية (Contrary Motion) في سلم دو الكبير",
        highlightKeys: ["C3", "E3", "G3", "C4", "E4", "G4"],
        fingerings: { "C3": "5 (يسرى)", "G3": "1 (يسرى)", "C4": "1 (يمنى)", "G4": "5 (يمنى)" },
        tips: "ابدأ بسرعة بطيئة جداً (60 BPM) ولا تنتقل للسرعة الأعلى إلا عند تكرار التمرين 5 مرات متتالية دون خطأ."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🧠 نصيحة ذهبية لاستقلال اليدين:</h4>
          <p class="text-slate-300 text-sm">احفظ جزء كل يد بمفردها بنسبة 100% حتى تحفظ العضلات الحركة تلقائياً، ثم اجمعهما ببطء شديد.</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هي أفضل طريقة للبدء في تمرين اليدين معاً لأول مرة؟",
          options: [
            "العزف بسرعة بطيئة جداً وبتركيز على التزامن في كل نبضة",
            "العزف بأقصى سرعة ممكنة",
            "إغلاق العينين وتخطي النوتة",
            "عزف اليد اليمنى فقط وإهمال اليسرى"
          ],
          correct: 0,
          explanation: "البطء الشديد هو المفتاح الأساسي لبناء المسارات العصبية للتوافق بين اليدين."
        }
      ]
    },

    {
      id: "lesson-11",
      number: 11,
      title: "الكوردات الثلاثية الكبيرة (Major Triads: C, F, G) وأسرار الهارموني",
      category: "كوردات",
      level: "المستوى 3: الهارموني والكوردات (Chords)",
      duration: "30:00",
      isFree: false,
      description: "بناء الكورد الكبير من نغمة الأساس (Root) + الثالثة الكبيرة + الخامسة التامة، وعزف أشهر تآلف موسيقي في العالم (I - IV - V).",
      pianoDiagram: {
        title: "كورد دو الكبير الأساسي (C Major Triad: C - E - G)",
        highlightKeys: ["C4", "E4", "G4"],
        fingerings: { "C4": "1 (إبهام)", "E4": "3 (وسطى)", "G4": "5 (خنصر)" },
        tips: "المسافة بين C و E هي 2 بعد كامل (ثالثة كبيرة)، وبين E و G هي 1.5 بعد (ثالثة صغيرة)."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 أشهر الكوردات الكبيرة الأساسية:</h4>
          <ul class="list-disc list-inside space-y-1 text-slate-300 text-sm">
            <li><span class="text-white font-bold">C Major:</span> C - E - G (دو - مي - صول)</li>
            <li><span class="text-white font-bold">F Major:</span> F - A - C (فا - لا - دو)</li>
            <li><span class="text-white font-bold">G Major:</span> G - B - D (صول - سي - ري)</li>
          </ul>
        </div>
      `,
      quiz: [
        {
          question: "ما هي نغمات كورد دو الكبير (C Major Triad)؟",
          options: ["C - E - G (دو - مي - صول)", "C - Eb - G", "C - F - G", "D - F - A"],
          correct: 0,
          explanation: "كورد دو الكبير يتكون من الأساس (دو) والثالثة (مي) والخامسة (صول)."
        }
      ]
    },

    {
      id: "lesson-12",
      number: 12,
      title: "الكوردات الصغيرة والهارموني الدرامي (Minor Triads: Am, Dm, Em)",
      category: "كوردات",
      level: "المستوى 3: الهارموني والكوردات (Chords)",
      duration: "31:45",
      isFree: false,
      description: "كيف تحول أي كورد كبير إلى كورد صغير بخفض الدرجة الثالثة نصف بعد، وتطبيق كوردات لا الصغير وري الصغير ومي الصغير.",
      pianoDiagram: {
        title: "كورد لا الصغير (A Minor Triad: A - C - E)",
        highlightKeys: ["A3", "C4", "E4"],
        fingerings: { "A3": "1", "C4": "3", "E4": "5" },
        tips: "استمع للفرق العاطفي: الكورد الكبير يبدو مشرقاً ومبهجاً، بينما الكورد الصغير يمنح شعوراً بالحنين والشجن."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 الكوردات الصغيرة الشائعة:</h4>
          <p class="text-slate-300 text-sm">Am = A - C - E | Dm = D - F - A | Em = E - G - B</p>
        </div>
      `,
      quiz: [
        {
          question: "لتحويل كورد دو الكبير (C) إلى كورد دو الصغير (Cm) نقوم بـ:",
          options: [
            "خفض نغمة مي إلى مي بيمول (Eb)",
            "رفع نغمة صول إلى صول ديز",
            "حذف نغمة دو",
            "إضافة نغمة سي"
          ],
          correct: 0,
          explanation: "الكورد الصغير يختلف عن الكبير بخفض الدرجة الثالثة بمقدار نصف بعد (نغمة مي تصبح مي بيمول)."
        }
      ]
    },

    {
      id: "lesson-13",
      number: 13,
      title: "انقلابات الكوردات (Chord Inversions) وسر الانتقال السلس دون قفز",
      category: "كوردات",
      level: "المستوى 3: الهارموني والكوردات (Chords)",
      duration: "28:50",
      isFree: false,
      description: "شرح الانقلاب الأول والانقلاب الثاني، وكيف تعزف تآلف (C - F - G) في مكان واحد دون تحريك يدك لمسافات متباعدة.",
      pianoDiagram: {
        title: "انقلابات كورد دو الكبير (Root: C-E-G / 1st: E-G-C / 2nd: G-C-E)",
        highlightKeys: ["E4", "G4", "C5"],
        fingerings: { "E4": "1", "G4": "2", "C5": "5" },
        tips: "الانقلاب الأول (First Inversion) يبدأ من الدرجة الثالثة للكورد مع وضع نغمة الأساس في الأعلى."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 مبدأ قيادة الأصوات (Voice Leading):</h4>
          <p class="text-slate-300 text-sm">الانتقال بين الكوردات بأقل حركة ممكنة للأصابع يمنح عزفك طابعاً احترافياً سلساً يشبه عزف البيانو الكلاسيكي.</p>
        </div>
      `,
      quiz: [
        {
          question: "في الانقلاب الأول لكورد دو الكبير، ما هي أوطأ نغمة في الباص؟",
          options: ["مي (E)", "دو (C)", "صول (G)", "لا (A)"],
          correct: 0,
          explanation: "الانقلاب الأول يجعل النغمة الثالثة (مي) هي نغمة الأساس في الأسفل: E - G - C."
        }
      ]
    },

    {
      id: "lesson-14",
      number: 14,
      title: "كوردات السابعة (7th Chords) والهارموني الغني الممتد",
      category: "كوردات",
      level: "المستوى 3: الهارموني والكوردات (Chords)",
      duration: "32:10",
      isFree: false,
      description: "إضافة الدرجة السابعة للكورد (Dominant 7th & Major 7th) لخلق تشويق هارموني رائع يمهد للرجوع لنغمة القرار.",
      pianoDiagram: {
        title: "كورد صول السابعة المسيطر (G7: G - B - D - F)",
        highlightKeys: ["G3", "B3", "D4", "F4"],
        fingerings: { "G3": "1", "B3": "2", "D4": "3", "F4": "5" },
        tips: "كورد G7 يطلب حلاً حتمياً بالانتقال إلى كورد C الكبير لإغلاق الجملة الموسيقية."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 كوردات السابعة الشهيرة:</h4>
          <p class="text-slate-300 text-sm">G7 (G-B-D-F) | C7 (C-E-G-Bb) | D7 (D-F#-A-C)</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هي النغمة الرابعة المضافة لكورد صول الكبير لتكوين كورد G7؟",
          options: ["فا (F)", "مي (E)", "لا (A)", "دو (C)"],
          correct: 0,
          explanation: "نضيف نغمة فا (F) وهي السابعة الصغيرة فوق نغمة صول لتكوين كورد G7."
        }
      ]
    },

    {
      id: "lesson-15",
      number: 15,
      title: "مرافقة اليد اليسرى الاحترافية: الآربيجيو (Arpeggios) وأنماط البيز",
      category: "كوردات",
      level: "المستوى 3: الهارموني والكوردات (Chords)",
      duration: "33:00",
      isFree: false,
      description: "تحويل كوردات اليد اليسرى الجامدة إلى أمواج متدفقة من النغمات المتتالية (نمط 1-5-8 والآربيجيو الكلاسيكي العاطفي).",
      pianoDiagram: {
        title: "نمط آربيجيو دو الكبير في اليسرى (C3 -> G3 -> C4)",
        highlightKeys: ["C3", "G3", "C4"],
        fingerings: { "C3": "5 (خنصر)", "G3": "2 (سبابة)", "C4": "1 (إبهام)" },
        tips: "هذا النمط يعطي مرافقة فخمة تشبه موسيقى الأفلام وأغاني البوب الكلاسيكية."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 نمط الآربيجيو 1-5-8:</h4>
          <p class="text-slate-300 text-sm">اعزف نغمة الأساس، ثم الخامسة، ثم جواب الأساس (Octave) بنعومة وانسياب متكرر.</p>
        </div>
      `,
      quiz: [
        {
          question: "ما معنى مصطلح آربيجيو (Arpeggio) في العزف؟",
          options: [
            "عزف نغمات الكورد متتالية واحدة تلو الأخرى بدلاً من عزفها معاً",
            "عزف كل النغمات في نفس اللحظة",
            "إيقاف العزف تماماً",
            "تغيير سرعة الإيقاع"
          ],
          correct: 0,
          explanation: "الآربيجيو هو كورد منثور تعزف نغماته بتتابع ناعم يشبه القيثارة."
        }
      ]
    },

    {
      id: "lesson-16",
      number: 16,
      title: "الربع تون والمقامات الشرقية على الأورج (مقام البياتي ومقام الراست)",
      category: "احتراف",
      level: "المستوى 4: الأغاني والمقامات والارتجال",
      duration: "35:00",
      isFree: false,
      description: "ضبط نغمات الربع تون الشرقي (السيكاه) عبر شاشة ومفاتيح الأورج، وعزف أبعاد مقام البياتي والراست العربي الأصيل.",
      pianoDiagram: {
        title: "مقام البياتي على درجة الري (ري - مي نصف بيمول - فا - صول...)",
        highlightKeys: ["D4", "E4", "F4", "G4", "A4"],
        fingerings: { "D4": "1", "E4": "2 (نصف بيمول ربع تون)", "F4": "3", "G4": "4", "A4": "5" },
        tips: "على الأورج الشرقي يتم خفض زر الربع تون بمقدار -50 سنت على نغمة مي لتوليد النكهة الشرقية الساحرة."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🕌 المقامات الشرقية الأساسية:</h4>
          <p class="text-slate-300 text-sm">البياتي (شجن وفرح ممزوج)، الراست (ملك المقامات العربية وفخامتها)، الكرد (مقام لا يحتاج ربع تون).</p>
        </div>
      `,
      quiz: [
        {
          question: "كم سنت (Cents) يتم خفض النغمة للحصول على الربع تون الشرقي الدقيق؟",
          options: ["50 سنت (نصف نصف البعد)", "100 سنت", "200 سنت", "25 سنت"],
          correct: 0,
          explanation: "نصف البعد الكامل يساوي 100 سنت، وبالتالي الربع تون يساوي 50 سنت بالضبط."
        }
      ]
    },

    {
      id: "lesson-17",
      number: 17,
      title: "عزف مقطوعة كلاسيكية شهيرة خطوة بخطوة (Für Elise لبيتهوفن)",
      category: "احتراف",
      level: "المستوى 4: الأغاني والمقامات والارتجال",
      duration: "34:20",
      isFree: false,
      description: "تطبيق متكامل للنوتة والتكنيك: تفكيك اللحن الرئيسي لمقطوعة Für Elise باليمنى واليسرى ودمجهما خطوة بخطوة.",
      pianoDiagram: {
        title: "الجملة الافتتاحية لمقطوعة Für Elise: (E5 - D#5 - E5 - D#5 - E5 - B4 - D5 - C5 - A4)",
        highlightKeys: ["E5", "D#5", "B4", "D5", "C5", "A4"],
        fingerings: { "E5": "5", "D#5": "4", "B4": "1", "D5": "3", "C5": "2", "A4": "1" },
        tips: "ابدأ بالتبادل الرشيق بين مي وفا ديز بأطراف الأصابع دون شد عصبي في اليد."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎼 مقطوعة بيتهوفن الشهيرة:</h4>
          <p class="text-slate-300 text-sm">مكتوبة على مقام لا الصغير (A Minor)، الميزان 3/8، وتعتمد على الرشاقة والتعبير الحركي الدقيق.</p>
        </div>
      `,
      quiz: [
        {
          question: "مقطوعة Für Elise للعبقري بيتهوفن مؤلفة على أي مقام أساسي؟",
          options: ["لا الصغير (A Minor)", "دو الكبير", "ري الكبير", "فا الصغير"],
          correct: 0,
          explanation: "اللحن الخالد مبني على مقام لا الصغير الطبيعي والتوافقي."
        }
      ]
    },

    {
      id: "lesson-18",
      number: 18,
      title: "عزف أغنية طربية عربية كاملة بالكوردات والمصاحبة الإيقاعية",
      category: "احتراف",
      level: "المستوى 4: الأغاني والمقامات والارتجال",
      duration: "36:00",
      isFree: false,
      description: "دمج لحن شرقي طربي باليد اليمنى مع كوردات الهارموني في اليسرى وضبط إيقاع الأورج التلقائي (Style).",
      pianoDiagram: {
        title: "كوردات الأغنية: Dm -> Gm -> A7 -> Dm",
        highlightKeys: ["D4", "F4", "A4"],
        fingerings: { "D4": "1", "F4": "3", "A4": "5" },
        tips: "تعلم كيفية تفعيل إيقاع المقسوم أو الرومبا على الأورج مع تفعيل خاصية الـ ACMP لمرافقة الكوردات الحية."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎹 تكنيك العزف الشرقي التعبيري:</h4>
          <p class="text-slate-300 text-sm">استخدام حليات العزف (Trills & Grace notes) لإضفاء الروح الشرقية الأصيلة على اللحن.</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هي الوظيفة المسؤولة عن تشغيل المصاحبة التلقائية للكوردات في الأورج؟",
          options: ["ACMP / Auto Accompaniment", "Transpose", "Touch Response", "Dual Voice"],
          correct: 0,
          explanation: "زر ACMP يفعل استجابة الأورج لعزف الكوردات في منطقة اليد اليسرى لتشغيل الآلات المصاحبة."
        }
      ]
    },

    {
      id: "lesson-19",
      number: 19,
      title: "سر الارتجال الموسيقي وتأليف الألحان من الصفر على السلالم",
      category: "احتراف",
      level: "المستوى 4: الأغاني والمقامات والارتجال",
      duration: "32:30",
      isFree: false,
      description: "كيف تطلق العنان لخيالك وتصنع ألحانك الخاصة عبر سلم البنتاتونيك (السلم الخماسي) وتتابع الكوردات الشهير (I-V-vi-IV).",
      pianoDiagram: {
        title: "السلم الخماسي السحري للارتجال السهل (C Pentatonic: C - D - E - G - A)",
        highlightKeys: ["C4", "D4", "E4", "G4", "A4"],
        fingerings: { "C4": "1", "D4": "2", "E4": "3", "G4": "4", "A4": "5" },
        tips: "في السلم الخماسي لا توجد أنصاف أبعاد، لذا فإن أي نغمة تعزفها مع الكورد ستبدو رائعة ومتناسقة دون أي نشاز!"
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">✨ سر الارتجال:</h4>
          <p class="text-slate-300 text-sm">ثبّت كوردات بسيطة باليسرى (C -> G -> Am -> F) وارتجل باليمنى على السلم الخماسي بحرية تامة.</p>
        </div>
      `,
      quiz: [
        {
          question: "كم نغمة يحتوي عليها سلم البنتاتونيك (Pentatonic Scale)؟",
          options: ["5 نغمات", "7 نغمات", "12 نغمة", "8 نغمات"],
          correct: 0,
          explanation: "كلمة Penta تعني 5، وهو سلم مكون من 5 نغمات فقط خالية من التنافر."
        }
      ]
    },

    {
      id: "lesson-20",
      number: 20,
      title: "مشروع التخرج: العزف الاحترافي المتكامل واستحقاق شهادة الأكاديمية",
      category: "احتراف",
      level: "المستوى 4: الأغاني والمقامات والارتجال",
      duration: "40:00",
      isFree: false,
      description: "المراجعة الكبرى الشاملة، عزف التراك النهائي المعتمد للتخرج، استعراض رحلتك من الصفر إلى الاحتراف، وفتح شهادة إتمام الكورس.",
      pianoDiagram: {
        title: "كورد التخرج الختامي: دو الكبير الكامل الممتد (C Major 9th)",
        highlightKeys: ["C3", "G3", "C4", "E4", "G4", "B4", "D5"],
        fingerings: { "C3": "5 (يسرى)", "G3": "2 (يسرى)", "C4": "1 (يسرى)", "E4": "1", "G4": "2", "B4": "4", "D5": "5" },
        tips: "مبارك وصولك لمحطة التخرج! أنت الآن تمتلك الأساس الصلب لتطوير مهاراتك وعزف أي لحن تسمعه بأذنيك."
      },
      sheetSummary: `
        <div class="space-y-3 text-right">
          <h4 class="font-bold text-[#FFB800]">🎓 إنجاز استثنائي:</h4>
          <p class="text-slate-300 text-sm">بإتمامك هذا الدرس تكون قد أتممت 20 درساً تأسيسياً واحترافياً بنجاح، وفتحت شهادة التخرج المعتمدة من أكاديمية يوسف.</p>
        </div>
      `,
      quiz: [
        {
          question: "ما هو العامل الأهم لاستمرار تطور عازف البيانو والأورج بعد التخرج؟",
          options: [
            "التدريب اليومي المستمر والاستماع التحليلي للموسيقى",
            "التوقف عن التدريب",
            "عزف نفس التمرين الواحد دائماً",
            "عدم استخدام الأصابع كلها"
          ],
          correct: 0,
          explanation: "الممارسة اليومية حتى لو لـ 20 دقيقة كفيلة بالحفاظ على مرونة وتوافق اليدين وتطوير الأداء."
        }
      ]
    }
  ]
};

window.ACADEMY_DATA = ACADEMY_DATA;
