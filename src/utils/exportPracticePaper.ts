import { BoardClass, SubjectData } from '../types/board';

export interface PracticePaperOptions {
  subject: SubjectData;
  classLevel: BoardClass;
  paperKind: 'sample' | 'pyq';
  yearLabel: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildQuestionsForSubject(
  subject: SubjectData,
  yearLabel: string
): Array<{
  section: string;
  subtitle: string;
  items: Array<{ num: number; prompt: string; marks: number; unit: string }>;
}> {
  const units = subject.syllabus;
  const allChapters = units.flatMap((u) =>
    u.chapters.map((c) => ({
      unit: u.unit,
      unitMarks: u.marks,
      chapter: c.title,
    }))
  );

  const pick = (idx: number) =>
    allChapters[idx % Math.max(allChapters.length, 1)] || {
      unit: subject.name,
      unitMarks: subject.theoryMarks,
      chapter: subject.name,
    };

  const sectionA = [0, 1, 2, 3].map((i) => {
    const c = pick(i);
    return {
      num: i + 1,
      unit: c.unit,
      marks: 1,
      prompt: `Core concept check from ${c.chapter}: State the key principle, formula, or definition tested in ${yearLabel} board-pattern MCQs.`,
    };
  });

  const sectionB = [4, 5, 6].map((i) => {
    const c = pick(i);
    return {
      num: i + 1,
      unit: c.unit,
      marks: 2,
      prompt: `Short Answer (${c.chapter}): Explain with one concrete example or expression why this topic carries ${c.unitMarks} marks in the unit blueprint.`,
    };
  });

  const sectionC = [7, 8, 9].map((i) => {
    const c = pick(i);
    return {
      num: i + 1,
      unit: c.unit,
      marks: 3,
      prompt: `Application & Reasoning (${c.chapter}): Solve or derive the standard board-level problem and show every intermediate step clearly.`,
    };
  });

  const sectionD = [10, 11].map((i) => {
    const c = pick(i);
    return {
      num: i + 1,
      unit: c.unit,
      marks: 4,
      prompt: `Case / Source-Based Study (${c.chapter}): Analyze the given scenario from ${c.unit} and answer the sub-questions with step-by-step justification.`,
    };
  });

  const sectionE = [12, 13].map((i) => {
    const c = pick(i);
    return {
      num: i + 1,
      unit: c.unit,
      marks: 5,
      prompt: `Long Answer / Derivation (${c.chapter}): Present a complete structured answer with neat labeled diagram/working where applicable.`,
    };
  });

  return [
    {
      section: 'Section A — Objective & Assertion-Reasoning',
      subtitle: '1 Mark each · Conceptual accuracy',
      items: sectionA,
    },
    {
      section: 'Section B — Very Short Answer',
      subtitle: '2 Marks each · Concise working',
      items: sectionB,
    },
    {
      section: 'Section C — Short Answer',
      subtitle: '3 Marks each · Step-marking focus',
      items: sectionC,
    },
    {
      section: 'Section D — Case / Competency Based',
      subtitle: '4 Marks each · Real-world application',
      items: sectionD,
    },
    {
      section: 'Section E — Long Answer',
      subtitle: '5 Marks each · Full derivations & diagrams',
      items: sectionE,
    },
  ];
}

export function buildPracticePaperHtml({
  subject,
  classLevel,
  paperKind,
  yearLabel,
}: PracticePaperOptions): string {
  const sections = buildQuestionsForSubject(subject, yearLabel);
  const paperTitle =
    paperKind === 'sample'
      ? `CBSE-Pattern Sample Practice Paper (${yearLabel})`
      : `CBSE-Pattern Past Paper Practice Set (${yearLabel})`;

  const unitRows = subject.marksDistribution
    .map(
      (u) =>
        `<div class="unit-pill"><span>${escapeHtml(u.name)}</span><strong>${u.marks}m</strong></div>`
    )
    .join('');

  const sectionsHtml = sections
    .map(
      (sec) => `
      <section class="paper-section">
        <div class="sec-head">
          <h2>${escapeHtml(sec.section)}</h2>
          <span>${escapeHtml(sec.subtitle)}</span>
        </div>
        <ol class="q-list">
          ${sec.items
            .map(
              (q) => `
            <li class="q-item">
              <div class="q-num">Q${q.num}.</div>
              <div class="q-body">
                <div class="q-text">${escapeHtml(q.prompt)}</div>
                <div class="q-meta">${escapeHtml(q.unit)}</div>
              </div>
              <div class="q-marks">[${q.marks}M]</div>
            </li>`
            )
            .join('')}
        </ol>
      </section>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(subject.name)} (${escapeHtml(subject.code)}) · ${escapeHtml(yearLabel)} — Save My Boards</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      color: #0F172A;
      background: #FFFFFF;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      position: relative;
      max-width: 820px;
      margin: 0 auto;
      padding: 28px 32px 36px;
    }
    .watermark {
      position: fixed;
      inset: 0;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      align-items: center;
      transform: rotate(-28deg);
      opacity: 0.055;
      z-index: 0;
      font-family: 'Bricolage Grotesque', sans-serif;
      font-weight: 800;
      font-size: 34px;
      letter-spacing: 0.08em;
      color: #2563EB;
      white-space: nowrap;
    }
    .content { position: relative; z-index: 1; }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 14px;
      border-bottom: 2px solid #E2E8F0;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-name {
      font-family: 'Bricolage Grotesque', sans-serif;
      font-weight: 800;
      font-size: 20px;
      color: #0F172A;
    }
    .brand-tag {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      color: #2563EB;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .paper-header {
      margin-top: 18px;
      background: #F8FAFC;
      border: 1.5px solid #E2E8F0;
      border-radius: 16px;
      padding: 18px 20px;
    }
    .paper-kicker {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #2563EB;
    }
    h1 {
      font-family: 'Bricolage Grotesque', sans-serif;
      font-weight: 800;
      font-size: 26px;
      margin-top: 4px;
      letter-spacing: -0.02em;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-top: 10px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #475569;
    }
    .unit-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }
    .unit-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 4px 10px;
      color: #334155;
    }
    .unit-pill strong { color: #2563EB; font-family: 'JetBrains Mono', monospace; }
    .paper-section { margin-top: 22px; page-break-inside: avoid; }
    .sec-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      border-bottom: 1.5px solid #0F172A;
      padding-bottom: 5px;
      margin-bottom: 10px;
    }
    .sec-head h2 {
      font-family: 'Bricolage Grotesque', sans-serif;
      font-size: 16px;
      font-weight: 700;
    }
    .sec-head span {
      font-size: 11px;
      font-weight: 600;
      color: #64748B;
    }
    .q-list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
    .q-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(248, 250, 252, 0.75);
      border: 1px solid #F1F5F9;
    }
    .q-num {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 600;
      font-size: 12px;
      color: #2563EB;
      min-width: 34px;
    }
    .q-body { flex: 1; }
    .q-text { font-size: 13px; font-weight: 500; color: #0F172A; }
    .q-meta { font-size: 11px; color: #64748B; margin-top: 2px; }
    .q-marks {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      font-weight: 600;
      color: #0F172A;
    }
    .footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1.5px solid #E2E8F0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      color: #64748B;
    }
    .print-bar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #0F172A;
      color: #FFFFFF;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
    }
    .print-btn {
      background: #2563EB;
      color: #FFFFFF;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    @media print {
      .print-bar { display: none; }
      .page { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <span>Save My Boards · Branded Practice Paper (${escapeHtml(subject.name)} · ${escapeHtml(yearLabel)})</span>
    <button class="print-btn" onclick="window.print()">Save as PDF / Print</button>
  </div>
  <div class="watermark">
    <div>SAVE MY BOARDS · @savemyboards</div>
    <div>SAVE MY BOARDS · @savemyboards</div>
    <div>SAVE MY BOARDS · @savemyboards</div>
  </div>
  <div class="page">
    <div class="content">
      <div class="topbar">
        <div class="brand">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="32" height="32" rx="10" fill="#2563EB" />
            <path d="M11 10.5C11 9.67157 11.6716 9 12.5 9H21L25 13V25.5C25 26.3284 24.3284 27 23.5 27H12.5C11.6716 27 11 26.3284 11 25.5V10.5Z" fill="white" />
            <path d="M21 9L25 13H22C21.4477 13 21 12.5523 21 12V9Z" fill="#CBD5E1" />
            <path d="M14.5 19.2L17 21.7L21.8 16.5" stroke="#2563EB" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span class="brand-name">Save My Boards</span>
        </div>
        <span class="brand-tag">@savemyboards · CLASS ${escapeHtml(classLevel)}</span>
      </div>

      <div class="paper-header">
        <div class="paper-kicker">${escapeHtml(paperTitle)}</div>
        <h1>${escapeHtml(subject.name)} (Code ${escapeHtml(subject.code)})</h1>
        <div class="meta-row">
          <span>Max Marks: ${subject.theoryMarks}</span>
          <span>Time: 3 Hours</span>
          <span>Exam: ${escapeHtml(subject.examDateDisplay)}</span>
        </div>
        <div class="unit-strip">${unitRows}</div>
      </div>

      ${sectionsHtml}

      <div class="footer">
        <div>
          <strong>Save My Boards (SaveMyBoards)</strong> · Practice sheet formatted in our brand fonts &amp; blueprint.<br />
          Official CBSE Question Papers &amp; Marking Schemes are published at cbse.gov.in / cbseacademic.nic.in.
        </div>
        <svg width="42" height="42" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M24 52C24 28 40 16 60 16C80 16 96 28 96 52V92C96 96 91 98 87 95L80 89C77 86 73 86 70 89L64 95C61 98 59 98 56 95L50 89C47 86 43 86 40 89L33 95C29 98 24 96 24 92V52Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="3.2" stroke-linejoin="round" />
          <ellipse cx="45" cy="54" rx="7.5" ry="9" fill="#0F172A" />
          <ellipse cx="75" cy="54" rx="7.5" ry="9" fill="#0F172A" />
          <circle cx="42.5" cy="50.5" r="2.6" fill="#FFFFFF" />
          <circle cx="72.5" cy="50.5" r="2.6" fill="#FFFFFF" />
          <ellipse cx="35" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
          <ellipse cx="85" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
          <path d="M55 64C57 67 63 67 65 64" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" />
        </svg>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function downloadBrandedPracticePaper(options: PracticePaperOptions) {
  const html = buildPracticePaperHtml(options);
  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch {
        // ignore if user closes tab
      }
    }, 500);
    return;
  }

  // Fallback: direct HTML file download if popups are blocked
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `savemyboards-class${options.classLevel}-${options.subject.name
    .toLowerCase()
    .replace(/\s+/g, '-')}-${options.yearLabel.toLowerCase()}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
