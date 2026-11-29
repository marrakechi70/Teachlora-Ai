import type {
  ColorPalette,
  ComplexityLevel,
  ExportFormat,
  PromptConfig,
  QualityChecklistItem,
  ResourceType,
  VisualStyle,
} from '../types/teachlora';

export const DEFAULT_PROMPT_CONFIG: PromptConfig = {
  subject: 'Biology',
  topic: 'Photosynthesis & Chloroplast Light-Dependent Reactions',
  resourceType: 'scientific-diagram',
  curriculum: 'NGSS Middle & High School Life Science (MS-LS1-6 / HS-LS1-5)',
  gradeLevel: 'Grade 7–9',
  studentAge: '12–15 years',
  contentLanguage: 'English',
  visualStyle: 'realistic-scientific',
  colorPalette: 'sage-botanical',
  pageDimension: 'A4',
  orientation: 'landscape',
  complexity: 'standard',
  learningObjectives:
    'Identify the internal structures of a chloroplast including thylakoids, grana, and stroma.\nExplain how light energy, water, and carbon dioxide are transformed into glucose and oxygen.\nTrace energy flow between light-dependent reactions and the Calvin Cycle.',
  pageCount: 2,
  includeTeacherGuide: true,
  includeAnswerKey: true,
  branding: 'Teachlora Academic Press',
  exportFormat: 'pdf-print-ready',
  additionalInstructions:
    'Ensure clear leader lines with zero overlapping labels, print-safe 15mm margins, and high-contrast typography readable from a classroom desk.',
};

const VISUAL_STYLE_DIRECTIVES: Record<VisualStyle, string> = {
  'colorful-sketchnote':
    'Colorful hand-drawn sketchnote aesthetic: expressive ink outlines, hand-lettered section headers, directional sketch arrows, visual metaphor icons, marker-style highlight accents, and clean breathing room on crisp white paper.',
  'pastel-doodle':
    'Pastel doodle notes style: soft rounded hand-drawn frames, gentle pastel watercolor washes (mint, sky, lavender, soft butter), hollow bubble titles students can color in, and friendly educational spot doodles.',
  'handwritten-notes':
    'Authentic neat handwritten study notes: fountain-pen ink hierarchy, underlined key vocabulary, margin callout annotations, subtle dotted-grid notebook background, and structured bullet summaries.',
  watercolor:
    'Scientific & botanical watercolor illustration: delicate translucent washes, fine sepia or graphite linework, organic shading gradients, archival textbook aesthetic, and unobtrusive modern sans-serif annotations.',
  'vector-infographic':
    'Crisp modern flat-vector infographic: geometric precision, balanced 12-column grid alignment, clean icon glyphs, clear data callouts, sharp edges, and zero visual noise.',
  'comic-book':
    'Educational graphic novel / comic-book storyboard: sequential numbered panels, clear speech and caption bubbles, expressive STEM characters demonstrating concepts, and bold legible comic lettering.',
  'realistic-scientific':
    'Textbook-grade realistic scientific diagram: anatomically and physically accurate proportions, clean cutaway cross-sections, numbered or named leader lines with crisp terminators, scale reference, and neutral light canvas.',
  '3d-educational':
    'Clean 3D isometric educational illustration: matte tactile studio lighting, translucent layered cross-sections revealing internal mechanisms, soft contact shadows, and uncluttered technical callout markers.',
  'printable-bw-worksheet':
    'Print-optimized black-and-white line-art worksheet: pure #000000 ink on #FFFFFF white background, zero heavy dark fills, crisp 1.5pt outlines, generous writing lines, and photocopier-safe grayscale hatching only where required.',
};

const COLOR_PALETTE_DIRECTIVES: Record<ColorPalette, string> = {
  'pastel-classroom': 'Soft Classroom Pastels (#EEF2FF Indigo Wash, #ECFDF5 Mint, #FEF3C7 Warm Sand, #1E293B Charcoal Text)',
  'sage-botanical': 'Botanical Sage & Slate (#E6F4EA Sage, #D2E3FC Soft Sky, #F8FAFC Paper White, #1E293B Deep Ink)',
  'sky-ocean-stem': 'STEM Sky & Cobalt (#E0F2FE Sky, #DBEAFE Ice Blue, #0F172A Slate Ink, #0369A1 Accent)',
  'lavender-notebook': 'Lavender Study Notebook (#F3E8FF Soft Lavender, #FCE7F3 Blush Accent, #FFFFFF Canvas, #334155 Ink)',
  'academic-navy-ochre': 'Academic Editorial Navy & Ochre (#1E3A8A Deep Navy, #D97706 Ochre Highlight, #F8FAFC Off-White, #0F172A Ink)',
  'high-contrast-accessible': 'WCAG AAA High Contrast & Color-Blind Safe (Okabe-Ito Palette: #0072B2 Blue, #E69F00 Orange, #009E73 Green, #000000 Ink)',
  'ink-saver-monochrome': 'Ink-Saver Pure Monochrome (#000000 Black Linework, #475569 Subtle Gray Guides, #FFFFFF Pure White Canvas)',
};

const COMPLEXITY_DIRECTIVES: Record<ComplexityLevel, string> = {
  foundational:
    'Foundational level: short concrete sentences, everyday analogies, bold glossary terms with inline definitions, and step-by-step visual scaffolding.',
  standard:
    'Standard grade-level rigor: accurate domain terminology, balanced conceptual explanation and application prompts aligned with stated curriculum standards.',
  'honors-advanced':
    'Honors / Advanced depth: precise technical nomenclature, quantitative relationships, multi-step synthesis questions, and real-world research extensions.',
  'ell-differentiated':
    'ELL & Differentiated accessibility: clear visual cognates, sentence frames, dual-coded icons beside key vocabulary, simplified syntax without sacrificing scientific accuracy.',
};

const EXPORT_FORMAT_DIRECTIVES: Record<ExportFormat, string> = {
  'pdf-print-ready': 'Print-ready PDF layout (300 DPI equivalent, 15mm safe print margins, crisp pagination, zero clipped edge elements).',
  'vector-svg-canva': 'Editable modular vector / Canva-friendly block layout (grouped sections, clean text boxes, detachable graphic zones).',
  'slides-deck': 'Widescreen classroom presentation slides (large 24pt+ projection-safe headings, concise bullet points, visual-first hierarchy).',
  'png-300dpi': 'High-resolution standalone raster visual (300 DPI, razor-sharp typography, zero watermarks or garbled artifacts).',
  'interactive-html': 'Structured interactive web / LMS module spec (clear section IDs, interactive checkpoints, semantic accessibility headings).',
  'markdown-docx': 'Clean structured document ready for Word / Google Docs / Markdown import (hierarchical headings, tables, reproducible lists).',
};

export function getConditionalResourceSection(config: PromptConfig): string {
  switch (config.resourceType) {
    case 'scientific-diagram':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: SCIENTIFIC VISUAL DIAGRAM',
        '- Structure: Create a high-precision central scientific illustration or cross-section with a clean title header and an explicit legend/key.',
        '- Labeling Rules: Use straight non-crossing leader lines pointing to exact anatomical, chemical, or physical structures. Spell every scientific term with 100% accuracy.',
        '- Process Flow: Where cycles or mechanisms occur, use numbered directional arrows (1 -> 2 -> 3) with concise 1-line mechanism captions.',
        '- Accuracy Guardrail: Maintain scientifically accurate proportions, directional polarity, and scale indicators; avoid fictional or purely decorative elements.',
      ].join('\n');

    case 'sketchnote':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: SKETCHNOTE STUDY MAP',
        '- Layout Architecture: Organize the page into 4–6 visual zones connected by hand-drawn arrows, banners, and numbered signposts.',
        '- Dual Coding: Pair every core concept with a simple, memorable hand-drawn metaphor icon and a maximum of 12–18 words per note block.',
        '- Hierarchy: Use 3 clear visual lettering tiers (Banner Title > Section Ribbons > Key Takeaway Callouts) and a bottom "Big Idea Summary" strip.',
      ].join('\n');

    case 'mind-map':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: RADIAL MIND MAP',
        '- Central Node: Place the main topic inside a distinct, memorable central visual anchor.',
        '- Branch Hierarchy: Radiate 4–6 color-coded primary branches representing main subtopics, subdividing into 2–3 secondary keyword twigs each.',
        '- Cognitive Clarity: Keep node labels concise (1–4 words per branch), use organic tapered connectors, and leave whitespace for student annotations.',
      ].join('\n');

    case 'doodle-notes':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: INTERACTIVE DOODLE NOTES',
        '- Student Engagement: Design structured fill-in-the-blank callout boxes, open-outline headings for coloring, and visual cue prompts ("Circle", "Label", "Connect").',
        '- Ink Discipline: Keep interior shapes unshaded or very lightly tinted so learners can write, highlight, and shade without obscuring printed text.',
        '- Memory Anchors: Include a dedicated "Vocabulary Sketch Box" and a 3-point "Check Your Understanding" margin panel.',
      ].join('\n');

    case 'infographic':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: EDUCATIONAL INFOGRAPHIC',
        '- Information Flow: Top-to-bottom visual narrative: Hook Title -> Core Concept Overview -> Visual Comparison / Data Panel -> Real-World Application -> Key Takeaways.',
        '- Data Integrity: Present verified quantitative facts, units of measurement, and clean comparison charts or timelines.',
        '- Scannability: Limit paragraph blocks to 35 words max; prioritize visual contrast, numbered steps, and clean negative space.',
      ].join('\n');

    case 'worksheet':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: SCAFFOLDED STUDENT WORKSHEET',
        '- Student Header: Include Name, Date, Class/Period, and Student-Friendly "I Can..." objective strip on Page 1.',
        '- Scaffolded Progression: Organize into 3 tiers: Part A (Warm-Up & Vocabulary Match), Part B (Guided Practice / Diagram Labeling), Part C (Independent Application & Short Constructed Response).',
        '- Print Usability: Provide generous lined writing areas, clear point values per section, and uncluttered page breaks.',
      ].join('\n');

    case 'flashcard':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: PRINT-READY FLASHCARD DECK',
        '- Card Matrix: Format as a uniform cut-ready grid (e.g., 6 or 8 cards per page) with thin dashed crop guides.',
        '- Front Side: Bold term, formula, or visual diagram prompt plus category index number.',
        '- Back Side: Clear grade-appropriate definition, concrete example, memory hook/mnemonic, and misconception warning.',
      ].join('\n');

    case 'quiz':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: FORMATIVE & DIAGNOSTIC QUIZ',
        '- Bloom Taxonomy Balance: Distribute items across Recall (30%), Conceptual Understanding (40%), and Application/Analysis (30%).',
        '- Question Variety: Combine well-crafted multiple-choice questions (with plausible, non-tricky distractors), visual data interpretation, and 1–2 short-answer prompts.',
        '- Fairness & Clarity: Ensure stems are positively phrased, free of ambiguity, and explicitly aligned to the stated learning objectives.',
      ].join('\n');

    case 'science-game':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: CLASSROOM SCIENCE GAME KIT',
        '- Game Components: Specify printable board/cards/tokens, player count (2–6 students), estimated play duration (15–30 minutes), and setup instructions.',
        '- Core Mechanics: Define turn sequence, scientific challenge cards, collaboration or win condition, and built-in self-checking rules.',
        '- Classroom Management: Include quick-reference rules card and differentiated challenge tiers so mixed-ability groups can play seamlessly.',
      ].join('\n');

    case 'stem-activity':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: HANDS-ON STEM / INQUIRY ACTIVITY',
        '- Inquiry Arc: Essential Question -> Hypothesis/Prediction -> Safe Classroom Materials List -> Step-by-Step Procedure -> Data Collection Table -> Analysis & Reflection.',
        '- Safety First: Include a clear Lab & Materials Safety Notice appropriate for the stated student age group.',
        '- Engineering / Scientific Method: Integrate measurable variables, iteration prompts, and real-world STEM career connections.',
      ].join('\n');

    case 'assessment':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: SUMMATIVE ASSESSMENT & RUBRIC',
        '- Performance Task: Design an authentic Claim-Evidence-Reasoning (CER) or multi-part unit assessment tied directly to curriculum standards.',
        '- Analytic Rubric: Provide a 4-level scoring rubric (Exceeding / Proficient / Developing / Beginning) with observable criteria per learning objective.',
        '- Accommodation Notes: Include timing guidance and accessible formatting options without lowering conceptual standards.',
      ].join('\n');

    case 'poster':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: CLASSROOM ANCHOR POSTER',
        '- Distance Legibility: Primary headline readable from 3+ meters away; clean visual hierarchy with 1 dominant focal illustration and 3–5 concise takeaway zones.',
        '- Classroom Utility: Anchor essential formulas, process steps, or vocabulary definitions so students can reference the wall poster during independent work.',
        '- Border & Bleed: Maintain clean outer framing with balanced margins suitable for standard school laminating and poster printing.',
      ].join('\n');

    case 'interactive-book':
      return [
        '### CONDITIONAL MODULE SPECIFICATION: INTERACTIVE ILLUSTRATED BOOK',
        '- Chapter Arc: Structure across the requested page count with Cover Page, Visual Concept Spreads, "Pause & Think" interactive checkpoints, Mini-Glossary, and Final Synthesis Challenge.',
        '- Pacing: Alternate narrative explanation with visual diagrams and active student reflection prompts on every spread.',
        '- Continuity: Maintain consistent character/visual style, page numbering, and vocabulary threading across all pages.',
      ].join('\n');
  }
}

export function buildQualityChecklist(config: PromptConfig): QualityChecklistItem[] {
  const items: QualityChecklistItem[] = [
    {
      id: 'qc-scientific',
      label: `Verify scientific terminology, units, and conceptual accuracy for "${config.topic}" (${config.subject}).`,
      category: 'scientific',
      required: true,
    },
    {
      id: 'qc-pedagogical',
      label: `Confirm reading level, scaffolding, and objectives match ${config.gradeLevel} (${config.studentAge}) and ${config.curriculum}.`,
      category: 'pedagogical',
      required: true,
    },
    {
      id: 'qc-accessibility',
      label: `Check visual legibility, contrast ratio, spelling in ${config.contentLanguage}, and ${config.pageDimension} ${config.orientation} print margins.`,
      category: 'accessibility',
      required: true,
    },
    {
      id: 'qc-commercial',
      label: 'Complete human scientific & pedagogical sign-off before commercial distribution or publishing.',
      category: 'commercial',
      required: true,
    },
  ];

  if (config.includeAnswerKey) {
    items.splice(2, 0, {
      id: 'qc-separation',
      label: 'Confirm Teacher Answer Key is strictly isolated in a separate file/section from Student Pages.',
      category: 'separation',
      required: true,
    });
  }

  return items;
}

export function generateDeterministicPrompt(config: PromptConfig): string {
  const objectivesList = config.learningObjectives
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => `${index + 1}. ${line.replace(/^[-*•\d.)\s]+/, '')}`)
    .join('\n');

  const deliverableSections: string[] = [
    `1. STUDENT-FACING RESOURCE (${config.pageCount} ${config.pageCount === 1 ? 'page' : 'pages'}): Complete original ${config.resourceType.replace(/-/g, ' ')} content strictly free of teacher answers or grading keys.`,
  ];

  if (config.includeTeacherGuide) {
    deliverableSections.push(
      '2. TEACHER IMPLEMENTATION GUIDE (Separate Appendix): Pacing estimate, prerequisite knowledge, differentiation tips, common student misconceptions, and discussion prompts.'
    );
  }

  if (config.includeAnswerKey) {
    deliverableSections.push(
      `${deliverableSections.length + 1}. TEACHER ANSWER KEY & RUBRIC (STRICTLY SEPARATE DOCUMENT / SECTION): Provide complete model answers, step-by-step explanations, and scoring criteria clearly separated under a "TEACHER ONLY — DO NOT DISTRIBUTE WITH STUDENT PAGES" header.`
    );
  }

  const brandingBlock = config.branding.trim()
    ? `Publisher / Institutional Branding: "${config.branding.trim()}" — place discreetly in the page footer along with page numbering ("Page X of ${config.pageCount}") and copyright line.`
    : 'Branding: Neutral unbranded classroom footer with clean page numbering only.';

  const additionalBlock = config.additionalInstructions.trim()
    ? config.additionalInstructions.trim()
    : 'None — follow standard educational publishing clarity and print-readiness conventions.';

  const sections = [
    `# TEACHLORA EDUCATIONAL RESOURCE PRODUCTION PROMPT`,
    '',
    '## 1. ROLE & EDITORIAL MANDATE',
    `Act as a senior educational curriculum designer, subject-matter specialist in ${config.subject}, and academic graphic illustrator.`,
    `Create an original, publication-grade ${config.resourceType.replace(/-/g, ' ')} on the topic "${config.topic}" written strictly in ${config.contentLanguage}.`,
    'Ensure all facts, labels, formulas, and explanations are 100% original and scientifically accurate.',
    '',
    '## 2. CURRICULUM & AUDIENCE PROFILE',
    `- Subject: ${config.subject}`,
    `- Topic: ${config.topic}`,
    `- Resource Format: ${config.resourceType}`,
    `- Curriculum Alignment: ${config.curriculum}`,
    `- Target Grade Level: ${config.gradeLevel}`,
    `- Student Age Range: ${config.studentAge}`,
    `- Content Language: ${config.contentLanguage}`,
    `- Explanation Complexity: ${COMPLEXITY_DIRECTIVES[config.complexity]}`,
    '',
    '## 3. MEASURABLE LEARNING OBJECTIVES',
    objectivesList || '1. Demonstrate conceptual mastery of the core topic.',
    '',
    '## 4. VISUAL STYLE, PALETTE & PAGE ARCHITECTURE',
    `- Visual Style: ${VISUAL_STYLE_DIRECTIVES[config.visualStyle]}`,
    `- Color Palette: ${COLOR_PALETTE_DIRECTIVES[config.colorPalette]}`,
    `- Page Geometry: ${config.pageDimension} (${config.orientation.toUpperCase()} orientation), ${config.pageCount} ${config.pageCount === 1 ? 'page' : 'pages'}.`,
    `- Export Target: ${EXPORT_FORMAT_DIRECTIVES[config.exportFormat]}`,
    `- ${brandingBlock}`,
    '',
    getConditionalResourceSection(config),
    '',
    '## 5. DELIVERABLE SEPARATION & STRUCTURE',
    ...deliverableSections,
    '',
    '## 6. ADDITIONAL CONSTRAINTS & TEACHER INSTRUCTIONS',
    additionalBlock,
    '',
    '## 7. MANDATORY QUALITY & PUBLISHING SAFEGUARDS',
    '- Do not include watermarks, placeholder Latin text, garbled labels, or unverified factual claims.',
    '- Keep student-facing worksheets/assessments strictly separate from teacher answer keys and grading notes.',
    '- Flag any diagram labels, formulas, or cultural adaptations that require human scientific and pedagogical review prior to commercial release.',
  ];

  return sections.join('\n');
}

export function estimatePromptMetrics(promptText: string): {
  characters: number;
  words: number;
  estimatedTokens: number;
} {
  const characters = promptText.length;
  const words = promptText.trim() ? promptText.trim().split(/\s+/).length : 0;
  const estimatedTokens = Math.max(1, Math.ceil(characters / 4));
  return { characters, words, estimatedTokens };
}
