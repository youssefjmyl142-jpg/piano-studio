// Youssef Gamil Org Course - Real Printable SVG Musical Notation Engine
// Supports Treble Clef (مفتاح صول), Bass Clef (مفتاح فا), Grand Staff (يدين معاً),
// Note Names, Rhythmic Values, Accidentals (incl. Oriental Quarter-Tone), Finger Numbers, Playback & Print.

class OrgNotationEngine {
  constructor() {
    this.letterIndex = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
    this.arNames = {
      C: 'دو', D: 'ري', E: 'مي', F: 'فا', G: 'صول', A: 'لا', B: 'سي'
    };
    this.durationBeats = { w: 4, h: 2, q: 1, '8': 0.5 };
    this.durationAr = {
      w: 'روند (4)',
      h: 'بلانش (2)',
      q: 'نوار (1)',
      '8': 'كروش (½)'
    };
    this.playbackTimers = [];
    this.isPlayingId = null;
  }

  parsePitch(pitchStr) {
    if (!pitchStr || pitchStr === 'R' || pitchStr === 'rest') {
      return { isRest: true };
    }
    const m = String(pitchStr).trim().match(/^([A-Ga-g])(#|b|hf|n)?(\d)$/);
    if (!m) return { isRest: true };
    const letter = m[1].toUpperCase();
    const accidental = m[2] || '';
    const octave = parseInt(m[3], 10);
    const diatonic = octave * 7 + this.letterIndex[letter];
    const audioNote = accidental === 'hf' ? `${letter}${octave}` : `${letter}${accidental === 'n' ? '' : accidental}${octave}`;
    let arLabel = this.arNames[letter] || letter;
    if (accidental === '#') arLabel += '#';
    else if (accidental === 'b') arLabel += 'b';
    else if (accidental === 'hf') arLabel += ' (ربع)';

    let engLabel = `${letter}${accidental === 'hf' ? '♭½' : accidental === 'n' ? '' : accidental}${octave}`;
    return {
      isRest: false,
      letter,
      accidental,
      octave,
      diatonic,
      audioNote,
      arLabel,
      engLabel
    };
  }

  getStaffPos(diatonic, clef) {
    // Treble bottom line = E4 (4*7 + 2 = 30)
    // Bass bottom line = G2 (2*7 + 4 = 18)
    const base = clef === 'bass' ? 18 : 30;
    return diatonic - base;
  }

  getTimeBeatsPerBar(timeSig = '4/4') {
    const parts = String(timeSig).split('/');
    const num = parseInt(parts[0], 10) || 4;
    const den = parseInt(parts[1], 10) || 4;
    if (den === 8) return num * 0.5;
    return num;
  }

  // Render an SVG string for a notation exercise
  renderSVG(config, options = {}) {
    const {
      clef = 'treble', // 'treble' | 'bass' | 'grand'
      timeSignature = '4/4',
      notes = [],       // used for treble/bass single staff
      trebleNotes = [], // used for grand staff
      bassNotes = [],   // used for grand staff
      title = '',
      subtitle = ''
    } = config;

    const printMode = !!options.printMode;
    const activeStep = typeof options.activeStep === 'number' ? options.activeStep : -1;
    const instanceId = options.instanceId || 'notation';

    const inkColor = printMode ? '#111827' : '#F8FAFC';
    const staffLineColor = printMode ? '#334155' : '#475569';
    const subTextColor = printMode ? '#334155' : '#A5B4FC';
    const fingerColor = printMode ? '#B45309' : '#FFB800';
    const chordColor = printMode ? '#BE123C' : '#FF5C85';
    const highlightColor = '#FF3366';

    const isGrand = clef === 'grand';
    const primaryList = isGrand ? trebleNotes : notes;
    const secondaryList = isGrand ? bassNotes : [];
    const stepCount = Math.max(primaryList.length, secondaryList.length, 1);

    const stepWidth = 70;
    const leftHeaderWidth = 105;
    const rightPadding = 32;
    const svgWidth = Math.max(580, leftHeaderWidth + stepCount * stepWidth + rightPadding);

    const trebleTopY = 58;
    const bassTopY = isGrand ? 176 : 58;
    const staffHeight = 40; // 5 lines * 10px spacing (4 gaps * 10)
    const svgHeight = isGrand ? 295 : 178;

    const parts = [];
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth} ${svgHeight}" width="100%" class="org-notation-svg select-none" style="direction:ltr; min-width:${Math.min(svgWidth, 540)}px; height:auto;">`);

    // Background
    if (printMode) {
      parts.push(`<rect x="0" y="0" width="${svgWidth}" height="${svgHeight}" fill="#FFFFFF" rx="8"/>`);
    } else {
      parts.push(`<rect x="0" y="0" width="${svgWidth}" height="${svgHeight}" fill="#0B0D1B" rx="14" stroke="#252A4A" stroke-width="1.5"/>`);
    }

    // Optional SVG Header inside staff
    if (title && printMode) {
      parts.push(`<text x="${svgWidth / 2}" y="22" text-anchor="middle" fill="${inkColor}" font-size="14" font-weight="800" font-family="Cairo, sans-serif">${this.escapeXml(title)}</text>`);
    }

    // Helper to draw 5 staff lines
    const drawStaffLines = (topY) => {
      for (let i = 0; i < 5; i++) {
        const y = topY + i * 10;
        parts.push(`<line x1="26" y1="${y}" x2="${svgWidth - 18}" y2="${y}" stroke="${staffLineColor}" stroke-width="1.2"/>`);
      }
    };

    // Draw clefs
    const drawTrebleClef = (topY) => {
      // Crisp vector G-Clef centered around G4 line (topY + 30)
      const x = 36;
      const y = topY + 32;
      parts.push(`
        <g transform="translate(${x}, ${y - 44}) scale(0.95)">
          <path d="M13 50 C7 50 4 45 6 40 C8 36 13 37 13 41 C13 44 10 46 8 45 C10 49 16 48 16 41 L16 12 C16 6 20 2 22 6 C24 11 19 19 12 24 C5 29 3 37 8 42 C13 46 21 44 22 37 C23 31 18 27 13 29 C9 30 8 34 10 37"
                fill="none" stroke="${inkColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="9" cy="43" r="2.2" fill="${inkColor}"/>
        </g>
      `);
    };

    const drawBassClef = (topY) => {
      // Crisp vector F-Clef anchored at F3 line (topY + 10)
      const x = 38;
      const y = topY + 10;
      parts.push(`
        <g transform="translate(${x}, ${topY})">
          <circle cx="6" cy="10" r="3.2" fill="${inkColor}"/>
          <path d="M5 10 C8 2 19 2 20 12 C21 21 12 28 3 33" fill="none" stroke="${inkColor}" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="24" cy="6" r="1.8" fill="${inkColor}"/>
          <circle cx="24" cy="15" r="1.8" fill="${inkColor}"/>
        </g>
      `);
    };

    const drawTimeSignature = (topY) => {
      const [num, den] = String(timeSignature).split('/');
      parts.push(`<text x="78" y="${topY + 18}" text-anchor="middle" fill="${inkColor}" font-size="18" font-weight="900" font-family="Georgia, serif">${this.escapeXml(num || '4')}</text>`);
      parts.push(`<text x="78" y="${topY + 37}" text-anchor="middle" fill="${inkColor}" font-size="18" font-weight="900" font-family="Georgia, serif">${this.escapeXml(den || '4')}</text>`);
    };

    if (isGrand) {
      drawStaffLines(trebleTopY);
      drawStaffLines(bassTopY);
      // Left connecting bar & brace
      parts.push(`<line x1="26" y1="${trebleTopY}" x2="26" y2="${bassTopY + staffHeight}" stroke="${inkColor}" stroke-width="2.2"/>`);
      const midY = (trebleTopY + bassTopY + staffHeight) / 2;
      parts.push(`<path d="M22 ${trebleTopY} C12 ${trebleTopY + 10}, 20 ${midY - 12}, 10 ${midY} C20 ${midY + 12}, 12 ${bassTopY + staffHeight - 10}, 22 ${bassTopY + staffHeight}" fill="none" stroke="${inkColor}" stroke-width="2.4" stroke-linecap="round"/>`);
      drawTrebleClef(trebleTopY);
      drawBassClef(bassTopY);
      drawTimeSignature(trebleTopY);
      drawTimeSignature(bassTopY);
    } else if (clef === 'bass') {
      drawStaffLines(bassTopY);
      parts.push(`<line x1="26" y1="${bassTopY}" x2="26" y2="${bassTopY + staffHeight}" stroke="${inkColor}" stroke-width="2"/>`);
      drawBassClef(bassTopY);
      drawTimeSignature(bassTopY);
    } else {
      drawStaffLines(trebleTopY);
      parts.push(`<line x1="26" y1="${trebleTopY}" x2="26" y2="${trebleTopY + staffHeight}" stroke="${inkColor}" stroke-width="2"/>`);
      drawTrebleClef(trebleTopY);
      drawTimeSignature(trebleTopY);
    }

    // Helper to draw a note item on a specific staff
    const drawNoteItem = (item, x, topY, staffClef, stepIdx, isActive) => {
      if (!item) return;
      const bottomLineY = topY + staffHeight;
      const dur = item.dur || 'q';
      const noteColor = isActive ? highlightColor : inkColor;

      // Optional chord symbol above treble/main staff
      if (item.chord) {
        parts.push(`<text x="${x}" y="${topY - 22}" text-anchor="middle" fill="${chordColor}" font-size="12" font-weight="800" font-family="Arial, sans-serif">${this.escapeXml(item.chord)}</text>`);
      }

      // Active glow column
      if (isActive && !printMode) {
        parts.push(`<rect x="${x - 22}" y="${topY - 18}" width="44" height="${staffHeight + 48}" rx="8" fill="rgba(255,51,102,0.14)" stroke="rgba(255,51,102,0.45)" stroke-width="1"/>`);
      }

      const rawPitches = Array.isArray(item.pitches) ? item.pitches : [item.pitch || 'R'];
      const parsedList = rawPitches.map(p => this.parsePitch(p));

      if (parsedList.every(p => p.isRest)) {
        // Draw rest symbol
        const restY = topY + 20;
        if (dur === 'w') {
          parts.push(`<rect x="${x - 7}" y="${topY + 10}" width="14" height="5" fill="${noteColor}"/>`);
        } else if (dur === 'h') {
          parts.push(`<rect x="${x - 7}" y="${topY + 15}" width="14" height="5" fill="${noteColor}"/>`);
        } else {
          parts.push(`<path d="M${x - 3} ${restY - 9} L${x + 4} ${restY - 2} L${x - 3} ${restY + 3} L${x + 3} ${restY + 10} C${x - 2} ${restY + 8} ${x - 4} ${restY + 12} ${x + 1} ${restY + 15}" fill="none" stroke="${noteColor}" stroke-width="2.2" stroke-linecap="round"/>`);
        }
        parts.push(`<text x="${x}" y="${bottomLineY + 24}" text-anchor="middle" fill="${subTextColor}" font-size="10" font-weight="700" font-family="Cairo, sans-serif">سكتة</text>`);
        return;
      }

      const validNotes = parsedList.filter(p => !p.isRest);
      const positions = validNotes.map(p => ({
        ...p,
        pos: this.getStaffPos(p.diatonic, staffClef)
      }));

      // Sort by pos ascending
      positions.sort((a, b) => a.pos - b.pos);
      const minPos = positions[0].pos;
      const maxPos = positions[positions.length - 1].pos;
      const avgPos = (minPos + maxPos) / 2;
      const stemUp = avgPos < 4;

      // Draw ledger lines
      const drawnLedgers = new Set();
      positions.forEach(n => {
        if (n.pos <= -2) {
          for (let lp = -2; lp >= n.pos; lp -= 2) {
            if (!drawnLedgers.has(lp)) {
              drawnLedgers.add(lp);
              const ly = bottomLineY - lp * 5;
              parts.push(`<line x1="${x - 12}" y1="${ly}" x2="${x + 12}" y2="${ly}" stroke="${staffLineColor}" stroke-width="1.3"/>`);
            }
          }
        }
        if (n.pos >= 10) {
          for (let lp = 10; lp <= n.pos; lp += 2) {
            if (!drawnLedgers.has(lp)) {
              drawnLedgers.add(lp);
              const ly = bottomLineY - lp * 5;
              parts.push(`<line x1="${x - 12}" y1="${ly}" x2="${x + 12}" y2="${ly}" stroke="${staffLineColor}" stroke-width="1.3"/>`);
            }
          }
        }
      });

      // Draw noteheads & accidentals
      const isHollow = dur === 'w' || dur === 'h';
      positions.forEach((n, idx) => {
        const ny = bottomLineY - n.pos * 5;
        // Offset second intervals slightly if chord has adjacent notes
        let nxOffset = 0;
        if (idx > 0 && Math.abs(n.pos - positions[idx - 1].pos) === 1) {
          nxOffset = stemUp ? 11 : -11;
        }
        const nx = x + nxOffset;

        // Accidental
        if (n.accidental === '#') {
          parts.push(`<text x="${nx - 16}" y="${ny + 4}" text-anchor="middle" fill="${noteColor}" font-size="14" font-weight="800" font-family="Georgia, serif">♯</text>`);
        } else if (n.accidental === 'b') {
          parts.push(`<text x="${nx - 15}" y="${ny + 4}" text-anchor="middle" fill="${noteColor}" font-size="14" font-weight="800" font-family="Georgia, serif">♭</text>`);
        } else if (n.accidental === 'hf') {
          // Oriental Half-flat (quarter tone) symbol: reversed flat with slash
          parts.push(`<text x="${nx - 16}" y="${ny + 4}" text-anchor="middle" fill="${fingerColor}" font-size="12" font-weight="900" font-family="Arial, sans-serif">♭½</text>`);
        } else if (n.accidental === 'n') {
          parts.push(`<text x="${nx - 15}" y="${ny + 4}" text-anchor="middle" fill="${noteColor}" font-size="13" font-weight="800" font-family="Georgia, serif">♮</text>`);
        }

        // Notehead (tilted ellipse)
        if (isHollow) {
          parts.push(`<ellipse cx="${nx}" cy="${ny}" rx="6.2" ry="4.4" transform="rotate(-18 ${nx} ${ny})" fill="${printMode ? '#FFFFFF' : '#0B0D1B'}" stroke="${noteColor}" stroke-width="2.1"/>`);
        } else {
          parts.push(`<ellipse cx="${nx}" cy="${ny}" rx="6.2" ry="4.4" transform="rotate(-18 ${nx} ${ny})" fill="${noteColor}"/>`);
        }
      });

      // Draw Stem (for h, q, 8)
      if (dur !== 'w') {
        const stemX = stemUp ? x + 5.5 : x - 5.5;
        const startY = stemUp ? (bottomLineY - minPos * 5) : (bottomLineY - maxPos * 5);
        const endY = stemUp
          ? Math.min(bottomLineY - maxPos * 5 - 28, topY + 12)
          : Math.max(bottomLineY - minPos * 5 + 28, topY + 28);
        parts.push(`<line x1="${stemX}" y1="${startY}" x2="${stemX}" y2="${endY}" stroke="${noteColor}" stroke-width="1.8" stroke-linecap="round"/>`);

        // Eighth note flag
        if (dur === '8') {
          if (stemUp) {
            parts.push(`<path d="M${stemX} ${endY} C${stemX + 9} ${endY + 5}, ${stemX + 10} ${endY + 15}, ${stemX + 3} ${endY + 21}" fill="none" stroke="${noteColor}" stroke-width="2" stroke-linecap="round"/>`);
          } else {
            parts.push(`<path d="M${stemX} ${endY} C${stemX + 9} ${endY - 5}, ${stemX + 10} ${endY - 15}, ${stemX + 3} ${endY - 21}" fill="none" stroke="${noteColor}" stroke-width="2" stroke-linecap="round"/>`);
          }
        }
      }

      // Labels below staff: Arabic name + Eng + Finger
      const arStr = item.label || positions.map(p => p.arLabel).join('+');
      const engStr = positions.map(p => p.engLabel).join(' ');
      const fingerStr = item.finger ? String(item.finger) : '';

      const labelBaseY = bottomLineY + 23;
      parts.push(`<text x="${x}" y="${labelBaseY}" text-anchor="middle" fill="${isActive ? highlightColor : inkColor}" font-size="11" font-weight="800" font-family="Cairo, sans-serif">${this.escapeXml(arStr)}</text>`);
      parts.push(`<text x="${x}" y="${labelBaseY + 14}" text-anchor="middle" fill="${subTextColor}" font-size="9.5" font-weight="700" font-family="monospace">${this.escapeXml(engStr)}</text>`);

      if (fingerStr) {
        parts.push(`<circle cx="${x}" cy="${labelBaseY + 26}" r="8.5" fill="${printMode ? '#FEF3C7' : 'rgba(255,184,0,0.16)'}" stroke="${fingerColor}" stroke-width="1.2"/>`);
        parts.push(`<text x="${x}" y="${labelBaseY + 29.5}" text-anchor="middle" fill="${fingerColor}" font-size="9.5" font-weight="900" font-family="Cairo, sans-serif">${this.escapeXml(fingerStr)}</text>`);
      }
    };

    // Draw notes + automatic barlines
    const beatsPerBar = this.getTimeBeatsPerBar(timeSignature);
    let beatAccum = 0;

    for (let i = 0; i < stepCount; i++) {
      const x = leftHeaderWidth + 24 + i * stepWidth;
      const pItem = primaryList[i];
      const sItem = secondaryList[i];
      const isActive = i === activeStep;

      if (isGrand) {
        drawNoteItem(pItem, x, trebleTopY, 'treble', i, isActive);
        drawNoteItem(sItem, x, bassTopY, 'bass', i, isActive);
      } else if (clef === 'bass') {
        drawNoteItem(pItem, x, bassTopY, 'bass', i, isActive);
      } else {
        drawNoteItem(pItem, x, trebleTopY, 'treble', i, isActive);
      }

      const refItem = pItem || sItem;
      const dur = refItem ? (refItem.dur || 'q') : 'q';
      beatAccum += this.durationBeats[dur] || 1;

      if (beatAccum >= beatsPerBar - 0.001 && i < stepCount - 1) {
        beatAccum = 0;
        const barX = x + stepWidth / 2;
        if (isGrand) {
          parts.push(`<line x1="${barX}" y1="${trebleTopY}" x2="${barX}" y2="${bassTopY + staffHeight}" stroke="${staffLineColor}" stroke-width="1.5"/>`);
        } else {
          const topY = clef === 'bass' ? bassTopY : trebleTopY;
          parts.push(`<line x1="${barX}" y1="${topY}" x2="${barX}" y2="${topY + staffHeight}" stroke="${staffLineColor}" stroke-width="1.5"/>`);
        }
      }
    }

    // Final double barline at the end
    const endX = svgWidth - 18;
    const endTop = isGrand ? trebleTopY : (clef === 'bass' ? bassTopY : trebleTopY);
    const endBottom = isGrand ? bassTopY + staffHeight : endTop + staffHeight;
    parts.push(`<line x1="${endX - 5}" y1="${endTop}" x2="${endX - 5}" y2="${endBottom}" stroke="${inkColor}" stroke-width="1.3"/>`);
    parts.push(`<line x1="${endX}" y1="${endTop}" x2="${endX}" y2="${endBottom}" stroke="${inkColor}" stroke-width="3"/>`);

    parts.push(`</svg>`);
    return parts.join('');
  }

  stopPlayback() {
    this.playbackTimers.forEach(t => clearTimeout(t));
    this.playbackTimers = [];
    this.isPlayingId = null;
  }

  playNotation(config, containerEl, bpm = 90, onFinish = null) {
    this.stopPlayback();
    if (!config || !containerEl) return;

    const isGrand = config.clef === 'grand';
    const primary = isGrand ? (config.trebleNotes || []) : (config.notes || []);
    const secondary = isGrand ? (config.bassNotes || []) : [];
    const totalSteps = Math.max(primary.length, secondary.length);
    if (totalSteps === 0) return;

    const msPerBeat = (60 / Math.max(40, Math.min(200, bpm))) * 1000;
    let delay = 0;

    for (let i = 0; i < totalSteps; i++) {
      const pItem = primary[i];
      const sItem = secondary[i];
      const dur = (pItem && pItem.dur) || (sItem && sItem.dur) || 'q';
      const durBeats = this.durationBeats[dur] || 1;
      const stepMs = durBeats * msPerBeat;

      const t = setTimeout(() => {
        containerEl.innerHTML = this.renderSVG(config, { activeStep: i });
        if (window.musicAudio) {
          const playItem = (item) => {
            if (!item) return;
            const list = Array.isArray(item.pitches) ? item.pitches : [item.pitch];
            list.forEach(p => {
              const parsed = this.parsePitch(p);
              if (!parsed.isRest && parsed.audioNote) {
                window.musicAudio.playPianoNote(parsed.audioNote, Math.max(0.45, stepMs / 1000));
              }
            });
          };
          playItem(pItem);
          if (isGrand) playItem(sItem);
        }
      }, delay);

      this.playbackTimers.push(t);
      delay += stepMs;
    }

    const endTimer = setTimeout(() => {
      containerEl.innerHTML = this.renderSVG(config, { activeStep: -1 });
      this.isPlayingId = null;
      if (typeof onFinish === 'function') onFinish();
    }, delay + 120);
    this.playbackTimers.push(endTimer);
  }

  printNotation(config, lectureTitle = '') {
    if (!config) return;
    const printArea = document.getElementById('printable-certificate-area');
    if (!printArea) return;

    const svgHtml = this.renderSVG(config, { printMode: true });
    printArea.innerHTML = `
      <div style="font-family: 'Cairo', sans-serif; direction: rtl; text-align: right; padding: 24px; background: #FFFFFF; color: #0F172A; min-height: 100vh;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 3px solid #FF3366; padding-bottom: 14px; margin-bottom: 18px;">
          <div>
            <h1 style="margin:0; font-size:22px; font-weight:900; color:#0F172A;">الموسيقار يوسف جميل – كورس تعليم العزف على الأورج 🎹</h1>
            <p style="margin:4px 0 0 0; font-size:13px; color:#475569;">نوتة موسيقية تدريبية معتمدة وقابلة للطباعة</p>
          </div>
          <div style="text-align:left; font-size:12px; color:#334155; font-weight:700;">
            <div>الميزان: ${this.escapeXml(config.timeSignature || '4/4')}</div>
            <div>المفتاح: ${config.clef === 'grand' ? 'صول + فا (اليدين)' : config.clef === 'bass' ? 'مفتاح فا' : 'مفتاح صول'}</div>
          </div>
        </div>
        ${lectureTitle ? `<h2 style="font-size:17px; font-weight:800; color:#BE123C; margin:0 0 6px 0;">${this.escapeXml(lectureTitle)}</h2>` : ''}
        ${config.title ? `<h3 style="font-size:15px; font-weight:700; color:#1E293B; margin:0 0 12px 0;">${this.escapeXml(config.title)}</h3>` : ''}
        <div style="border:1.5px solid #CBD5E1; border-radius:12px; padding:12px; background:#FFFFFF; margin-bottom:16px;">
          ${svgHtml}
        </div>
        ${config.subtitle ? `<p style="font-size:13px; color:#334155; background:#F8FAFC; padding:10px 14px; border-radius:8px; border-right:4px solid #FFB800;">💡 ${this.escapeXml(config.subtitle)}</p>` : ''}
        <div style="margin-top:24px; padding-top:10px; border-top:1px dashed #CBD5E1; font-size:11px; color:#64748B; display:flex; justify-content:space-between;">
          <span>إعداد وتقديم: الموسيقار يوسف جميل</span>
          <span>أكاديمية يوسف لتعليم العزف على الأورج من الصفر حتى الاحتراف</span>
        </div>
      </div>
    `;

    setTimeout(() => window.print(), 250);
  }

  escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

window.orgNotation = new OrgNotationEngine();
