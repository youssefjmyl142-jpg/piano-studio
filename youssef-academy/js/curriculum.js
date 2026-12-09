/**
 * Youssef Academy - Curriculum Data, Musical Scales, and Post-Lecture Quiz
 * Easy to edit in VS Code. All keys and names use clean lowercase identifiers.
 */

window.YOUSSEF_ACADEMY_DATA = {
  courseTitle: "Beginner Keyboard & Piano Course (20 Lectures)",
  instructorName: "Youssef Gamil",

  // Musical scales & chord progressions shown on the interactive keyboard
  scales: {
    "c-major": {
      label: "C Major Scale (C – D – E – F – G – A – B – C)",
      notes: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"]
    },
    "g-major": {
      label: "G Major Scale (G – A – B – C – D – E – F# – G)",
      notes: ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4"]
    },
    "f-major": {
      label: "F Major Scale (F – G – A – Bb – C – D – E – F)",
      notes: ["F3", "G3", "A3", "A#3", "C4", "D4", "E4", "F4"]
    },
    "a-minor": {
      label: "A Natural Minor Scale (A – B – C – D – E – F – G – A)",
      notes: ["A3", "B3", "C4", "D4", "E4", "F4", "G4", "A4"]
    },
    "c-triad": {
      label: "C Major Triad Chord (C – E – G)",
      notes: ["C4", "E4", "G4"]
    },
    "hijaz-d": {
      label: "Oriental Hijaz Scale on D (D – Eb – F# – G – A – Bb – C – D)",
      notes: ["D4", "D#4", "F#4", "G4", "A4", "A#4", "C5", "D5"]
    }
  },

  // 20-Lecture Curriculum grouped into 4 progressive levels
  lectures: [
    // Level 1: Music & Keyboard Basics
    { number: 1, level: 1, levelName: "Level 1: Basics", title: "Getting to Know the Keyboard & Its Parts", summary: "Keyboard layout, seating posture, left vs. right zones, pitch bend wheel, and sustain pedal." },
    { number: 2, level: 1, levelName: "Level 1: Basics", title: "Musical Key Names (White & Black Keys)", summary: "Identifying C–D–E–F–G–A–B across the keyboard using the 2- and 3-black-key groups." },
    { number: 3, level: 1, levelName: "Level 1: Basics", title: "Octaves & Musical Intervals", summary: "Understanding half steps, whole steps, and octave distance across registers." },
    { number: 4, level: 1, levelName: "Level 1: Basics", title: "Reading Musical Notation", summary: "Treble clef, bass clef, 5 staff lines, 4 spaces, and locating Middle C." },
    { number: 5, level: 1, levelName: "Level 1: Basics", title: "Rhythm, Note Values & Time Signatures", summary: "Whole, half, quarter, and eighth notes with rests in 4/4 and 3/4 time." },

    // Level 2: Practical Playing Technique
    { number: 6, level: 2, levelName: "Level 2: Technique", title: "Finger Numbering & Hand Position", summary: "Standard 1–5 fingerings, relaxed curved hand shape, and the thumb-under technique." },
    { number: 7, level: 2, levelName: "Level 2: Technique", title: "Major & Minor Musical Scales", summary: "Building C, G, F Major and A Minor scales using step formulas." },
    { number: 8, level: 2, levelName: "Level 2: Technique", title: "Playing Melody with the Right Hand", summary: "Legato vs. staccato phrasing and reading smooth right-hand melodies." },
    { number: 9, level: 2, levelName: "Level 2: Technique", title: "Playing Bass & Accompaniment with the Left Hand", summary: "Bass clef reading and alternating 1–5 root-fifth accompaniment patterns." },
    { number: 10, level: 2, levelName: "Level 2: Technique", title: "Playing with Both Hands Together", summary: "Contrary motion, parallel motion, and reading the Grand Staff slowly and evenly." },

    // Level 3: Chords, Harmony & Maqamat
    { number: 11, level: 3, levelName: "Level 3: Chords", title: "Major Chords & Triads", summary: "Constructing Major triads (4 + 3 half steps) and playing I–IV–V progressions." },
    { number: 12, level: 3, levelName: "Level 3: Chords", title: "Minor Chords & Emotional Harmony", summary: "Converting Major to Minor by lowering the 3rd and playing Am, Dm, and Em." },
    { number: 13, level: 3, levelName: "Level 3: Chords", title: "Chord Inversions (Smooth Voice Leading)", summary: "Root position, 1st inversion, and 2nd inversion for effortless chord transitions." },
    { number: 14, level: 3, levelName: "Level 3: Chords", title: "Oriental Maqamat & Quarter Tones", summary: "Using -50 cents scale tuning on arranger keyboards for Bayati, Rast, and Hijaz." },
    { number: 15, level: 3, levelName: "Level 3: Chords", title: "Harmony & Left-Hand Arpeggios", summary: "Matching chords to melodies and flowing 1–5–8 arpeggio accompaniment." },

    // Level 4: Arranger Keyboard & Full Performance
    { number: 16, level: 4, levelName: "Level 4: Performance", title: "Rhythms, Styles & Song Sections", summary: "Using Sync Start, Intro, Main A–D variations, Fill-ins, and Endings live." },
    { number: 17, level: 4, levelName: "Level 4: Performance", title: "Exploring Keyboard Features", summary: "Dual/Layer voices, Split point, Touch Response, Reverb, and Registration Memory." },
    { number: 18, level: 4, levelName: "Level 4: Performance", title: "Transpose & Key Modulation", summary: "Shifting keys electronically to match vocalists and transposing melodies manually." },
    { number: 19, level: 4, levelName: "Level 4: Performance", title: "Performing a Complete Song or Hymn", summary: "Combining melody, chord progressions, fills, and expressive phrasing." },
    { number: 20, level: 4, levelName: "Level 4: Performance", title: "Graduation Project & Full Performance", summary: "Integrating reading, scales, chords, and arranger control into a polished final piece." }
  ],

  // 3-question checkpoint quiz before issuing the verified certificate
  quizQuestions: [
    {
      id: "q1",
      question: "1. Where is Middle C (C4) located on a standard keyboard?",
      options: [
        "Immediately to the left of the group of two black keys",
        "Immediately to the left of the group of three black keys",
        "Between the two black keys",
        "At the very top rightmost key"
      ],
      correctIndex: 0
    },
    {
      id: "q2",
      question: "2. Which notes make up a C Major triad chord?",
      options: [
        "C – Eb – G",
        "C – E – G",
        "C – F – G",
        "D – F# – A"
      ],
      correctIndex: 1
    },
    {
      id: "q3",
      question: "3. How do you convert any Major triad into a Minor triad?",
      options: [
        "Raise the root note by a whole step",
        "Remove the fifth note completely",
        "Lower the middle note (3rd) by one half step",
        "Double the tempo"
      ],
      correctIndex: 2
    }
  ]
};
