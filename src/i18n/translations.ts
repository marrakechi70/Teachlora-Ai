import type { NavSection, ResourceType, UILocale, VisualStyle } from '../types/teachlora';

export interface TranslationDictionary {
  brandShort: string;
  brandSubtitle: string;
  nav: Record<NavSection, string>;
  header: {
    modeMock: string;
    modeGemini: string;
    modeHybrid: string;
    modeLive: string;
    reset: string;
    copyPrompt: string;
    copied: string;
    darkMode: string;
    lightMode: string;
    language: string;
  };
  modules: Record<ResourceType, { label: string; shortDesc: string }>;
  visualStyles: Record<VisualStyle, string>;
  generator: {
    heading: string;
    subheading: string;
    moduleStripTitle: string;
    tabCore: string;
    tabVisual: string;
    tabPedagogy: string;
    subject: string;
    topic: string;
    resourceType: string;
    curriculum: string;
    gradeLevel: string;
    studentAge: string;
    contentLanguage: string;
    visualStyle: string;
    colorPalette: string;
    pageDimension: string;
    orientation: string;
    portrait: string;
    landscape: string;
    complexity: string;
    learningObjectives: string;
    pageCount: string;
    teacherGuide: string;
    answerKey: string;
    answerKeyNote: string;
    branding: string;
    exportFormat: string;
    additionalInstructions: string;
    livePreviewTitle: string;
    manualEdit: string;
    restoreAuto: string;
    saveFavorite: string;
    savedFavorite: string;
    exportTxt: string;
    exportJson: string;
    duplicateDetected: string;
    uniquePrompt: string;
    words: string;
    tokensEst: string;
    qualityGateTitle: string;
    qualityGateNotice: string;
    runProvider: string;
    openExternalTools: string;
    assignProject: string;
  };
  templates: {
    heading: string;
    subheading: string;
    searchPlaceholder: string;
    allCount: string;
    importJson: string;
    exportCatalog: string;
    loadIntoWorkspace: string;
    inspectChecklist: string;
    previewEdit: string;
    tabOverview: string;
    tabPromptPreview: string;
    tabQuickEdit: string;
    saveTemplateEdits: string;
    editsSaved: string;
    exportSingleTxt: string;
    exportSingleJson: string;
    allGrades: string;
    allResourceTypes: string;
    categories: {
      all: string;
      'scientific-diagrams': string;
      'science-activities': string;
      'science-quizzes': string;
      'educational-games': string;
      'science-assessments': string;
      custom: string;
    };
    noResults: string;
  };
  builder: {
    heading: string;
    subheading: string;
    templateTitle: string;
    templateId: string;
    saveTemplate: string;
    customSaved: string;
    exportCustom: string;
  };
  batch: {
    heading: string;
    subheading: string;
    loadSampleCsv: string;
    uploadCsv: string;
    generateBatch: string;
    exportJson: string;
    exportTxt: string;
    rowsParsed: string;
    duplicatesFlagged: string;
    validRows: string;
  };
  favorites: {
    heading: string;
    subheading: string;
    emptyTitle: string;
    emptyDesc: string;
    openGenerator: string;
  };
  projects: {
    heading: string;
    subheading: string;
    newProject: string;
    createProject: string;
    scientificReview: string;
    pedagogicalReview: string;
    answerKeyCheck: string;
    readyToPublish: string;
    reviewPending: string;
  };
  history: {
    heading: string;
    subheading: string;
    clearHistory: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  providers: {
    heading: string;
    subheading: string;
    mockModeTitle: string;
    mockModeDesc: string;
    costApprovalLabel: string;
    monthlyBudgetLabel: string;
    serverStatus: string;
    configured: string;
    notConfigured: string;
    copyAndOpen: string;
    testConnection: string;
    testingConnection: string;
    connectionMatrixTitle: string;
    geminiQuotaTitle: string;
    geminiQuotaToggle: string;
    commercialGateTitle: string;
    commercialGateBlocked: string;
    commercialGateReady: string;
    cloudRoadmapTitle: string;
    cloudRoadmapDesc: string;
  };
  usage: {
    heading: string;
    subheading: string;
    freePrompts: string;
    liveApiCalls: string;
    estimatedSpend: string;
    budgetRemaining: string;
    recentLedger: string;
    noLogs: string;
  };
  approvalModal: {
    title: string;
    body: string;
    cancel: string;
    approve: string;
  };
}

export const TRANSLATIONS: Record<UILocale, TranslationDictionary> = {
  en: {
    brandShort: 'Teachlora',
    brandSubtitle: 'AI Prompt Generator Ultimate 2027',
    nav: {
      generator: 'Prompt Workspace',
      templates: 'Template Catalog (500)',
      builder: 'Template Builder',
      batch: 'Batch Production',
      favorites: 'Favorites',
      projects: 'Projects',
      history: 'History',
      providers: 'Provider Settings',
      usage: 'Usage & Budget',
    },
    header: {
      modeMock: 'MOCK ($0.00)',
      modeGemini: 'GEMINI (Free Quota)',
      modeHybrid: 'HYBRID',
      modeLive: 'Hybrid Provider Mode',
      reset: 'Reset',
      copyPrompt: 'Copy Prompt',
      copied: 'Copied',
      darkMode: 'Dark mode',
      lightMode: 'Light mode',
      language: 'Language',
    },
    modules: {
      'scientific-diagram': {
        label: 'Scientific Visual Diagram',
        shortDesc: 'Labeled cross-sections, cycles, and callout schematics',
      },
      sketchnote: {
        label: 'Sketchnote',
        shortDesc: 'Visual hand-drawn study maps with hierarchy and icons',
      },
      'mind-map': {
        label: 'Mind Map',
        shortDesc: 'Radial concept trees linking core ideas and sub-branches',
      },
      'doodle-notes': {
        label: 'Doodle Notes',
        shortDesc: 'Interactive fill-in visual notes with coloring cues',
      },
      infographic: {
        label: 'Educational Infographic',
        shortDesc: 'Data-driven instructional layouts and visual comparisons',
      },
      worksheet: {
        label: 'Worksheet',
        shortDesc: 'Scaffolded practice sheets with separate teacher answer key',
      },
      flashcard: {
        label: 'Flashcards',
        shortDesc: 'Print-ready front/back recall decks with spaced cues',
      },
      quiz: {
        label: 'Quiz',
        shortDesc: 'Formative & diagnostic checks aligned to Bloom taxonomy',
      },
      'science-game': {
        label: 'Science Game',
        shortDesc: 'Classroom card, board, bingo, and sorting play kits',
      },
      'stem-activity': {
        label: 'STEM Activity',
        shortDesc: 'Hands-on inquiry labs and engineering design challenges',
      },
      assessment: {
        label: 'Assessment',
        shortDesc: 'Summative rubrics, CER prompts, and performance tasks',
      },
      poster: {
        label: 'Educational Poster',
        shortDesc: 'Classroom anchor charts and high-legibility wall visuals',
      },
      'interactive-book': {
        label: 'Interactive Book',
        shortDesc: 'Multi-page illustrated chapters with reflection stops',
      },
    },
    visualStyles: {
      'colorful-sketchnote': 'Colorful Hand-Drawn Sketchnotes',
      'pastel-doodle': 'Pastel Doodle Notes',
      'handwritten-notes': 'Handwritten Study Notes',
      watercolor: 'Botanical & Educational Watercolor',
      'vector-infographic': 'Clean Vector Infographic',
      'comic-book': 'Educational Comic Book',
      'realistic-scientific': 'Realistic Scientific Diagram',
      '3d-educational': '3D Educational Illustration',
      'printable-bw-worksheet': 'Printable Black-and-White Worksheet',
    },
    generator: {
      heading: 'Prompt Generator Workspace',
      subheading: 'Configure pedagogical, visual, and print specifications. The deterministic prompt updates instantly at $0 API cost.',
      moduleStripTitle: 'Core Resource Modules',
      tabCore: 'Core Details',
      tabVisual: 'Visual & Layout',
      tabPedagogy: 'Pedagogy & Export',
      subject: 'Subject',
      topic: 'Topic / Unit Title',
      resourceType: 'Educational Resource Type',
      curriculum: 'Curriculum Standard',
      gradeLevel: 'Grade Level',
      studentAge: 'Student Age Range',
      contentLanguage: 'Resource Content Language',
      visualStyle: 'Visual Style',
      colorPalette: 'Color Palette',
      pageDimension: 'Page Dimensions',
      orientation: 'Orientation',
      portrait: 'Portrait',
      landscape: 'Landscape',
      complexity: 'Explanation Complexity',
      learningObjectives: 'Learning Objectives (one per line)',
      pageCount: 'Number of Pages',
      teacherGuide: 'Include Teacher Implementation Guide',
      answerKey: 'Generate Separate Teacher Answer Key',
      answerKeyNote: 'Safeguard active: Student pages and Teacher Answer Key are strictly separated into distinct deliverables.',
      branding: 'School / Publisher Branding',
      exportFormat: 'Target Export Format',
      additionalInstructions: 'Additional Instructions & Constraints',
      livePreviewTitle: 'Live Deterministic Prompt',
      manualEdit: 'Manual Edit',
      restoreAuto: 'Restore Live Engine',
      saveFavorite: 'Save Favorite',
      savedFavorite: 'Saved',
      exportTxt: 'Export TXT',
      exportJson: 'Export JSON',
      duplicateDetected: 'Similar prompt found in library',
      uniquePrompt: 'Unique fingerprint',
      words: 'words',
      tokensEst: 'est. tokens',
      qualityGateTitle: 'Pre-Publication Quality Gate',
      qualityGateNotice: 'Scientific accuracy and pedagogical review are required before commercial publishing.',
      runProvider: 'Run with Provider',
      openExternalTools: 'External AI Tools',
      assignProject: 'Assign to Project',
    },
    templates: {
      heading: 'Educational Template Marketplace',
      subheading: 'Browse, filter, import, or export 500 structured educational prompt templates with quality checklists.',
      searchPlaceholder: 'Search by ID, subject, topic, or grade...',
      allCount: 'templates',
      importJson: 'Import JSON Catalog',
      exportCatalog: 'Export JSON',
      loadIntoWorkspace: 'Use in Workspace',
      inspectChecklist: 'Checklist',
      previewEdit: 'Preview & Edit',
      tabOverview: 'Overview & Checklist',
      tabPromptPreview: 'Live Prompt Preview',
      tabQuickEdit: 'Quick Edit Template',
      saveTemplateEdits: 'Save Edits Locally',
      editsSaved: 'Saved to local catalog',
      exportSingleTxt: 'Export TXT',
      exportSingleJson: 'Export JSON',
      allGrades: 'All Grades',
      allResourceTypes: 'All Resource Types',
      categories: {
        all: 'All Templates',
        'scientific-diagrams': 'Scientific Diagrams (200)',
        'science-activities': 'Science Activities (150)',
        'science-quizzes': 'Science Quizzes (50)',
        'educational-games': 'Educational Games (50)',
        'science-assessments': 'Science Assessments (50)',
        custom: 'My Custom',
      },
      noResults: 'No templates match your filter criteria.',
    },
    builder: {
      heading: 'Custom Template Builder',
      subheading: 'Author reusable, Zod-validated educational prompt templates and add them to your local catalog.',
      templateTitle: 'Template Display Title',
      templateId: 'Unique Template ID',
      saveTemplate: 'Save Custom Template',
      customSaved: 'Custom template saved to catalog.',
      exportCustom: 'Export Custom Templates',
    },
    batch: {
      heading: 'Batch Prompt Production',
      subheading: 'Import or paste CSV curriculum lists to construct validated prompts in bulk with automatic duplicate detection.',
      loadSampleCsv: 'Load Sample CSV',
      uploadCsv: 'Upload CSV File',
      generateBatch: 'Build Batch Prompts',
      exportJson: 'Export Batch JSON',
      exportTxt: 'Export Batch TXT',
      rowsParsed: 'Rows Parsed',
      duplicatesFlagged: 'Duplicates Flagged',
      validRows: 'Valid Rows',
    },
    favorites: {
      heading: 'Saved Favorites',
      subheading: 'Pinned prompts and curated curriculum configurations stored locally in your browser.',
      emptyTitle: 'No saved favorites yet',
      emptyDesc: 'Click Save Favorite in the Prompt Generator Workspace to bookmark high-performing prompts.',
      openGenerator: 'Open Workspace',
    },
    projects: {
      heading: 'Curriculum Projects & Review Sign-Off',
      subheading: 'Group prompts into publishing units and track required scientific and pedagogical reviews.',
      newProject: 'New Project',
      createProject: 'Create Project',
      scientificReview: 'Scientific Accuracy Review',
      pedagogicalReview: 'Pedagogical Alignment Review',
      answerKeyCheck: 'Teacher Answer Key Separated',
      readyToPublish: 'Ready for Commercial Release',
      reviewPending: 'Review Required Before Publishing',
    },
    history: {
      heading: 'Generation History',
      subheading: 'Chronological ledger of copied, exported, batched, and executed prompts with fingerprint hashes.',
      clearHistory: 'Clear History',
      emptyTitle: 'No prompt history recorded yet',
      emptyDesc: 'Copy, export, or save prompts from the workspace to build your reusable production log.',
    },
    providers: {
      heading: 'AI Provider Adapters & Cloud Blueprint',
      subheading: 'Prompt generation is 100% free locally. Optional server-side adapters never expose secret keys or incur unapproved costs.',
      mockModeTitle: 'Default Mock Mode (Zero Paid API Cost)',
      mockModeDesc: 'Builds complete, copy-ready educational prompts locally using the deterministic TypeScript engine.',
      costApprovalLabel: 'Require explicit confirmation dialog before any paid live API call',
      monthlyBudgetLabel: 'Monthly Soft Budget Ceiling (USD)',
      serverStatus: 'Server Adapter Status',
      configured: 'Server Configured',
      notConfigured: 'Not Configured (Use Copy & External Tool)',
      copyAndOpen: 'Copy Current Prompt & Open Tool',
      testConnection: 'Verify Connection',
      testingConnection: 'Verifying...',
      connectionMatrixTitle: 'Explicit Connection Modes (MOCK · GEMINI · HYBRID)',
      geminiQuotaTitle: 'Gemini Free-Tier Quota Enforcement',
      geminiQuotaToggle: 'Enforce strict free-tier Gemini quota (10 req/min · 50 req/day)',
      commercialGateTitle: 'Commercial Multi-Tenant Production Gate (Supabase Auth + RLS)',
      commercialGateBlocked: 'Locked in Zero-Cost Local Dev: Supabase is optional locally, and Auth + verified RLS policies are required before commercial multi-tenant activation.',
      commercialGateReady: 'Supabase Auth and verified RLS policies detected — eligible for commercial multi-tenant production.',
      cloudRoadmapTitle: 'Optional Cloud Integration Phase (Supabase / PostgreSQL / RLS)',
      cloudRoadmapDesc: 'Standalone local development runs on localStorage at $0.00 with zero required external keys. Deploy the included PostgreSQL Row-Level Security schema when launching commercial multi-tenant workspaces.',
    },
    usage: {
      heading: 'Usage & Budget Dashboard',
      subheading: 'Monitor local prompt volume, optional server API usage, and stay safely inside your $0–$25/month budget.',
      freePrompts: 'Local Prompts Built',
      liveApiCalls: 'Live API Executions',
      estimatedSpend: 'Estimated Spend (MTD)',
      budgetRemaining: 'Monthly Budget Remaining',
      recentLedger: 'Activity & Cost Ledger',
      noLogs: 'No execution activity recorded yet. Deterministic prompt crafting costs $0.00.',
    },
    approvalModal: {
      title: 'Confirm Live AI Provider Request',
      body: 'You are about to send the current prompt to a configured server-side AI provider. Review the estimated token count and confirm you approve any associated API usage.',
      cancel: 'Stay in Free Mode',
      approve: 'Approve & Execute',
    },
  },
  fr: {
    brandShort: 'Teachlora',
    brandSubtitle: 'Générateur de Prompts IA Ultimate 2027',
    nav: {
      generator: 'Atelier de Prompts',
      templates: 'Catalogue (500 Modèles)',
      builder: 'Créateur de Modèles',
      batch: 'Production par Lot',
      favorites: 'Favoris',
      projects: 'Projets',
      history: 'Historique',
      providers: 'Fournisseurs IA',
      usage: 'Usage & Budget',
    },
    header: {
      modeMock: 'MOCK (0,00 $)',
      modeGemini: 'GEMINI (Quota Gratuit)',
      modeHybrid: 'HYBRID',
      modeLive: 'Mode Hybride',
      reset: 'Réinitialiser',
      copyPrompt: 'Copier le prompt',
      copied: 'Copié',
      darkMode: 'Mode sombre',
      lightMode: 'Mode clair',
      language: 'Langue',
    },
    modules: {
      'scientific-diagram': {
        label: 'Schéma Scientifique',
        shortDesc: 'Coupes légendées, cycles et diagrammes annotés',
      },
      sketchnote: {
        label: 'Sketchnote',
        shortDesc: 'Notes visuelles dessinées à la main avec hiérarchie claire',
      },
      'mind-map': {
        label: 'Carte Mentale',
        shortDesc: 'Arborescence radiale reliant concepts clés et branches',
      },
      'doodle-notes': {
        label: 'Doodle Notes',
        shortDesc: 'Fiches visuelles à compléter avec repères graphiques',
      },
      infographic: {
        label: 'Infographie Éducative',
        shortDesc: 'Synthèses visuelles structurées et comparaisons de données',
      },
      worksheet: {
        label: 'Fiche d’Exercices',
        shortDesc: 'Exercices progressifs avec corrigé enseignant séparé',
      },
      flashcard: {
        label: 'Cartes Mémoire',
        shortDesc: 'Cartes recto-verso prêtes à imprimer pour la révision',
      },
      quiz: {
        label: 'Quiz',
        shortDesc: 'Évaluations formatives alignées sur la taxonomie de Bloom',
      },
      'science-game': {
        label: 'Jeu Scientifique',
        shortDesc: 'Jeux de cartes, plateau, bingo et tri pour la classe',
      },
      'stem-activity': {
        label: 'Activité STEM',
        shortDesc: 'Expériences pratiques et défis d’ingénierie',
      },
      assessment: {
        label: 'Évaluation',
        shortDesc: 'Bilans sommatifs, grilles critériées et tâches complexes',
      },
      poster: {
        label: 'Affiche Éducative',
        shortDesc: 'Affiches murales haute lisibilité pour la salle de classe',
      },
      'interactive-book': {
        label: 'Livre Interactif',
        shortDesc: 'Chapitres illustrés avec points de réflexion guidés',
      },
    },
    visualStyles: {
      'colorful-sketchnote': 'Sketchnotes colorés dessinés à la main',
      'pastel-doodle': 'Doodle notes aux tons pastel',
      'handwritten-notes': 'Notes manuscrites de révision',
      watercolor: 'Aquarelle botanique et pédagogique',
      'vector-infographic': 'Infographie vectorielle épurée',
      'comic-book': 'Bande dessinée éducative',
      'realistic-scientific': 'Schéma scientifique réaliste',
      '3d-educational': 'Illustration éducative 3D',
      'printable-bw-worksheet': 'Fiche imprimable noir et blanc',
    },
    generator: {
      heading: 'Atelier de Génération de Prompts',
      subheading: 'Configurez vos critères pédagogiques et visuels. Le prompt déterministe se met à jour instantanément sans frais API.',
      moduleStripTitle: 'Modules Éducatifs Principaux',
      tabCore: 'Base Pédagogique',
      tabVisual: 'Visuel & Format',
      tabPedagogy: 'Pédagogie & Export',
      subject: 'Matière',
      topic: 'Thème / Chapitre',
      resourceType: 'Type de ressource éducative',
      curriculum: 'Programme scolaire',
      gradeLevel: 'Niveau scolaire',
      studentAge: 'Âge des élèves',
      contentLanguage: 'Langue du contenu généré',
      visualStyle: 'Style visuel',
      colorPalette: 'Palette de couleurs',
      pageDimension: 'Format de page',
      orientation: 'Orientation',
      portrait: 'Portrait',
      landscape: 'Paysage',
      complexity: 'Niveau de complexité',
      learningObjectives: 'Objectifs d’apprentissage (un par ligne)',
      pageCount: 'Nombre de pages',
      teacherGuide: 'Inclure un guide pédagogique enseignant',
      answerKey: 'Générer un corrigé enseignant séparé',
      answerKeyNote: 'Protection active : les fiches élèves et le corrigé enseignant sont strictement séparés.',
      branding: 'Marque / Établissement / Éditeur',
      exportFormat: 'Format d’export cible',
      additionalInstructions: 'Instructions complémentaires',
      livePreviewTitle: 'Aperçu du Prompt en Direct',
      manualEdit: 'Édition manuelle',
      restoreAuto: 'Rétablir le moteur',
      saveFavorite: 'Ajouter aux favoris',
      savedFavorite: 'Enregistré',
      exportTxt: 'Exporter TXT',
      exportJson: 'Exporter JSON',
      duplicateDetected: 'Prompt similaire détecté',
      uniquePrompt: 'Empreinte unique',
      words: 'mots',
      tokensEst: 'jetons est.',
      qualityGateTitle: 'Contrôle Qualité Pré-Publication',
      qualityGateNotice: 'Une relecture scientifique et pédagogique est requise avant toute publication commerciale.',
      runProvider: 'Exécuter via fournisseur',
      openExternalTools: 'Outils IA Externes',
      assignProject: 'Associer au projet',
    },
    templates: {
      heading: 'Bibliothèque de 500 Modèles Éducatifs',
      subheading: 'Parcourez, filtrez, importez ou exportez 500 modèles structurés avec grilles de contrôle qualité.',
      searchPlaceholder: 'Rechercher par ID, matière, thème ou niveau...',
      allCount: 'modèles',
      importJson: 'Importer un catalogue JSON',
      exportCatalog: 'Exporter JSON',
      loadIntoWorkspace: 'Utiliser dans l’atelier',
      inspectChecklist: 'Contrôle qualité',
      previewEdit: 'Aperçu & Édition',
      tabOverview: 'Aperçu & Qualité',
      tabPromptPreview: 'Prompt en Direct',
      tabQuickEdit: 'Édition Rapide',
      saveTemplateEdits: 'Enregistrer localement',
      editsSaved: 'Enregistré dans le catalogue',
      exportSingleTxt: 'Exporter TXT',
      exportSingleJson: 'Exporter JSON',
      allGrades: 'Tous les niveaux',
      allResourceTypes: 'Tous les types',
      categories: {
        all: 'Tous les modèles',
        'scientific-diagrams': 'Schémas Scientifiques (200)',
        'science-activities': 'Activités Sciences (150)',
        'science-quizzes': 'Quiz Sciences (50)',
        'educational-games': 'Jeux Éducatifs (50)',
        'science-assessments': 'Évaluations (50)',
        custom: 'Mes modèles',
      },
      noResults: 'Aucun modèle ne correspond à vos filtres.',
    },
    builder: {
      heading: 'Créateur de Modèles Personnalisés',
      subheading: 'Créez des modèles validés par Zod et enregistrez-les dans votre catalogue local.',
      templateTitle: 'Titre du modèle',
      templateId: 'Identifiant unique',
      saveTemplate: 'Enregistrer le modèle',
      customSaved: 'Modèle personnalisé ajouté au catalogue.',
      exportCustom: 'Exporter mes modèles',
    },
    batch: {
      heading: 'Production de Prompts par Lot (CSV)',
      subheading: 'Importez un tableau CSV pour générer des séries de prompts avec détection automatique des doublons.',
      loadSampleCsv: 'Charger un CSV d’exemple',
      uploadCsv: 'Importer un fichier CSV',
      generateBatch: 'Générer le lot',
      exportJson: 'Exporter lot JSON',
      exportTxt: 'Exporter lot TXT',
      rowsParsed: 'Lignes analysées',
      duplicatesFlagged: 'Doublons signalés',
      validRows: 'Lignes valides',
    },
    favorites: {
      heading: 'Favoris Enregistrés',
      subheading: 'Vos prompts épinglés et configurations pédagogiques sauvegardés localement.',
      emptyTitle: 'Aucun favori enregistré',
      emptyDesc: 'Cliquez sur Ajouter aux favoris dans l’atelier pour conserver vos meilleurs prompts.',
      openGenerator: 'Ouvrir l’atelier',
    },
    projects: {
      heading: 'Projets & Validation Éditoriale',
      subheading: 'Organisez vos séquences pédagogiques et suivez les validations scientifiques avant publication.',
      newProject: 'Nouveau projet',
      createProject: 'Créer le projet',
      scientificReview: 'Relecture scientifique',
      pedagogicalReview: 'Validation pédagogique',
      answerKeyCheck: 'Corrigé séparé vérifié',
      readyToPublish: 'Prêt pour publication',
      reviewPending: 'Validation requise avant publication',
    },
    history: {
      heading: 'Historique de Génération',
      subheading: 'Journal horodaté de vos prompts copiés, exportés ou générés avec empreinte unique.',
      clearHistory: 'Vider l’historique',
      emptyTitle: 'Aucun historique pour le moment',
      emptyDesc: 'Copiez ou exportez un prompt depuis l’atelier pour alimenter votre journal.',
    },
    providers: {
      heading: 'Adaptateurs IA & Architecture Cloud',
      subheading: 'La construction de prompts est 100 % gratuite en local. Les clés secrètes restent exclusivement côté serveur.',
      mockModeTitle: 'Mode Mock par défaut (0 $ de coût API)',
      mockModeDesc: 'Construit des prompts complets prêts à copier sans déclencher aucun appel payant.',
      costApprovalLabel: 'Exiger une confirmation explicite avant tout appel API payant',
      monthlyBudgetLabel: 'Plafond budgétaire mensuel (USD)',
      serverStatus: 'État des adaptateurs serveur',
      configured: 'Configuré côté serveur',
      notConfigured: 'Non configuré (Copier & Ouvrir outil)',
      copyAndOpen: 'Copier le prompt et ouvrir',
      testConnection: 'Vérifier la connexion',
      testingConnection: 'Vérification...',
      connectionMatrixTitle: 'États de Connexion Explicites (MOCK · GEMINI · HYBRID)',
      geminiQuotaTitle: 'Contrôle du Quota Gratuit Gemini',
      geminiQuotaToggle: 'Appliquer le quota gratuit strict Gemini (10 req/min · 50 req/jour)',
      commercialGateTitle: 'Verrou de Production Commerciale Multi-Locataire (Supabase Auth + RLS)',
      commercialGateBlocked: 'Verrouillé en développement local gratuit : Supabase est optionnel en local et exige Auth + politiques RLS vérifiées avant la mise en production commerciale.',
      commercialGateReady: 'Supabase Auth et politiques RLS vérifiées détectés — prêt pour la production multi-locataire.',
      cloudRoadmapTitle: 'Phase Cloud optionnelle (Supabase / PostgreSQL / RLS)',
      cloudRoadmapDesc: 'Le développement local fonctionne sur localStorage à 0,00 $ sans clé requise. Déployez le schéma RLS PostgreSQL pour le mode commercial multi-locataire.',
    },
    usage: {
      heading: 'Tableau de Bord Usage & Budget',
      subheading: 'Suivez votre volume local gratuit et maîtrisez votre budget mensuel de 0 à 25 $.',
      freePrompts: 'Prompts locaux construits',
      liveApiCalls: 'Appels API exécutés',
      estimatedSpend: 'Dépense estimée (Mois)',
      budgetRemaining: 'Budget mensuel restant',
      recentLedger: 'Journal d’activité et coûts',
      noLogs: 'Aucune exécution enregistrée. La construction déterministe coûte 0,00 $.',
    },
    approvalModal: {
      title: 'Confirmer l’appel au fournisseur IA',
      body: 'Vous êtes sur le point d’envoyer ce prompt à un fournisseur IA côté serveur. Vérifiez l’estimation avant de confirmer.',
      cancel: 'Rester en mode gratuit',
      approve: 'Approuver et exécuter',
    },
  },
  ar: {
    brandShort: 'تيتشلورا',
    brandSubtitle: 'مولّد برومبتات التعليم الذكي 2027',
    nav: {
      generator: 'مساحة توليد البرومبت',
      templates: 'مكتبة القوالب (500)',
      builder: 'منشئ القوالب المخصصة',
      batch: 'الإنتاج الجماعي CSV',
      favorites: 'المفضلة',
      projects: 'المشاريع',
      history: 'السجل',
      providers: 'مزودو الذكاء الاصطناعي',
      usage: 'الاستخدام والميزانية',
    },
    header: {
      modeMock: 'MOCK (0.00$)',
      modeGemini: 'GEMINI (حصة مجانية)',
      modeHybrid: 'HYBRID هجين',
      modeLive: 'الوضع الهجين',
      reset: 'إعادة ضبط',
      copyPrompt: 'نسخ البرومبت',
      copied: 'تم النسخ',
      darkMode: 'الوضع الداكن',
      lightMode: 'الوضع الفاتح',
      language: 'اللغة',
    },
    modules: {
      'scientific-diagram': {
        label: 'مخطط علمي بصري',
        shortDesc: 'رسوم تشريحية ودورات علمية مع تسميات دقيقة',
      },
      sketchnote: {
        label: 'سكيتش نوت بصري',
        shortDesc: 'ملخصات مرسومة يدوياً بتسلسل بصري وأيقونات',
      },
      'mind-map': {
        label: 'خريطة ذهنية',
        shortDesc: 'تفرعات مفاهيمية شعاعية تربط الأفكار الأساسية',
      },
      'doodle-notes': {
        label: 'ملاحظات دودل تفاعلية',
        shortDesc: 'أوراق تدوين بصرية للتلوين والتفاعل الصفي',
      },
      infographic: {
        label: 'إنفوجرافيك تعليمي',
        shortDesc: 'تصميمات منظمة للبيانات والمقارنات العلمية',
      },
      worksheet: {
        label: 'ورقة عمل تدريبية',
        shortDesc: 'تمارين متدرجة مع مفتاح إجابة منفصل للمعلم',
      },
      flashcard: {
        label: 'بطاقات استذكار',
        shortDesc: 'بطاقات بوجهين جاهزة للطباعة والمراجعة المتباعدة',
      },
      quiz: {
        label: 'اختبار قصير',
        shortDesc: 'أسئلة تقويمية وفق مستويات تصنيف بلوم',
      },
      'science-game': {
        label: 'لعبة علمية تعليمية',
        shortDesc: 'بطاقات ولعبة لوحية وبينغو علمي للصف',
      },
      'stem-activity': {
        label: 'نشاط STEM عملي',
        shortDesc: 'تجارب استقصائية وتحديات تصميم هندسي',
      },
      assessment: {
        label: 'تقييم شامل',
        shortDesc: 'اختبارات ختامية وسلالم تقدير ومهام أدائية',
      },
      poster: {
        label: 'ملصق تعليمي جداري',
        shortDesc: 'ملصقات صفية عالية الوضوح للمفاهيم المحورية',
      },
      'interactive-book': {
        label: 'كتاب تفاعلي مصور',
        shortDesc: 'فصول متعددة الصفحات مع محطات تأمل وتطبيق',
      },
    },
    visualStyles: {
      'colorful-sketchnote': 'سكيتش نوت ملون مرسوم يدوياً',
      'pastel-doodle': 'ملاحظات دودل بألوان باستيل ناعمة',
      'handwritten-notes': 'ملاحظات دراسية بخط اليد',
      watercolor: 'رسوم ألوان مائية علمية وتربوية',
      'vector-infographic': 'إنفوجرافيك متجهي احترافي نظيف',
      'comic-book': 'قصة مصورة تعليمية',
      'realistic-scientific': 'مخطط علمي واقعي دقيق',
      '3d-educational': 'رسوم تعليمية ثلاثية الأبعاد',
      'printable-bw-worksheet': 'ورقة عمل أبيض وأسود للطباعة',
    },
    generator: {
      heading: 'مساحة توليد البرومبت التعليمي',
      subheading: 'اضبط المعايير التربوية والبصرية والطباعية. يتحدث البرومبت فورياً عبر المحرك الحتمي بتكلفة 0 دولار.',
      moduleStripTitle: 'الوحدات التعليمية الأساسية',
      tabCore: 'البيانات الأساسية',
      tabVisual: 'الأسلوب والتخطيط',
      tabPedagogy: 'التربية والتصدير',
      subject: 'المادة الدراسية',
      topic: 'عنوان الدرس / الموضوع',
      resourceType: 'نوع المورد التعليمي',
      curriculum: 'المنهج الدراسي',
      gradeLevel: 'المستوى الدراسي',
      studentAge: 'الفئة العمرية للطلاب',
      contentLanguage: 'لغة المورد التعليمي',
      visualStyle: 'الأسلوب البصري',
      colorPalette: 'لوحة الألوان',
      pageDimension: 'أبعاد الصفحة',
      orientation: 'الاتجاه',
      portrait: 'عمودي',
      landscape: 'أفقي',
      complexity: 'مستوى التبسيط والتعقيد',
      learningObjectives: 'أهداف التعلم (هدف في كل سطر)',
      pageCount: 'عدد الصفحات',
      teacherGuide: 'تضمين دليل المعلم التطبيقي',
      answerKey: 'توليد مفتاح إجابة منفصل للمعلم',
      answerKeyNote: 'ضمان الجودة مفعّل: يتم فصل صفحات الطالب تماماً عن مفتاح الإجابة الخاص بالمعلم.',
      branding: 'الهوية البصرية / اسم المدرسة أو الناشر',
      exportFormat: 'صيغة التصدير المستهدفة',
      additionalInstructions: 'تعليمات وقيود إضافية',
      livePreviewTitle: 'معاينة البرومبت المباشرة',
      manualEdit: 'تعديل يدوي',
      restoreAuto: 'استعادة المحرك التلقائي',
      saveFavorite: 'حفظ في المفضلة',
      savedFavorite: 'تم الحفظ',
      exportTxt: 'تصدير TXT',
      exportJson: 'تصدير JSON',
      duplicateDetected: 'يوجد برومبت مشابه في المكتبة',
      uniquePrompt: 'بصمة محتوى فريدة',
      words: 'كلمة',
      tokensEst: 'توكن تقريبي',
      qualityGateTitle: 'بوابة الجودة قبل النشر',
      qualityGateNotice: 'المراجعة العلمية والتربوية إلزامية قبل نشر أو بيع أي مورد تعليمي تجاري.',
      runProvider: 'تشغيل عبر المزود',
      openExternalTools: 'أدوات الذكاء الخارجية',
      assignProject: 'ربط بمشروع',
    },
    templates: {
      heading: 'مكتبة 500 قالب تعليمي جاهز',
      subheading: 'تصفح أو صفّ أو استورد 500 قالب علمي وتربوي مع قوائم التحقق من الجودة.',
      searchPlaceholder: 'ابحث بالمعرف أو المادة أو الموضوع أو الصف...',
      allCount: 'قالب',
      importJson: 'استيراد كتالوج JSON',
      exportCatalog: 'تصدير JSON',
      loadIntoWorkspace: 'استخدام في المساحة',
      inspectChecklist: 'قائمة الجودة',
      previewEdit: 'معاينة وتعديل',
      tabOverview: 'نظرة عامة والجودة',
      tabPromptPreview: 'معاينة البرومبت',
      tabQuickEdit: 'تعديل سريع للقالب',
      saveTemplateEdits: 'حفظ التعديلات محلياً',
      editsSaved: 'تم الحفظ في الكتالوج المحلي',
      exportSingleTxt: 'تصدير TXT',
      exportSingleJson: 'تصدير JSON',
      allGrades: 'كل المستويات',
      allResourceTypes: 'كل أنواع الموارد',
      categories: {
        all: 'كل القوالب',
        'scientific-diagrams': 'مخططات علمية (200)',
        'science-activities': 'أنشطة علمية (150)',
        'science-quizzes': 'اختبارات علمية (50)',
        'educational-games': 'ألعاب تعليمية (50)',
        'science-assessments': 'تقييمات شاملة (50)',
        custom: 'قوالبي المخصصة',
      },
      noResults: 'لا توجد قوالب مطابقة لمعايير البحث الحالية.',
    },
    builder: {
      heading: 'منشئ القوالب المخصصة',
      subheading: 'أنشئ قوالب برومبت قابلة لإعادة الاستخدام مع التحقق التلقائي واحفظها في مكتبتك المحلية.',
      templateTitle: 'عنوان القالب',
      templateId: 'المعرف الفريد للقالب',
      saveTemplate: 'حفظ القالب المخصص',
      customSaved: 'تم حفظ القالب المخصص في المكتبة.',
      exportCustom: 'تصدير قوالبي المخصصة',
    },
    batch: {
      heading: 'الإنتاج الجماعي للبرومبتات (CSV)',
      subheading: 'ارفع ملف CSV أو ألصق جدول الدروس لبناء عشرات البرومبتات دفعة واحدة مع كشف التكرار.',
      loadSampleCsv: 'تحميل نموذج CSV',
      uploadCsv: 'رفع ملف CSV',
      generateBatch: 'توليد الدفعة',
      exportJson: 'تصدير الدفعة JSON',
      exportTxt: 'تصدير الدفعة TXT',
      rowsParsed: 'الصفوف المحللة',
      duplicatesFlagged: 'التكرارات المكتشفة',
      validRows: 'الصفوف الصالحة',
    },
    favorites: {
      heading: 'البرومبتات المفضلة',
      subheading: 'البرومبتات المثبتة والإعدادات التربوية المحفوظة محلياً في متصفحك.',
      emptyTitle: 'لا توجد عناصر في المفضلة بعد',
      emptyDesc: 'اضغط على حفظ في المفضلة من مساحة التوليد للاحتفاظ بأفضل البرومبتات.',
      openGenerator: 'فتح مساحة التوليد',
    },
    projects: {
      heading: 'المشاريع التربوية واعتماد الجودة',
      subheading: 'نظّم الموارد ضمن وحدات دراسية وتابع المراجعة العلمية والتربوية قبل النشر التجاري.',
      newProject: 'مشروع جديد',
      createProject: 'إنشاء المشروع',
      scientificReview: 'المراجعة العلمية الدقيقة',
      pedagogicalReview: 'المراجعة التربوية والمواءمة',
      answerKeyCheck: 'فصل مفتاح الإجابة عن أوراق الطالب',
      readyToPublish: 'جاهز للنشر التجاري',
      reviewPending: 'المراجعة مطلوبة قبل النشر',
    },
    history: {
      heading: 'سجل التوليد والإنتاج',
      subheading: 'سجل زمني للبرومبتات المنسوخة والمصدرة والمنفذة مع بصمات منع التكرار.',
      clearHistory: 'مسح السجل',
      emptyTitle: 'لم يتم تسجيل أي نشاط بعد',
      emptyDesc: 'انسخ أو صدّر أي برومبت من مساحة العمل لبناء سجل الإنتاج الخاص بك.',
    },
    providers: {
      heading: 'مزودو الذكاء الاصطناعي وبنية السحابة',
      subheading: 'توليد البرومبت مجاني 100% محلياً. جميع المفاتيح السرية تبقى على الخادم ولا تُخصم أي تكلفة دون موافقتك.',
      mockModeTitle: 'الوضع المجاني الافتراضي (0$ تكلفة API)',
      mockModeDesc: 'ينشئ برومبتات احترافية جاهزة للنسخ باستخدام محرك TypeScript الحتمي دون اتصال مدفوع.',
      costApprovalLabel: 'طلب موافقة صريحة قبل تنفيذ أي طلب API مباشر قد يترتب عليه تكلفة',
      monthlyBudgetLabel: 'السقف الشهري للميزانية (دولار)',
      serverStatus: 'حالة المزودات على الخادم',
      configured: 'مهيأ على الخادم',
      notConfigured: 'غير مهيأ (انسخ البرومبت وافتح الأداة)',
      copyAndOpen: 'نسخ البرومبت وفتح الأداة',
      testConnection: 'فحص الاتصال الفعلي',
      testingConnection: 'جاري الفحص...',
      connectionMatrixTitle: 'حالات الاتصال الصريحة (MOCK · GEMINI · HYBRID)',
      geminiQuotaTitle: 'تطبيق حصة الاستخدام المجانية لـ Gemini',
      geminiQuotaToggle: 'فرض حد الحصة المجانية الصارم لـ Gemini (10 طلب/دقيقة · 50 طلب/يوم)',
      commercialGateTitle: 'بوابة الإنتاج التجاري متعدد المستأجرين (Supabase Auth + RLS)',
      commercialGateBlocked: 'مغلق في وضع التطوير المحلي المجاني: Supabase اختياري محلياً، ويتطلب مصادقة وسياسات RLS موثّقة قبل التفعيل التجاري.',
      commercialGateReady: 'تم التحقق من Supabase Auth وسياسات RLS — جاهز للإنتاج التجاري متعدد المستأجرين.',
      cloudRoadmapTitle: 'مرحلة التكامل السحابي الاختيارية (Supabase / PostgreSQL / RLS)',
      cloudRoadmapDesc: 'يعمل وضع التطوير المحلي عبر localStorage بتكلفة 0.00$ دون مفاتيح إلزامية، مع مخطط RLS جاهز عند التوسع التجاري.',
    },
    usage: {
      heading: 'لوحة الاستخدام والميزانية',
      subheading: 'راقب حجم الإنتاج المحلي المجاني واستهلاك الواجهات ضمن ميزانية 0 إلى 25 دولاراً شهرياً.',
      freePrompts: 'البرومبتات المحلية المنشأة',
      liveApiCalls: 'طلبات API المباشرة',
      estimatedSpend: 'التكلفة التقديرية الشهرية',
      budgetRemaining: 'الميزانية المتبقية',
      recentLedger: 'سجل النشاط والتكاليف',
      noLogs: 'لا توجد طلبات مسجلة بعد. بناء البرومبتات محلياً مجاني تماماً (0.00$).',
    },
    approvalModal: {
      title: 'تأكيد إرسال الطلب إلى مزود الذكاء الاصطناعي',
      body: 'أنت على وشك إرسال البرومبت الحالي إلى مزود ذكاء اصطناعي مهيأ على الخادم. يرجى التأكيد قبل المتابعة.',
      cancel: 'البقاء في الوضع المجاني',
      approve: 'موافقة وتنفيذ',
    },
  },
};
