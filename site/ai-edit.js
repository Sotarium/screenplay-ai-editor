(() => {
  const BTN_ID = 'sp-ai-edit-btn';
  const CAP_BTN_ID = 'sp-captions-btn';
  const CAP_MENU_ID = 'sp-captions-menu';
  const AI_MENU_ID = 'sp-ai-agent-menu';
  const LAYER_ID = 'sp-ai-cursors-layer';
  const JUDGE_GUI_ID = 'sp-judge-feedback-gui';
  const STYLE_ID = 'sp-ai-edit-style';
  const CAMERA_KINDS = new Set(['camTransform', 'camFocus', 'camNoise', 'camLens', 'motionBlur', 'camZoom', 'camMove']);

  const SPARKLE_SVG = '';
  const PLAY_TRI_SVG = '';
  const CAP_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 15h4"/><path d="M15 15h2"/><path d="M7 11h2"/><path d="M13 11h4"/></svg>`;

  const DEFAULT_AGENT_CONFIG = {
    viewing: true,
    viewingThink: true,
    autocut: true,
    minSilence: 0.75,
    editing: true,
    autoconfig: true,
    threeD: true,
    redCircles: true,
    judging: false,
    judgeGui: false,
    useOpusApi: false,
    opusApiKey: '',
    opusOrgId: '',
    opusVideoUrl: '',
    opusBrandTemplate: 'preset-fancy-Karaoke',
    captionWordColor: '#fde047',
  };
  let agentConfig = { ...DEFAULT_AGENT_CONFIG };
  try {
    const saved = JSON.parse(localStorage.getItem('sp_ai_config') || 'null');
    if (saved && typeof saved === 'object') {
      agentConfig = { ...DEFAULT_AGENT_CONFIG, ...saved };
      agentConfig.useOpusApi = false;
      agentConfig.judging = false;
      agentConfig.judgeGui = false;
    }
  } catch {}
  const saveAgentConfig = () => {
    try { localStorage.setItem('sp_ai_config', JSON.stringify(agentConfig)); } catch {}
  };
  // Circles are always part of the editorial brain; there is no user toggle for them.
  agentConfig.redCircles = true;

  // Curated Editorial Knowledge Brain + On-Device Reinforcement Training (localStorage.sp_ai_brain)
  const DEFAULT_BRAIN = {
    runsTrained: 0,
    goodEdits: 0,
    targetCutsPerMin: 6.5,
    zoomDepthScale: 1.0,
    leadAnticipationSec: 0.09,
    minBeatSec: 6.5,
    maxCalmHoldSec: 18.0,
    profiles: {
      shorts: { targetCutsPerMin: 6.5, minBeatSec: 6.5, maxCalmHoldSec: 18.0, captionMaxWords: 3 },
      longform: { targetCutsPerMin: 2.8, minBeatSec: 12.0, maxCalmHoldSec: 38.0, captionMaxWords: 7 },
    },
    effectWeights: {
      panShift: 1.24,
      reframe: 0.92,
      jumpCut: 0.96,
      escalate: 0.90,
      textHook: 1.15,
      dofFocus: 0.85,
      adjustPop: 0.82,
      microShake: 0.45,
    },
    // Motion-design grammar learned from the supplied Fusion tutorial. These are
    // decision rules and safe editor mappings, not a promise that Fusion nodes
    // can be imported into this browser editor.
    motionDesign: {
      source: 'https://www.youtube.com/watch?v=MheQ2Ww7EMQ',
      enabled: true,
      techniques: {
        layeredComposition: { useFor: ['explainer', 'proof', 'intro'], mapTo: ['textClip', 'adjustPop', 'cam'] },
        stagedBackground: { useFor: ['coldOpen', 'sectionBreak'], mapTo: ['adjustPop', 'camLens'], maxPerMinute: 1 },
        polygonMask: { useFor: ['panel', 'card', 'customShape'], mapTo: ['planCue'], supported: false },
        mergeTransform: { useFor: ['layeredAsset', 'screenGraphic'], mapTo: ['textClip', 'cam'], supported: false },
        bevelShadow: { useFor: ['sticker', 'title', 'uiCard'], mapTo: ['textClip'], safeFallback: 'text shadow and contrast' },
        textReveal: { useFor: ['keyPhrase', 'label', 'stat'], mapTo: ['textClip'], maxPerMinute: 4 },
        bounceEntrance: { useFor: ['heroAsset', 'stat', 'title'], mapTo: ['textClip', 'cam'], maxPerMinute: 3 },
        motionBlurEase: { useFor: ['swiftTransform', 'lineReveal'], mapTo: ['motionBlur'], onlyOnFastMoves: true },
        animatedArrow: { useFor: ['visualProof', 'detail'], mapTo: ['arrowPtr'], requiresMatchedObject: true },
        cameraTransform: { useFor: ['reveal', 'punchIn', 'pullback'], mapTo: ['cam'], splineEase: true, preferSubtlePush: true },
        pivotAwareScale: { useFor: ['standingSubject', 'product'], mapTo: ['cam'], anchor: 'feet-or-object-base' },
        titleSafeTypography: { useFor: ['allText'], mapTo: ['textClip'], maxFontsPerScene: 2, margin: 0.10, leadSec: 0.20 },
        splineEasing: { useFor: ['allAnimatedTransforms'], mapTo: ['cam', 'motionBlur'], curve: 'ease-in-out', avoidLinear: true },
        negativeSpace: { useFor: ['speakerAndGraphic'], mapTo: ['textClip', 'arrowPtr'], keepGraphicOppositeSubject: true },
        progressionGraphic: { useFor: ['orderedSequence', 'chapterTransition'], mapTo: ['planCue', '3dPrompt'], supported: false, style: 'clean-numbered-3d-card' },
      },
      guardrails: [
        'Choose a technique only when transcript, object, pacing, or section structure supports it.',
        'Prefer one visual idea per beat; do not stack bounce, shake, glow, and blur on ordinary speech.',
        'For unsupported Fusion nodes, emit a plan cue and use the closest existing primitive instead of pretending to execute it.',
        'Reuse an asset only when its type and tags match the spoken intent; never add random decoration.',
      ],
    },
    // High-retention reference style: adaptive rules for fast YouTube storytelling.
    referenceStyle: {
      source: 'https://www.youtube.com/watch?v=9mO_2Jnq7ZE',
      enabled: true,
      shorts: { maxStaticBeatSec: 3.2, impactLeadFrames: 2, immediateProofSec: 8, reactionCutGapSec: 0.5, progressCue: true },
      longform: { maxStaticBeatSec: 18, impactLeadFrames: 2, immediateProofSec: 12, reactionCutGapSec: 0.8, progressCue: false },
      rules: [
        'Open with premise plus visible proof inside the first 8 seconds when a matching object or phrase exists.',
        'Create a visual change before a short-form beat feels static; prefer a reframe, contextual label, or matched object highlight over random effects.',
        'Lead impact-synced cut cues by two frames and reserve white flash treatment for clear high-energy transients.',
        'Use kinetic phrase captions with color emphasis for dangerous, important, or numerical words.',
        'Use contextual labels and a sparse 1-N progress cue for ordered short-form sections.',
        'Use clean numbered 3D progression cards at chapter changes when the story has a real sequence; keep them simple and readable.',
        'Suggest action/reaction alternation only when multiple subjects or windows are actually present.',
        'Keep long-form selective: use these devices at section openings, proof moments, and climaxes rather than continuously.',
      ],
    },
    assetCatalog: {
      version: 1,
      sources: [
        { id: 'motion-design-pack', folderId: '1mcHtdwfEup0AMKGr93pLO0LmH_znOVpX', label: 'Motion Design Pack', groups: ['3D Animations', 'Overlays', 'Shadows', 'Shapes & PNGs'], access: 'public-metadata' },
        { id: 'unresolved-drive-pack', folderId: '14akNuOk7UF3Wvt0puY_zjR1-R3fJQbxp', label: 'Provided Drive Pack 2', groups: [], access: 'unavailable' },
        { id: 'korbann-100-assets', folderId: '1zLWNNSLBd-QXm5gCaGhvRTfVSMBChpZc', label: 'KORBANN 100+ EDITING ASSETS', groups: ['Fonts', 'GUI', 'Items', 'Titles'], access: 'public-metadata' },
      ],
      items: [],
    },
    // Claude-style 3D prompt method from the supplied tracked-text,
    // environment, and advanced-tracking prompt workflow.
    threeDPrompting: {
      enabled: true,
      source: 'https://www.youtube.com/watch?v=vPSpDpBTQAk',
      document: 'https://docs.google.com/document/d/1dyMUzz6jq8IUZDBKC9axekP1PphwcsdcOHbEsuRcLp8/edit?tab=t.0',
      templates: ['trackedText', 'environment', 'basicTracking', 'advancedTracking', 'moneyWarehouse', 'domeForest', 'bunker', 'progressionGraphic'],
      editableFields: ['task', 'footage', 'reference', 'subject', 'text', 'placement', 'material', 'size', 'animation', 'quality', 'output'],
      fixedPipeline: ['inspectInputs', 'solveCamera', 'segmentSubjectWhenNeeded', 'buildGeometry', 'matchLightingAndShadows', 'stageRender', 'validateFrames', 'finalRender', 'reportChanges'],
      guardrails: [
        'Keep an EDIT section for creative variables and a DO NOT EDIT section for execution logic.',
        'Create or request a visual reference and approve a stage render before an expensive final render.',
        'Solve the camera before attaching geometry; re-run a failed track with looser thresholds and report it.',
        'Use segmentation when 3D graphics must pass behind or in front of a moving subject.',
        'Match lighting, shutter/motion blur, scale, contact shadows, and perspective to the footage.',
        'Validate representative frames and geometry contact before exporting a full clip.',
        'If Blender, a GPU, or a 3D renderer is unavailable, return a structured prompt and plan cue; never claim the render completed.',
      ],
      fallback: 'structured-plan-cue',
    },
    // Local editorial resource database. Each resource is a decision module,
    // not a fixed template: the planner retrieves modules from the footage
    // signals, format, section, and prior usage before choosing an edit.
    editorialResources: {
      version: 1,
      resources: [
        { id: 'shorts-punch', tags: ['shorts', 'emphasis', 'speech'], formats: ['shorts'], styles: ['punch', 'panShift', 'cut'], signals: ['isEmpWord', 'strongPeak'], rules: ['Change framing before a high-value phrase feels flat.', 'Lead the move slightly before the word lands.'] },
        { id: 'longform-exposition', tags: ['longform', 'calm', 'speech'], formats: ['longform'], styles: ['reframe', 'panShift', 'pullback'], signals: ['calm', 'phraseStart'], rules: ['Protect comprehension; use a new frame only at a real idea boundary.'] },
        { id: 'proof-reveal', tags: ['object', 'proof', 'visual'], formats: ['shorts', 'longform'], styles: ['objectZoom', 'panShift'], signals: ['matchedObj', 'objectWorth'], rules: ['Prioritize the matched object and keep the move smooth enough to read it.'] },
        { id: 'impact-sync', tags: ['impact', 'audio', 'cut'], formats: ['shorts', 'longform'], styles: ['cut', 'punch', 'escalate'], signals: ['isCut', 'strongPeak', 'motion'], rules: ['Reserve the sharpest transition for a genuine transient or visual cut.'] },
        { id: 'breath-reset', tags: ['restraint', 'pacing', 'reset'], formats: ['shorts', 'longform'], styles: ['pullback', 'reframe'], signals: ['pause', 'calm'], rules: ['Release accumulated intensity before the next idea; never stack impacts.'] },
        { id: 'section-contrast', tags: ['section', 'variety', 'structure'], formats: ['shorts', 'longform'], styles: ['panShift', 'reframe', 'escalate'], signals: ['sectionChange', 'newIdea'], rules: ['Use a different grammar from the previous section so longer videos do not loop one pattern.'] },
        { id: 'subject-focus', tags: ['speaker', 'focus', 'longform'], formats: ['longform'], styles: ['reframe', 'objectZoom'], signals: ['speechBurst', 'lowMotion'], rules: ['Use restrained focus on a meaningful line, not as a constant decoration.'] },
        { id: 'clean-hold', tags: ['clean', 'restraint', 'longform'], formats: ['longform'], styles: ['hold', 'reframe'], signals: ['lowScore', 'calm'], rules: ['A deliberate clean hold is valid; do not manufacture a cut without evidence.'] },
      ],
      usage: {},
    },
    lastEditMetrics: null,
  };
  let aiBrain = { ...DEFAULT_BRAIN, effectWeights: { ...DEFAULT_BRAIN.effectWeights } };
  try {
    const sb = JSON.parse(localStorage.getItem('sp_ai_brain') || 'null');
    if (sb && typeof sb === 'object') {
      aiBrain = {
        ...DEFAULT_BRAIN,
        ...sb,
        minBeatSec: clamp(Number(sb.minBeatSec) || DEFAULT_BRAIN.minBeatSec, 4.5, 12.0),
        maxCalmHoldSec: clamp(Number(sb.maxCalmHoldSec) || DEFAULT_BRAIN.maxCalmHoldSec, 14.0, 26.0),
        targetCutsPerMin: clamp(Number(sb.targetCutsPerMin) || DEFAULT_BRAIN.targetCutsPerMin, 4.5, 11.0),
        effectWeights: { ...DEFAULT_BRAIN.effectWeights, ...(sb.effectWeights || {}) },
        profiles: { ...DEFAULT_BRAIN.profiles, ...(sb.profiles || {}) },
        motionDesign: { ...DEFAULT_BRAIN.motionDesign, ...(sb.motionDesign || {}), techniques: { ...DEFAULT_BRAIN.motionDesign.techniques, ...(sb.motionDesign?.techniques || {}) } },
        referenceStyle: { ...DEFAULT_BRAIN.referenceStyle, ...(sb.referenceStyle || {}), shorts: { ...DEFAULT_BRAIN.referenceStyle.shorts, ...(sb.referenceStyle?.shorts || {}) }, longform: { ...DEFAULT_BRAIN.referenceStyle.longform, ...(sb.referenceStyle?.longform || {}) } },
        assetCatalog: { ...DEFAULT_BRAIN.assetCatalog, ...(sb.assetCatalog || {}), sources: sb.assetCatalog?.sources || DEFAULT_BRAIN.assetCatalog.sources, items: Array.isArray(sb.assetCatalog?.items) ? sb.assetCatalog.items : [] },
        threeDPrompting: { ...DEFAULT_BRAIN.threeDPrompting, ...(sb.threeDPrompting || {}), templates: sb.threeDPrompting?.templates || DEFAULT_BRAIN.threeDPrompting.templates, fixedPipeline: sb.threeDPrompting?.fixedPipeline || DEFAULT_BRAIN.threeDPrompting.fixedPipeline, guardrails: sb.threeDPrompting?.guardrails || DEFAULT_BRAIN.threeDPrompting.guardrails },
        editorialResources: { ...DEFAULT_BRAIN.editorialResources, ...(sb.editorialResources || {}), resources: Array.isArray(sb.editorialResources?.resources) && sb.editorialResources.resources.length ? sb.editorialResources.resources : DEFAULT_BRAIN.editorialResources.resources, usage: { ...(sb.editorialResources?.usage || {}) } },
      };
    }
  } catch {}
  const saveAiBrain = () => {
    try { localStorage.setItem('sp_ai_brain', JSON.stringify(aiBrain)); } catch {}
  };
  try {
    const persistedBrain = JSON.parse(localStorage.getItem('sp_ai_brain') || 'null');
    if (!persistedBrain?.editorialResources) saveAiBrain();
  } catch { saveAiBrain(); }

  // Browser-persistent editorial knowledge database. Knowledge documents stay
  // separate from learned run/feedback records so corrections never overwrite
  // the source rules. A localStorage fallback keeps the app usable in browsers
  // where IndexedDB is unavailable.
  const KB_DB_NAME = 'screenplay-editorial-knowledge';
  const KB_DB_VERSION = 1;
  const KB_SEED_VERSION = 1;
  const KB_SCRIPT_URL = document.currentScript?.src || new URL('./ai-edit.js', location.href).href;
  const KB_SEED_URL = new URL('./editorial-knowledge-base.v1.json', KB_SCRIPT_URL).href;
  let editorialKnowledge = [];
  let editorialKnowledgeFeedback = {};
  let editorialKnowledgeUsage = {};
  let editorialKnowledgeReady = null;
  let activeKnowledgeUseIds = new Set();
  let activeKnowledgeFormat = 'shorts';
  let kbDbPromise = null;

  function openEditorialKnowledgeDb() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB unavailable'));
    if (kbDbPromise) return kbDbPromise;
    kbDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(KB_DB_NAME, KB_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('entries')) {
          const entries = db.createObjectStore('entries', { keyPath: 'id' });
          entries.createIndex('tags', 'tags', { multiEntry: true });
          entries.createIndex('category', 'category');
        }
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        if (!db.objectStoreNames.contains('runs')) {
          const runs = db.createObjectStore('runs', { keyPath: 'id' });
          runs.createIndex('createdAt', 'createdAt');
        }
        if (!db.objectStoreNames.contains('feedback')) {
          const feedback = db.createObjectStore('feedback', { keyPath: 'id' });
          feedback.createIndex('entryId', 'entryId');
          feedback.createIndex('createdAt', 'createdAt');
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open editorial knowledge database'));
      request.onblocked = () => reject(new Error('Editorial knowledge database upgrade is blocked by another tab'));
    }).catch((error) => {
      kbDbPromise = null;
      throw error;
    });
    return kbDbPromise;
  }

  function idbRequest(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Editorial knowledge database request failed'));
    });
  }

  async function readAllKnowledge(storeName) {
    const db = await openEditorialKnowledgeDb();
    const tx = db.transaction(storeName, 'readonly');
    return idbRequest(tx.objectStore(storeName).getAll());
  }

  async function writeKnowledgeRecord(storeName, record) {
    const db = await openEditorialKnowledgeDb();
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(record);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error || new Error('Editorial knowledge database write failed'));
      tx.onabort = () => reject(tx.error || new Error('Editorial knowledge database write was aborted'));
    });
  }

  function cleanKnowledgeEntry(entry = {}) {
    const title = String(entry.title || '').trim().slice(0, 140);
    const rule = String(entry.rule || '').trim().slice(0, 1200);
    if (!title || !rule) throw new Error('A knowledge entry needs both a title and an editing rule.');
    const arr = (value, fallback = []) => Array.isArray(value) ? value.map((x) => String(x).trim()).filter(Boolean).slice(0, 30) : fallback;
    return {
      id: String(entry.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`).slice(0, 120),
      title,
      category: String(entry.category || 'custom').trim().slice(0, 60),
      formats: arr(entry.formats, ['shorts', 'longform']),
      tags: arr(entry.tags),
      signals: arr(entry.signals),
      styles: arr(entry.styles),
      rule,
      avoid: arr(entry.avoid),
      source: {
        title: String(entry.source?.title || 'User-added knowledge').trim().slice(0, 160),
        url: String(entry.source?.url || '').trim().slice(0, 500),
        note: String(entry.source?.note || '').trim().slice(0, 600),
      },
      confidence: clamp(Number(entry.confidence) || 0.75, 0.1, 1),
      builtIn: Boolean(entry.builtIn),
      createdAt: Number(entry.createdAt) || Date.now(),
      updatedAt: Date.now(),
    };
  }

  async function initializeEditorialKnowledgeBase() {
    try {
      const db = await openEditorialKnowledgeDb();
      const metaStore = db.transaction('meta', 'readonly').objectStore('meta');
      const seedMeta = await idbRequest(metaStore.get('seedVersion'));
      if ((Number(seedMeta?.value) || 0) < KB_SEED_VERSION) {
        const response = await fetch(KB_SEED_URL, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`Knowledge seed returned HTTP ${response.status}`);
        const seed = await response.json();
        for (const entry of seed.entries || []) {
          const tx = db.transaction('entries', 'readwrite');
          const store = tx.objectStore('entries');
          const existing = await idbRequest(store.get(entry.id));
          if (!existing) store.put(cleanKnowledgeEntry({ ...entry, builtIn: true }));
        }
        await writeKnowledgeRecord('meta', { key: 'seedVersion', value: Number(seed.schemaVersion) || KB_SEED_VERSION, updatedAt: Date.now() });
      }
      editorialKnowledge = (await readAllKnowledge('entries')).map(cleanKnowledgeEntry);
      const feedback = await readAllKnowledge('feedback');
      editorialKnowledgeFeedback = {};
      for (const event of feedback) editorialKnowledgeFeedback[event.entryId] = Number(editorialKnowledgeFeedback[event.entryId] || 0) + (Number(event.score) || 0);
      const runs = await readAllKnowledge('runs');
      editorialKnowledgeUsage = {};
      for (const run of runs) for (const entryId of run.knowledgeIds || []) editorialKnowledgeUsage[entryId] = Number(editorialKnowledgeUsage[entryId] || 0) + 1;
      return editorialKnowledge;
    } catch (error) {
      console.warn('[Editorial KB] IndexedDB unavailable; using local fallback:', error);
      try {
        const saved = JSON.parse(localStorage.getItem('sp_editorial_knowledge') || 'null');
        editorialKnowledge = Array.isArray(saved) && saved.length ? saved.map(cleanKnowledgeEntry) : [];
      } catch { editorialKnowledge = []; }
      try {
        const runs = JSON.parse(localStorage.getItem('sp_editorial_knowledge_runs') || '[]');
        editorialKnowledgeUsage = {};
        for (const run of runs) for (const entryId of run.knowledgeIds || []) editorialKnowledgeUsage[entryId] = Number(editorialKnowledgeUsage[entryId] || 0) + 1;
        const feedback = JSON.parse(localStorage.getItem('sp_editorial_knowledge_feedback') || '[]');
        editorialKnowledgeFeedback = {};
        for (const event of feedback) editorialKnowledgeFeedback[event.entryId] = Number(editorialKnowledgeFeedback[event.entryId] || 0) + (Number(event.score) || 0);
      } catch {}
      if (!editorialKnowledge.length) {
        try {
          const response = await fetch(KB_SEED_URL, { cache: 'no-cache' });
          if (response.ok) {
            const seed = await response.json();
            editorialKnowledge = (seed.entries || []).map((entry) => cleanKnowledgeEntry({ ...entry, builtIn: true }));
            localStorage.setItem('sp_editorial_knowledge', JSON.stringify(editorialKnowledge));
          }
        } catch {}
      }
      return editorialKnowledge;
    }
  }

  function ensureEditorialKnowledgeBase() {
    editorialKnowledgeReady ||= initializeEditorialKnowledgeBase();
    return editorialKnowledgeReady;
  }

  async function saveEditorialKnowledgeEntry(entry) {
    const cleaned = cleanKnowledgeEntry(entry);
    try { await writeKnowledgeRecord('entries', cleaned); }
    catch {
      const next = editorialKnowledge.filter((item) => item.id !== cleaned.id).concat(cleaned);
      localStorage.setItem('sp_editorial_knowledge', JSON.stringify(next));
    }
    editorialKnowledge = editorialKnowledge.filter((item) => item.id !== cleaned.id).concat(cleaned);
    return cleaned;
  }

  async function deleteEditorialKnowledgeEntry(id) {
    const entry = editorialKnowledge.find((item) => item.id === id);
    if (!entry || entry.builtIn) return false;
    try {
      const db = await openEditorialKnowledgeDb();
      const tx = db.transaction('entries', 'readwrite');
      tx.objectStore('entries').delete(id);
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); });
    } catch {
      localStorage.setItem('sp_editorial_knowledge', JSON.stringify(editorialKnowledge.filter((item) => item.id !== id)));
    }
    editorialKnowledge = editorialKnowledge.filter((item) => item.id !== id);
    return true;
  }

  async function recordEditorialKnowledgeFeedback(signal, metrics = {}) {
    const score = signal === 'good' ? 1 : (signal === 'too_spammy' || signal === 'not_relevant') ? -1 : signal === 'too_boring' ? -0.5 : 0;
    if (!score) return;
    for (const entryId of metrics.kbEntryIds || activeKnowledgeUseIds) {
      const id = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const event = { id, entryId, score, signal, format: metrics.format || 'unknown', createdAt: Date.now() };
      editorialKnowledgeFeedback[entryId] = Number(editorialKnowledgeFeedback[entryId] || 0) + score;
      try { await writeKnowledgeRecord('feedback', event); }
      catch {
        const key = 'sp_editorial_knowledge_feedback';
        const events = JSON.parse(localStorage.getItem(key) || '[]');
        events.push(event);
        localStorage.setItem(key, JSON.stringify(events.slice(-500)));
      }
    }
  }

  async function recordEditorialKnowledgeRun(run = {}) {
    for (const entryId of activeKnowledgeUseIds) editorialKnowledgeUsage[entryId] = Number(editorialKnowledgeUsage[entryId] || 0) + 1;
    const record = {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
      format: run.format || 'shorts',
      duration: Number(run.duration) || 0,
      knowledgeIds: [...activeKnowledgeUseIds],
      styles: Array.isArray(run.styles) ? run.styles.slice(0, 120) : [],
      // Deliberately do not persist transcripts, media, or personal footage.
      source: 'local-editor-run',
    };
    try { await writeKnowledgeRecord('runs', record); }
    catch {
      const key = 'sp_editorial_knowledge_runs';
      const runs = JSON.parse(localStorage.getItem(key) || '[]');
      runs.push(record);
      localStorage.setItem(key, JSON.stringify(runs.slice(-100)));
    }
    return record;
  }

  window.__spEditorialKB = {
    ready: ensureEditorialKnowledgeBase,
    list: async () => (await ensureEditorialKnowledgeBase()).slice(),
    save: saveEditorialKnowledgeEntry,
    remove: deleteEditorialKnowledgeEntry,
    recommend: (context = {}) => retrieveEditorialResources(context).map((entry) => ({ id: entry.id, title: entry.title, rule: entry.rule, styles: entry.styles, retrievalScore: entry._retrievalScore })),
    export: async () => ({
      schemaVersion: 1,
      entries: (await ensureEditorialKnowledgeBase()).slice(),
      feedback: await readAllKnowledge('feedback').catch(() => []),
      runs: await readAllKnowledge('runs').catch(() => []),
    }),
  };
  ensureEditorialKnowledgeBase();

  // Asset selection stays metadata-first so Drive assets can be added later
  // without coupling the browser editor to Google Drive downloads.
  function assetIntentForText(text = '') {
    const t = String(text).toLowerCase();
    if (/\b(title|headline|chapter|intro|name)\b/.test(t)) return { tag: 'title', groups: ['Titles', 'GUI', 'Shapes & PNGs'] };
    if (/\b(stat|number|percent|money|price|metric|data)\b/.test(t)) return { tag: 'stat', groups: ['GUI', 'Items', 'Shapes & PNGs'] };
    if (/\b(screen|app|website|software|interface|button)\b/.test(t)) return { tag: 'ui', groups: ['GUI', 'Overlays', 'Items'] };
    if (/\b(prove|proof|show|example|look|object|product)\b/.test(t)) return { tag: 'proof', groups: ['Items', '3D Animations', 'Overlays'] };
    return { tag: 'accent', groups: ['Overlays', 'Shadows', 'Shapes & PNGs'] };
  }
  function chooseAssetSource(text = '') {
    const intent = assetIntentForText(text);
    const source = (aiBrain.assetCatalog?.sources || []).find((src) => src.access !== 'unavailable' && intent.groups.some((g) => (src.groups || []).includes(g)));
    return source ? { sourceId: source.id, sourceLabel: source.label, intent } : { sourceId: null, sourceLabel: 'No catalog match', intent };
  }

  function editorialHash(value = '') {
    let h = 2166136261;
    for (const ch of String(value)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  }

  function retrieveEditorialResources(context = {}) {
    const db = aiBrain.editorialResources || DEFAULT_BRAIN.editorialResources;
    const format = context.format || 'shorts';
    const legacyResources = editorialKnowledge.length ? [] : (Array.isArray(db.resources) ? db.resources : []);
    const allowedCategories = context.category
      ? new Set([context.category, 'custom'])
      : new Set(['story', 'pacing', 'visual-evidence', 'composition', 'anti-template', 'custom']);
    const knowledgeResources = editorialKnowledge.filter((entry) => entry.enabled !== false && allowedCategories.has(entry.category)).map((entry) => ({
      ...entry,
      _knowledgeBase: true,
      rules: [entry.rule, ...(entry.avoid || []).map((item) => `Avoid: ${item}`)].filter(Boolean),
    }));
    const resources = [...legacyResources, ...knowledgeResources];
    const signalSet = new Set([
      format,
      context.matchedObj ? 'matchedObj' : '',
      context.isCut ? 'isCut' : '',
      context.isEmpWord ? 'isEmpWord' : '',
      context.isPhraseStart ? 'phraseStart' : '',
      context.strongPeak ? 'strongPeak' : '',
      context.pause ? 'pause' : '',
      context.sectionChange ? 'sectionChange' : '',
      context.newIdea ? 'newIdea' : '',
      context.lowMotion ? 'lowMotion' : '',
      context.calm ? 'calm' : '',
      context.multipleSubjects ? 'multipleSubjects' : '',
      context.section ? 'section' : '',
      context.lastStyle ? 'avoidRepeat' : '',
      ...(Array.isArray(context.signals) ? context.signals : []),
    ]);
    return resources
      .filter((r) => !Array.isArray(r.formats) || r.formats.includes(format))
      .filter((resource) => {
        if (!resource._knowledgeBase) return true;
        const signalMatch = (resource.signals || []).some((signal) => signalSet.has(signal));
        const tagMatch = (resource.tags || []).some((tag) => !['shorts', 'longform'].includes(tag) && signalSet.has(tag));
        return signalMatch || tagMatch;
      })
      .map((resource) => {
        const tagScore = (resource.tags || []).reduce((n, tag) => n + (signalSet.has(tag) ? 0.8 : 0), 0);
        const signalScore = (resource.signals || []).reduce((n, signal) => n + (signalSet.has(signal) ? 1.25 : 0), 0);
        const usage = Number(db.usage?.[resource.id] || 0);
        const knowledgeUsage = Number(editorialKnowledgeUsage[resource.id] || 0);
        const feedback = Number(editorialKnowledgeFeedback[resource.id] || 0);
        const formatBonus = Array.isArray(resource.formats) && resource.formats.includes(format) ? 0.45 : 0;
        const knowledgeBonus = resource._knowledgeBase ? 0.25 : 0;
        const lastStylePenalty = context.lastStyle && (resource.styles || []).includes(context.lastStyle) ? 0.18 : 0;
        return { resource, score: tagScore + signalScore + formatBonus + knowledgeBonus + clamp(feedback * 0.22, -0.8, 0.8) - Math.min(usage * 0.015, 0.35) - Math.min(knowledgeUsage * 0.025, 0.4) - lastStylePenalty };
      })
      .sort((a, b) => b.score - a.score || a.resource.id.localeCompare(b.resource.id))
      .slice(0, 4)
      .map((entry) => ({ ...entry.resource, _retrievalScore: entry.score }));
  }

  function chooseEditorialGrammar(context = {}) {
    const resources = retrieveEditorialResources(context);
    if (!resources.length) return { style: 'reframe', resource: null };
    const seed = editorialHash(`${context.seed || 0}|${context.time || 0}|${context.section || 0}|${context.lastStyle || ''}`);
    const bestScore = Number(resources[0]._retrievalScore || 0);
    const relevantPool = resources.filter((resource) => Number(resource._retrievalScore || 0) >= bestScore - 1.25);
    const resource = relevantPool[seed % relevantPool.length];
    const styles = Array.isArray(resource.styles) && resource.styles.length ? resource.styles : ['reframe'];
    const freshStyles = styles.filter((candidate) => candidate !== context.lastStyle);
    const stylePool = freshStyles.length ? freshStyles : styles;
    const style = stylePool[Math.floor(seed / 7) % stylePool.length];
    const db = aiBrain.editorialResources;
    if (db?.usage) db.usage[resource.id] = Number(db.usage[resource.id] || 0) + 1;
    if (resource._knowledgeBase) activeKnowledgeUseIds.add(resource.id);
    return { style, resource };
  }

  const BUILTIN_SFX = {
    whoosh: 'ai-whoosh.wav',
    pop: 'ai-pop.wav',
    click: 'ai-click.wav',
  };

  async function ensureAiSfxMedia(api, kind) {
    const name = BUILTIN_SFX[kind] || BUILTIN_SFX.pop;
    const existing = Object.values(api.media || {}).find((m) => m?.name === name && m.kind === 'audio');
    if (existing) return existing;
    if (typeof api.aa !== 'function') return null;
    try {
      const resp = await fetch(`/sfx/${name}`);
      if (!resp.ok) return null;
      const blob = await resp.blob();
      const media = await api.aa(new File([blob], name, { type: 'audio/wav' }));
      if (media && typeof api.Os === 'function') api.Os(media);
      return media || null;
    } catch {
      return null;
    }
  }

  function addAiAudioClip(api, comp, media, start, volume = 0.34, trackIndex = 1) {
    if (!comp || !media?.id || media.kind !== 'audio') return null;
    const safeStart = Math.max(0, round3(start));
    const existing = (comp.clips || []).find((clip) => (
      clip._aiSfx && clip.mediaId === media.id && Math.abs(Number(clip.start || 0) - safeStart) < 0.02
    ));
    if (existing) return existing;
    // Track 0 is reserved for the video's original audio. AI effects always
    // live on their own lane so the timeline makes them visible and editable.
    const audioTrack = Math.max(0, Number(trackIndex) || 0);
    comp.audioTracks = Math.max(audioTrack + 1, Number(comp.audioTracks) || 0);
    comp.tracks = Math.max(comp.audioTracks + 1, Number(comp.tracks) || 0);
    const clip = {
      id: typeof api.ht === 'function' ? api.ht() : `ai-sfx-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      mediaId: media.id,
      kind: 'audio',
      track: audioTrack,
      start: safeStart,
      duration: Math.max(0.05, Number(media.duration) || 0.2),
      offset: 0,
      title: `AI SFX · ${String(media.name || 'sound').replace(/\.[^.]+$/, '')}`,
      theme: 'dark',
      customColor: '#f59e0b',
      w: 0,
      h: 0,
      rotation: 0,
      dip: 70,
      volume: clamp(volume, 0.08, 0.6),
      muted: false,
      entrance: { kind: 'fade', dir: 'auto', duration: 0.02 },
      exit: { kind: 'fade', dir: 'auto', duration: 0.08 },
      _aiEdit: true,
      _aiSfx: true,
    };
    comp.clips.push(clip);
    if (typeof api.Ds === 'function') api.Ds(comp);
    return clip;
  }

  function chooseMatchingImage(api, text = '') {
    const words = String(text).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
    const images = Object.values(api.media || {}).filter((m) => m?.kind === 'image');
    return images
      .map((m) => ({ media: m, score: words.reduce((n, w) => n + (String(m.name || '').toLowerCase().includes(w) ? 1 : 0), 0) }))
      .sort((a, b) => b.score - a.score)[0]?.score > 0
      ? images.find((m) => words.some((w) => String(m.name || '').toLowerCase().includes(w)))
      : null;
  }

  function addAiImageClip(api, comp, media, start, duration, aimX, aimY) {
    if (!comp || !media?.id || media.kind !== 'image') return null;
    comp.audioTracks = Math.max(1, Number(comp.audioTracks) || 0);
    comp.tracks = Math.max(comp.audioTracks + 1, Number(comp.tracks) || 0);
    const clip = {
      id: typeof api.ht === 'function' ? api.ht() : `ai-image-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      mediaId: media.id,
      kind: 'image',
      track: comp.audioTracks,
      start: Math.max(0, round3(start)),
      duration: Math.max(0.2, round3(duration)),
      offset: 0,
      title: `AI Visual · ${String(media.name || 'image').replace(/\.[^.]+$/, '')}`,
      theme: 'light',
      customColor: '#38bdf8',
      w: media.width || 640,
      h: media.height || 640,
      x: clamp(Number(aimX) || 0.5, 0.16, 0.84),
      y: clamp(Number(aimY) || 0.5, 0.16, 0.84),
      scale: 0.34,
      rotation: 0,
      dip: 70,
      entrance: { kind: 'fade', dir: 'up', duration: 0.28 },
      exit: { kind: 'fade', dir: 'down', duration: 0.24 },
      _aiEdit: true,
      _aiVisualization: true,
    };
    comp.clips.push(clip);
    if (typeof api.Ds === 'function') api.Ds(comp);
    return clip;
  }

  function build3DPrompt(spec = {}) {
    const d = aiBrain.threeDPrompting || DEFAULT_BRAIN.threeDPrompting;
    const type = String(spec.template || spec.task || 'trackedText').replace(/\s+/g, '').toLowerCase();
    const template = d.templates.find((t) => t.toLowerCase() === type) || 'trackedText';
    const get = (key, fallback) => String(spec[key] ?? fallback);
    const edit = {
      task: get('task', template), footage: get('footage', 'attached raw footage'), reference: get('reference', 'generate or attach a visual reference frame'),
      subject: get('subject', 'the primary subject'), text: get('text', 'EDIT TEXT'), placement: get('placement', 'match the perspective and available negative space'),
      material: get('material', 'match the footage lighting and palette'), size: get('size', 'proportional to the tracked subject'), animation: get('animation', 'subtle ease-in/ease-out with motion blur'),
      quality: get('quality', 'stage render first, then final at source resolution'), output: get('output', 'rendered video plus a short change report'),
    };
    const pipeline = d.fixedPipeline.map((step, i) => `${i + 1}. ${step}`).join('\n');
    return [
      `3D PROMPT METHOD · ${template}`,
      '*** EDIT THIS SECTION ***',
      ...Object.entries(edit).map(([k, v]) => `${k}: ${v}`),
      '*** DO NOT EDIT BELOW ***',
      'Operate as a careful 3D editor. Do not skip validation or claim work that was not completed.',
      `Required pipeline:\n${pipeline}`,
      'Validation contract: show representative stage frames, check camera lock, subject occlusion/segmentation, contact with the ground or tracked surface, lighting direction, shadows, scale, motion blur, and title-safe composition.',
      'Iteration contract: state what changed from the reference; if tracking fails, retry with a looser threshold and report the affected frames; if local compute is insufficient, request a cloud GPU/Blender handoff.',
      'Deliverables: structured scene plan, stage-render checkpoint, final render only after validation, and a concise change/resource report.',
    ].join('\n');
  }
  function create3DPromptingAgentTask(spec = {}) {
    const prompt = build3DPrompt(spec);
    return {
      agent: '3D Agent',
      status: 'ready_for_3d_agent',
      sourceTime: Number(spec.time || 0),
      workOrder: `At ${fmtTime(Number(spec.time || 0))}, perform this 3D task only after checking the footage and reference: ${spec.brief || spec.subject || 'add the requested tracked 3D element'}.`,
      prompt,
      handoff: 'The Editing Agent owns timing and story context. The 3D Agent owns camera solve, geometry, tracking, segmentation, stage renders, validation, and final 3D output.',
      completionContract: ['stageRender', 'validatedFrames', 'finalRenderOrBlockedReport', 'changeReport'],
    };
  }
  window.__spBuild3DPrompt = build3DPrompt;
  window.__spCreate3DPromptingAgentTask = create3DPromptingAgentTask;

  function trainAiBrain(signal, metrics = null) {
    aiBrain.runsTrained = (aiBrain.runsTrained || 0) + 1;
    if (metrics) aiBrain.lastEditMetrics = metrics;

    if (signal === 'good') {
      aiBrain.goodEdits = (aiBrain.goodEdits || 0) + 1;
      if (metrics?.cutsPerMin) {
        aiBrain.targetCutsPerMin = round2(clamp(aiBrain.targetCutsPerMin * 0.72 + metrics.cutsPerMin * 0.28, 4.5, 11));
      }
      if (metrics?.usedStyles) {
        for (const st of metrics.usedStyles) {
          if (aiBrain.effectWeights[st] != null) aiBrain.effectWeights[st] = round2(clamp(aiBrain.effectWeights[st] + 0.06, 0.35, 1.8));
        }
      }
    } else if (signal === 'too_spammy') {
      aiBrain.targetCutsPerMin = round2(clamp(aiBrain.targetCutsPerMin * 0.78, 4.0, 10));
      aiBrain.minBeatSec = round2(clamp(aiBrain.minBeatSec * 1.24, 5.2, 12.5));
      aiBrain.maxCalmHoldSec = round2(clamp(aiBrain.maxCalmHoldSec * 1.18, 15.0, 26.0));
      aiBrain.effectWeights.microShake = round2(clamp(aiBrain.effectWeights.microShake * 0.72, 0.2, 1.4));
      aiBrain.effectWeights.jumpCut = round2(clamp(aiBrain.effectWeights.jumpCut * 0.85, 0.35, 1.4));
    } else if (signal === 'too_boring') {
      aiBrain.targetCutsPerMin = round2(clamp(aiBrain.targetCutsPerMin * 1.18, 5, 11));
      aiBrain.minBeatSec = round2(clamp(aiBrain.minBeatSec * 0.88, 4.5, 9.0));
      aiBrain.maxCalmHoldSec = round2(clamp(aiBrain.maxCalmHoldSec * 0.90, 14.0, 20.0));
      aiBrain.zoomDepthScale = round2(clamp(aiBrain.zoomDepthScale + 0.08, 0.75, 1.35));
      aiBrain.effectWeights.panShift = round2(clamp(aiBrain.effectWeights.panShift + 0.12, 0.4, 1.8));
      aiBrain.effectWeights.textHook = round2(clamp(aiBrain.effectWeights.textHook + 0.10, 0.4, 1.8));
    } else if (signal === 'auto_judge' && metrics) {
      if (metrics.cutsPerMin > 10.5) {
        aiBrain.minBeatSec = round2(clamp(aiBrain.minBeatSec + 0.6, 5.0, 12.0));
      } else if (metrics.syncPct < 55) {
        aiBrain.leadAnticipationSec = round2(clamp(aiBrain.leadAnticipationSec + 0.02, 0.05, 0.15));
      }
    }
    saveAiBrain();
  }

  const CAPTION_PRESETS = {
    opus_bold: {
      id: 'opus_bold',
      label: 'Opus Bold Pop',
      desc: '1-line condensed uppercase text, up to 3 words, active word highlighted',
      place: 'bottom',
      look: 'text',
      textColor: '#fde047',
      bubbleColor: '#111113',
      uppercase: true,
      maxWords: 3,
      maxChars: 24,
      textLook: { font: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif', size: 70, align: 'center', weight: 900, singleLine: true, outline: true, outlineWidth: 3, letterSpacing: -1.1, baseColor: '#ffffff' },
    },
    hormozi_green: {
      id: 'hormozi_green',
      label: 'Hormozi Neon',
      desc: '1-line tall white & green highlight captions',
      place: 'bottom',
      look: 'text',
      textColor: '#4ade80',
      bubbleColor: '#09090b',
      uppercase: true,
      maxWords: 3,
      maxChars: 24,
      textLook: { font: 'Montserrat, Inter, system-ui, sans-serif', size: 68, align: 'center', weight: 900, singleLine: true, outline: true, baseColor: '#ffffff' },
    },
    clean_minimal: {
      id: 'clean_minimal',
      label: 'Clean Minimal',
      desc: '1-line crisp white outlined captions',
      place: 'bottom',
      look: 'text',
      textColor: '#ffffff',
      bubbleColor: '#18181b',
      uppercase: false,
      maxWords: 3,
      maxChars: 28,
      textLook: { font: 'Inter, system-ui, sans-serif', size: 54, align: 'center', weight: 800, singleLine: true, outline: true, baseColor: '#ffffff' },
    },
    longform_clean: {
      id: 'longform_clean',
      label: 'Long-form Clean',
      desc: 'Short phrase captions for YouTube chapters, not every word',
      place: 'bottom',
      look: 'text',
      textColor: '#38bdf8',
      bubbleColor: '#111113',
      uppercase: false,
      maxWords: 7,
      maxChars: 52,
      textLook: { font: 'Inter, system-ui, sans-serif', size: 46, align: 'center', weight: 750, singleLine: true, outline: true, baseColor: '#ffffff' },
    },
    opus_box: {
      id: 'opus_box',
      label: 'Opus Dark Pill',
      desc: 'White bold words inside dark pill box (3 words)',
      place: 'bottom',
      look: 'bubble',
      textColor: '#ffffff',
      bubbleColor: '#111113',
      uppercase: true,
      maxWords: 3,
      maxChars: 24,
      textLook: { font: 'Montserrat, Inter, system-ui, sans-serif', size: 56, align: 'center', weight: 900, singleLine: true, outline: false, baseColor: '#ffffff' },
    },
    none: {
      id: 'none',
      label: 'No Subtitles',
      desc: 'Skip auto captions',
    },
  };

  const storedCaptionStyle = localStorage.getItem('sp_caption_preset');
  let selectedCaptionStyle = ['none', 'opus_bold', 'hormozi_green', 'clean_minimal', 'longform_clean', 'opus_box'].includes(storedCaptionStyle)
    ? storedCaptionStyle
    : 'opus_bold';
  let customCaptionOverride = '';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round2 = (v) => Math.round(v * 100) / 100;
  const round3 = (v) => Math.round(v * 1000) / 1000;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // Yield a real frame, not just a microtask, so video/canvas work cannot
  // monopolize input and painting on slower PCs.
  const yieldToBrowser = () => new Promise((resolve) => {
    const finish = () => setTimeout(resolve, 0);
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(finish);
    else finish();
  });

  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const rem = (s % 60).toFixed(1).padStart(4, '0');
    return `${m}:${rem}`;
  }

  // Register Red Circle Canvas Overlay Renderer inside ScreenPlay's canvas pass
  window.__spDrawAiOverlays = function (ctx, proj, curTime) {
    const actions = proj?.actions;
    if (!actions?.length) return;
    for (const act of actions) {
      if (act.kind !== 'circle' || !act.drawRedRing || act.disabled) continue;
      const start = act.start || 0;
      const dur = Math.max(0.1, act.duration || 1.5);
      if (curTime < start || curTime > start + dur) continue;

      const elapsed = curTime - start;
      const drawIn = clamp(elapsed / 0.30, 0, 1);
      const fadeOut = curTime > start + dur - 0.22 ? clamp((start + dur - curTime) / 0.22, 0, 1) : 1;

      const cx = (act.x ?? 0.5) * proj.width;
      const cy = (act.y ?? 0.5) * proj.height;
      const rx = Math.max(28, ((act.width ?? 0.22) * proj.width) * 0.5);
      const ry = Math.max(28, ((act.height ?? 0.22) * proj.height) * 0.5);

      ctx.save();
      ctx.globalAlpha = fadeOut;
      ctx.translate(cx, cy);
      ctx.rotate(((act.rotation || 0) * Math.PI) / 180);

      const lw = Math.max(5, Math.min(16, proj.width * 0.0065));
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.strokeStyle = act.ringColor || '#ef4444';
      ctx.shadowColor = 'rgba(239, 68, 68, 0.65)';
      ctx.shadowBlur = lw * 1.8;

      const endAng = -Math.PI / 2 + drawIn * Math.PI * 2.08;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, -Math.PI / 2, endAng);
      ctx.stroke();

      // Subtle second inner highlight stroke for hand-drawn pop
      if (drawIn > 0.6) {
        ctx.globalAlpha = fadeOut * 0.35;
        ctx.lineWidth = lw * 0.5;
        ctx.beginPath();
        ctx.ellipse(2, -1, rx * 1.03, ry * 1.03, 0.06, -Math.PI / 2, endAng);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      button:has(> img[src*="screenplay-icon.svg"]),
      div:has(> img[src*="screenplay-icon.svg"]),
      svg.lucide-sparkles {
        display: none !important;
      }
      .k-stage .stg-fp-addpill .fp-add,
      .k-stage .stg-fp-addpill .fp-add.cursor {
        --fp-add: #ffffff !important;
        background: #ffffff !important;
        color: #111113 !important;
        border-color: rgba(255,255,255,0.9) !important;
      }
      .k-stage .stg-fp-addpill .fp-add:hover,
      .k-stage .stg-fp-addpill .fp-add.cursor:hover {
        background: #e4e4e7 !important;
        color: #09090b !important;
      }
      #${BTN_ID}, #${CAP_BTN_ID} {
        position: fixed;
        z-index: 9999;
      }
      #${AI_MENU_ID} {
        position: fixed;
        z-index: 10075;
        width: 288px;
        padding: 10px;
        border-radius: 10px;
        background: var(--ui-card, #141416);
        border: 1px solid var(--ui-border, rgba(255,255,255,0.12));
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
        color: var(--ui-ink, #f4f4f5);
        font-family: var(--ui-font, inherit);
        font-size: 11.5px;
      }
      #${AI_MENU_ID} .sp-am-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 600;
        font-size: 11px;
        letter-spacing: 0.02em;
        color: var(--ui-ink-2, #a1a1aa);
        padding: 0 2px 8px;
        margin-bottom: 6px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
      }
      #${AI_MENU_ID} .sp-am-sec {
        padding: 6px 2px;
        border-bottom: 1px solid rgba(255,255,255,0.06);
      }
      #${AI_MENU_ID} .sp-am-sec:last-of-type {
        border-bottom: none;
        margin-bottom: 6px;
      }
      #${AI_MENU_ID} .sp-am-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      #${AI_MENU_ID} .sp-am-lbl {
        font-size: 11.5px;
        font-weight: 500;
        color: var(--ui-ink, #e4e4e7);
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        user-select: none;
      }
      #${AI_MENU_ID} .sp-sw {
        appearance: none;
        -webkit-appearance: none;
        width: 28px;
        height: 16px;
        border-radius: 999px;
        background: rgba(255,255,255,0.12);
        border: 1px solid rgba(255,255,255,0.14);
        position: relative;
        cursor: pointer;
        transition: background 0.14s ease, border-color 0.14s ease;
        flex-shrink: 0;
      }
      #${AI_MENU_ID} .sp-sw::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 2px;
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: #a1a1aa;
        transition: transform 0.14s ease, background 0.14s ease;
      }
      #${AI_MENU_ID} .sp-sw:checked {
        background: #ffffff;
        border-color: #ffffff;
      }
      #${AI_MENU_ID} .sp-sw:checked::after {
        transform: translateX(12px);
        background: #111113;
      }
      #${AI_MENU_ID} .sp-seg {
        display: inline-flex;
        padding: 2px;
        border-radius: 6px;
        background: var(--ui-field, rgba(255,255,255,0.05));
        border: 1px solid rgba(255,255,255,0.08);
        gap: 2px;
        margin-top: 6px;
      }
      #${AI_MENU_ID} .sp-seg-btn {
        padding: 3px 8px;
        border-radius: 4px;
        border: none;
        background: transparent;
        color: var(--ui-ink-2, #a1a1aa);
        font-size: 10.5px;
        font-weight: 500;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
      }
      #${AI_MENU_ID} .sp-seg-btn:hover { color: #ffffff; }
      #${AI_MENU_ID} .sp-seg-btn.active {
        background: rgba(255,255,255,0.13);
        color: #ffffff;
        font-weight: 600;
      }
      #${AI_MENU_ID} .sp-am-inp {
        width: 100%;
        margin-top: 5px;
        padding: 4px 7px;
        border-radius: 5px;
        background: var(--ui-field, rgba(255,255,255,0.05));
        border: 1px solid rgba(255,255,255,0.10);
        color: var(--ui-ink, #f4f4f5);
        font-size: 10.5px;
        outline: none;
      }
      #${AI_MENU_ID} .sp-am-inp:focus {
        border-color: rgba(255,255,255,0.28);
      }
      #${CAP_MENU_ID} {
        position: fixed;
        z-index: 10070;
        width: 268px;
        padding: 8px;
        border-radius: 10px;
        background: var(--ui-card, #141416);
        border: 1px solid var(--ui-border, rgba(255,255,255,0.14));
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.6);
        color: var(--ui-ink, #f4f4f5);
        font-family: var(--ui-font, inherit);
        font-size: 11.5px;
      }
      #${CAP_MENU_ID} .sp-cap-hdr {
        font-size: 11px;
        font-weight: 600;
        color: var(--ui-ink-2, #a1a1aa);
        padding: 2px 6px 6px;
      }
      #${CAP_MENU_ID} .sp-cap-opt {
        width: 100%;
        text-align: left;
        background: transparent;
        border: 1px solid transparent;
        border-radius: 7px;
        padding: 6px 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        color: var(--ui-ink, #f4f4f5);
      }
      #${CAP_MENU_ID} .sp-cap-opt:hover {
        background: var(--ui-field, rgba(255,255,255,0.07));
      }
      #${CAP_MENU_ID} .sp-cap-opt.active {
        background: var(--ui-field, rgba(255,255,255,0.10));
        border-color: rgba(255,255,255,0.22);
      }
      #${CAP_MENU_ID} .sp-cap-sub {
        display: block;
        font-size: 10px;
        color: var(--ui-ink-2, #a1a1aa);
        margin-top: 1px;
      }
      #${CAP_MENU_ID} .sp-cap-swatch {
        width: 12px;
        height: 12px;
        border-radius: 999px;
        flex-shrink: 0;
        border: 1px solid rgba(255,255,255,0.25);
      }
      #${CAP_MENU_ID} .sp-cap-input {
        width: 100%;
        margin-top: 6px;
        padding: 6px 8px;
        border-radius: 6px;
        background: var(--ui-field, #1e1e22);
        border: 1px solid var(--ui-border, rgba(255,255,255,0.12));
        color: var(--ui-ink, #ffffff);
        font-size: 11px;
        outline: none;
      }
      #${LAYER_ID} {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 10050;
        overflow: hidden;
      }
      .sp-agent-cursor {
        position: fixed;
        top: 0;
        left: 0;
        pointer-events: none;
        will-change: transform, opacity;
        transition: opacity 0.18s ease;
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.55));
      }
      .sp-agent-cursor svg {
        display: block;
      }
      .sp-agent-pill {
        position: relative;
        left: 12px;
        top: -2px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 7px;
        color: #ffffff;
        font-family: var(--ui-font, Inter, system-ui, sans-serif);
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.15;
        letter-spacing: -0.01em;
        white-space: nowrap;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
      }
      .sp-water-ring {
        position: fixed;
        pointer-events: none;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        border-radius: 999px;
        border: 2px solid #e85336;
        opacity: 0;
        transform: scale(0.2);
      }
      @keyframes spWaterWave {
        0% { opacity: 0.92; transform: scale(0.25); border-width: 2.5px; }
        65% { opacity: 0.45; transform: scale(1.7); border-width: 1.5px; }
        100% { opacity: 0; transform: scale(2.45); border-width: 1px; }
      }
      #${JUDGE_GUI_ID} {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 10065;
        width: 332px;
        max-height: 360px;
        display: flex;
        flex-direction: column;
        border-radius: 12px;
        background: var(--ui-card, #141416);
        border: 1px solid var(--ui-border, rgba(255,255,255,0.14));
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65);
        color: var(--ui-ink, #f4f4f5);
        font-family: var(--ui-font, inherit);
        font-size: 12px;
        overflow: hidden;
      }
      #${JUDGE_GUI_ID} .sp-jg-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        border-bottom: 1px solid var(--ui-border, rgba(255,255,255,0.08));
      }
      #${JUDGE_GUI_ID} .sp-jg-title {
        display: flex;
        align-items: center;
        gap: 7px;
        font-weight: 600;
      }
      #${JUDGE_GUI_ID} .sp-jg-score {
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(16, 185, 129, 0.16);
        color: #34d399;
      }
      #${JUDGE_GUI_ID} .sp-jg-close {
        background: transparent;
        border: none;
        color: var(--ui-ink-2, #a1a1aa);
        cursor: pointer;
        font-size: 15px;
        line-height: 1;
        padding: 2px 5px;
      }
      #${JUDGE_GUI_ID} .sp-jg-close:hover { color: #ffffff; }
      #${JUDGE_GUI_ID} .sp-jg-body {
        padding: 10px 12px;
        overflow-y: auto;
        display: grid;
        gap: 6px;
        max-height: 220px;
      }
      #${JUDGE_GUI_ID} .sp-jg-item {
        padding: 7px 9px;
        border-radius: 7px;
        background: var(--ui-field, rgba(255,255,255,0.05));
        border: 1px solid rgba(255,255,255,0.06);
        font-size: 11px;
        line-height: 1.35;
      }
      #${JUDGE_GUI_ID} .sp-jg-item strong {
        color: #ffffff;
        font-variant-numeric: tabular-nums;
      }
      #${JUDGE_GUI_ID} .sp-jg-foot {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        padding: 10px 12px;
        border-top: 1px solid var(--ui-border, rgba(255,255,255,0.08));
      }
    `;
    document.head.appendChild(style);
  }

  function hideLogoFallback() {
    document.querySelectorAll('img[src*="screenplay-icon.svg"]').forEach((img) => {
      const box = img.closest('button, div');
      if (box) box.style.setProperty('display', 'none', 'important');
    });
  }

  function createAgentCursors() {
    let layer = document.getElementById(LAYER_ID);
    if (layer) layer.remove();
    layer = document.createElement('div');
    layer.id = LAYER_ID;

    const makeCursor = (label, pointerColor, pillColor) => {
      const el = document.createElement('div');
      el.className = 'sp-agent-cursor';
      el.style.opacity = '0';
      el.innerHTML = `
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
          <path d="M2.5 2L17.5 11.2L10.3 12.9L7.1 19.6L2.5 2Z" fill="${pointerColor}" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
        </svg>
        <div class="sp-agent-pill" style="background:${pillColor}">${label}</div>
      `;
      layer.appendChild(el);
      return {
        el,
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.4,
        tx: window.innerWidth * 0.5,
        ty: window.innerHeight * 0.4,
        show() { el.style.opacity = '1'; },
        hide() { el.style.opacity = '0'; },
        snapTo(x, y) {
          this.x = this.tx = x;
          this.y = this.ty = y;
          el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        },
        setTarget(x, y) {
          this.tx = x;
          this.ty = y;
          el.style.opacity = '1';
        },
        setLabel(txt) {
          const p = el.querySelector('.sp-agent-pill');
          if (p) p.textContent = txt;
        },
      };
    };

    const viewing = makeCursor('Viewing', '#e85336', '#d6452b');
    const autocut = makeCursor('Cutting', '#f59e0b', '#d97706');
    const autoconfig = makeCursor('Config', '#06b6d4', '#0891b2');
    const editing = makeCursor('Editing', '#3b82f6', '#2563eb');
    const subtitles = makeCursor('Subtitles', '#a855f7', '#7e22ce');
    const judging = makeCursor('Judging', '#10b981', '#067d4c');

    document.body.appendChild(layer);

    let alive = true;
    let moveBoost = 0.28;
    const all = [viewing, autocut, autoconfig, editing, subtitles, judging];
    const tick = () => {
      if (!alive) return;
      for (const c of all) {
        c.x += (c.tx - c.x) * moveBoost;
        c.y += (c.ty - c.y) * moveBoost;
        c.el.style.transform = `translate3d(${Math.round(c.x)}px, ${Math.round(c.y)}px, 0)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const spawnWaterRipples = (x, y, color = '#e85336') => {
      if (!layer.isConnected) return;
      for (let w = 0; w < 3; w++) {
        setTimeout(() => {
          if (!layer.isConnected) return;
          const ring = document.createElement('div');
          ring.className = 'sp-water-ring';
          ring.style.borderColor = color;
          ring.style.left = `${Math.round(x)}px`;
          ring.style.top = `${Math.round(y)}px`;
          ring.style.animation = 'spWaterWave 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards';
          layer.appendChild(ring);
          setTimeout(() => ring.remove(), 680);
        }, w * 115);
      }
    };

    return {
      viewing,
      autocut,
      autoconfig,
      editing,
      subtitles,
      judging,
      hideAll() {
        for (const c of all) c.hide();
      },
      rippleClick(x, y, color) {
        spawnWaterRipples(x, y, color);
      },
      pulseClick(x, y, color) {
        spawnWaterRipples(x, y, color);
      },
      setMoveSpeed() {
        moveBoost = 0.22;
      },
      async waitArrival(cursor, tx, ty, minWaitMs = 95, maxWaitMs = 340) {
        if (!cursor) return;
        const startMs = performance.now();
        await sleep(minWaitMs);
        while (alive && performance.now() - startMs < maxWaitMs) {
          if (Math.hypot(cursor.x - tx, cursor.y - ty) <= 10) break;
          await sleep(16);
        }
      },
      destroy() {
        alive = false;
        layer.style.opacity = '0';
        layer.style.transition = 'opacity 0.25s ease';
        setTimeout(() => layer.remove(), 260);
      },
    };
  }

  function getStageRect() {
    const stage = document.querySelector('[data-stage] canvas') || document.querySelector('canvas') || document.querySelector('[data-stage]');
    const r = stage ? stage.getBoundingClientRect() : new DOMRect(window.innerWidth * 0.25, 80, window.innerWidth * 0.5, window.innerHeight * 0.45);
    const left = clamp(r.left, 8, Math.max(12, window.innerWidth - 120));
    const top = clamp(r.top, 8, Math.max(12, window.innerHeight - 120));
    const right = clamp(r.right, left + 80, window.innerWidth - 8);
    const bottom = clamp(r.bottom, top + 60, window.innerHeight - 8);
    return new DOMRect(left, top, right - left, bottom - top);
  }

  function getInspectorPoint() {
    const insp = document.querySelector('.ins-root') || document.querySelector('.ins-scroll');
    if (insp) {
      const r = insp.getBoundingClientRect();
      return { x: r.left + r.width * 0.48, y: r.top + Math.min(220, r.height * 0.38) };
    }
    return { x: window.innerWidth - 180, y: 240 };
  }

  function getBlockElementCenter(blkId, targetTime = null) {
    if (targetTime != null) scrollTimelineToTime(targetTime);
    if (!blkId) return null;
    try {
      const el = document.querySelector(`[data-v2-item="${CSS.escape(blkId)}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return null;
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const tlScroll = document.querySelector('[data-timeline-scroll]');
      if (tlScroll) {
        const tr = tlScroll.getBoundingClientRect();
        if (cx < tr.left + 8 || cx > tr.right - 8 || cy < tr.top + 4 || cy > tr.bottom - 4) {
          return null;
        }
      }
      return { x: cx, y: cy, rect: r };
    } catch {
      return null;
    }
  }

  function scrollTimelineToTime(targetTime) {
    const tlScroll = document.querySelector('[data-timeline-scroll]');
    if (!tlScroll || !window.__spAxis || typeof window.__spAxis.xOf !== 'function') return;
    const rawX = window.__spAxis.xOf(targetTime);
    const viewW = tlScroll.clientWidth;
    if (!Number.isFinite(rawX) || viewW <= 0) return;
    const curL = tlScroll.scrollLeft || 0;
    if (rawX < curL + 70 || rawX > curL + viewW - 95) {
      tlScroll.scrollLeft = Math.max(0, Math.round(rawX - viewW * 0.42));
    }
  }

  // Exact timeline X/Y using window.__spAxis inside [data-timeline-scroll] or playhead needle
  function getTimelinePoint(videoWinId, vStart, vDur, targetTime, rowType = 'camera') {
    scrollTimelineToTime(targetTime);
    const camLabel = document.querySelector('[title="Camera"]');
    const actLabel = document.querySelector('[title="Actions"]');
    const ruler = document.querySelector('[data-tour="render-range"]');
    const tlScroll = document.querySelector('[data-timeline-scroll]');

    let y = window.innerHeight * 0.75;
    if (rowType === 'actions' && actLabel) {
      const ar = actLabel.getBoundingClientRect();
      y = ar.top + ar.height * 0.5;
    } else if (camLabel) {
      const cr = camLabel.getBoundingClientRect();
      y = cr.top + cr.height * 0.5 + (rowType === 'video' ? 42 : 0);
    } else if (ruler) {
      y = ruler.getBoundingClientRect().bottom + (rowType === 'video' ? 88 : rowType === 'actions' ? 56 : 42);
    }

    const rulerY = ruler ? ruler.getBoundingClientRect().top + 14 : y - 36;

    // 1. Exact axis X coordinate inside [data-timeline-scroll]
    if (tlScroll && window.__spAxis && typeof window.__spAxis.xOf === 'function') {
      const tr = tlScroll.getBoundingClientRect();
      const rawX = window.__spAxis.xOf(targetTime);
      const x = tr.left + rawX - (tlScroll.scrollLeft || 0);
      if (Number.isFinite(x)) {
        return { x: clamp(x, tr.left + 8, Math.max(tr.left + 12, tr.right - 8)), y, rulerY };
      }
    }

    // 2. Fallback: find actual playhead vertical bar inside tlScroll after api.jr(targetTime)
    if (tlScroll) {
      const needle = Array.from(tlScroll.querySelectorAll('div')).find((d) => {
        const st = getComputedStyle(d);
        const r = d.getBoundingClientRect();
        return st.zIndex === '30' && r.height > 28 && r.width <= 6;
      });
      if (needle) {
        return { x: needle.getBoundingClientRect().left, y, rulerY };
      }
    }

    const rr = ruler ? ruler.getBoundingClientRect() : new DOMRect(120, y - 30, 600, 30);
    const frac = clamp((targetTime - vStart) / Math.max(0.1, vDur), 0, 1);
    return { x: rr.left + 80 + frac * Math.max(150, rr.width - 160), y, rulerY };
  }

  function renderCutTimelineMarkers(cuts = [], vStart = 0, originalDuration = 0, postCutDuration = 0, mapTime = (t) => t) {
    const tlScroll = document.querySelector('[data-timeline-scroll]');
    if (!tlScroll || !window.__spAxis || typeof window.__spAxis.xOf !== 'function') return;
    tlScroll.querySelector('[data-sp-ai-cut-marker-layer]')?.remove();
    if (!cuts.length) return;
    if (getComputedStyle(tlScroll).position === 'static') tlScroll.style.position = 'relative';
    const tr = tlScroll.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.dataset.spAiCutMarkerLayer = 'true';
    layer.style.cssText = `position:absolute;left:0;top:0;width:${Math.max(tlScroll.scrollWidth, tlScroll.clientWidth)}px;height:${Math.max(tlScroll.scrollHeight, tlScroll.clientHeight)}px;pointer-events:none;z-index:28;`;

    const axisStart = window.__spAxis.xOf(vStart);
    const axisEnd = window.__spAxis.xOf(vStart + Math.max(0.1, postCutDuration));
    const contentWidth = Math.max(180, axisEnd - axisStart);
    const videoPoint = getTimelinePoint(null, vStart, postCutDuration || originalDuration, vStart, 'video');
    const markerTop = videoPoint ? Math.max(4, videoPoint.y - tr.top + (tlScroll.scrollTop || 0) - 9) : Math.max(4, tlScroll.clientHeight * 0.5);

    for (const cut of cuts) {
      const cutDur = Math.max(0.05, (cut.end || 0) - (cut.start || 0));
      const before = mapTime(Math.max(0, (cut.start || 0) - 0.06));
      const after = mapTime((cut.end || 0) + 0.06);
      const mapped = before ?? after ?? 0;
      const x = window.__spAxis.xOf(vStart + clamp(mapped, 0, postCutDuration || originalDuration));
      if (!Number.isFinite(x)) continue;

      const isShort = cutDur < 0.9;
      const width = isShort ? 18 : clamp((cutDur / Math.max(0.1, originalDuration)) * contentWidth, 24, Math.max(28, contentWidth * 0.34));
      const height = isShort ? 18 : 20;
      const marker = document.createElement('div');
      marker.dataset.spAiCutMarker = 'true';
      marker.title = `Cut removed · ${cutDur.toFixed(1)}s`;
      marker.style.cssText = `position:absolute;left:${Math.round(x - (isShort ? width * 0.5 : 0))}px;top:${Math.round(markerTop)}px;width:${Math.round(width)}px;height:${height}px;border-radius:7px;background:#ef4444;border:1px solid #fecaca;box-shadow:0 0 0 1px rgba(127,29,29,.45),0 2px 8px rgba(239,68,68,.42);opacity:.96;`;
      layer.appendChild(marker);
    }
    tlScroll.appendChild(layer);
  }

  function findTimelineVideos(api) {
    const proj = api.project;
    const media = api.media || {};
    const actions = proj.actions || [];
    const closes = api.OH(actions);
    const videos = [];
    let activeWindows = 0;

    for (const act of actions) {
      if (act.kind !== 'spawn' || act.disabled) continue;
      activeWindows++;
      const comp = api.en(proj, act);
      const clips = comp?.clips || [];
      const videoClips = clips.filter((c) => {
        const m = media[c.mediaId];
        return c.kind === 'video' || c.kind === 'recording' || m?.kind === 'video' || m?.kind === 'recording';
      });
      const isRecTake = act.windowKind === 'record' || act.windowKind === 'recording';
      if (videoClips.length > 0 || isRecTake) {
        const span = api.Cw(act, closes, proj);
        const firstClip = videoClips[0];
        const asset = firstClip ? media[firstClip.mediaId] : null;
        const clipDur = videoClips.reduce((mx, c) => Math.max(mx, (c.start || 0) + (c.duration || 0)), 0);
        const dur = Math.max(0.5, !span.close && clipDur > 0 ? Math.max(span.duration || 0, clipDur) : (span.duration || clipDur || asset?.duration || 5));
        const scale = act.scale ?? 1;
        videos.push({
          win: act,
          comp,
          asset,
          clips: videoClips,
          clipOffset: firstClip?.offset || 0,
          start: act.start,
          end: act.start + dur,
          duration: dur,
          x: clamp(act.x ?? 0.5, 0.05, 0.95),
          y: clamp(act.y ?? 0.5, 0.05, 0.95),
          wNorm: clamp(((act.w || proj.width * 0.6) * scale) / Math.max(1, proj.width), 0.1, 1.5),
          hNorm: clamp(((act.h || proj.height * 0.6) * scale) / Math.max(1, proj.height), 0.1, 1.5),
        });
      }
    }

    if (!videos.length && Array.isArray(proj.clips)) {
      for (const c of proj.clips) {
        const m = media[c.mediaId];
        if (c.kind === 'video' || c.kind === 'recording' || m?.kind === 'video' || m?.kind === 'recording') {
          const dur = Math.max(0.5, c.duration || m?.duration || 5);
          videos.push({
            win: null,
            comp: null,
            asset: m,
            clips: [c],
            clipOffset: c.offset || 0,
            start: c.start || 0,
            end: (c.start || 0) + dur,
            duration: dur,
            x: 0.5,
            y: 0.5,
            wNorm: 0.85,
            hNorm: 0.85,
          });
        }
      }
    }

    return { videos, activeWindows };
  }

  // Imported files are persisted as media metadata, while the editor keeps the
  // actual File/Blob behind a live object URL on the stage video element. Use
  // that same playable URL for Whisper, waveform decoding, and frame analysis
  // when media.url is unavailable after a reload.
  function resolvePlayableVideoUrl(video) {
    const direct = video?.asset?.url || video?.asset?.src;
    if (direct) return direct;
    const wantedDur = Number(video?.asset?.duration || video?.duration || 0);
    const candidates = Array.from(document.querySelectorAll('video'))
      .map((el) => ({ el, src: el.currentSrc || el.src, duration: Number(el.duration || 0) }))
      .filter((x) => x.src && x.duration > 0);
    if (!candidates.length) return null;
    const exact = candidates.find((x) => wantedDur > 0 && Math.abs(x.duration - wantedDur) < 0.08);
    return (exact || candidates[0]).src;
  }

  function normalizeVideoWorkspace(api) {
    const proj = api.project;
    if (!proj) return;

    // Keep the preview controls at the user's requested quality. These values
    // are re-applied during workspace normalization so saved projects cannot
    // silently switch the editor back to half-resolution / sampled preview.
    if (api.state) {
      // The base editor maps 1 => Full, 0.5 => 1/2, and 0.25 => 1/4.
      // Write through its real setter on every normalization; never infer the
      // display label from a stale mirror value.
      if (typeof api.w$ === 'function') api.w$(1);
      api.state.previewRes = 1;
      api.state.everyFrame = true;
      try { localStorage.setItem('stageos.everyFrame', '1'); } catch {}
    }

    if (proj.wallpaper && proj.wallpaper.kind === 'preset' && !proj.wallpaper.color) {
      proj.wallpaper = { ...proj.wallpaper, url: null, color: '#000000' };
    }

    // Older saved projects and some imported clips do not carry the newer
    // zKeyframes field. The renderer spreads this field during trim/render,
    // so normalize it before any AI or render operation can touch the clip.
    for (const comp of Object.values(proj.compositions || {})) {
      for (const clip of comp?.clips || []) {
        if (!Array.isArray(clip.zKeyframes)) clip.zKeyframes = [];
      }
    }

    let { videos } = findTimelineVideos(api);
    // Repeated AI smoke tests can leave byte-for-byte duplicate windows in a
    // saved project. Rendering those identical videos in parallel is a major
    // playback killer. Only remove exact duplicates: same media, start, and
    // duration. Deliberately repeated clips at different times remain intact.
    const seenVideoWindows = new Set();
    for (const video of videos) {
      const mediaId = video.clips?.[0]?.mediaId || video.asset?.id || video.mediaId || '';
      const key = `${mediaId}|${round3(video.start)}|${round3(video.duration)}`;
      if (!key.startsWith('|') && seenVideoWindows.has(key) && video.win?.id && typeof api.ro === 'function') {
        try { api.ro(video.win.id); } catch {}
      } else if (!key.startsWith('|')) {
        seenVideoWindows.add(key);
      }
    }
    if (seenVideoWindows.size < videos.length) videos = findTimelineVideos(api).videos;
    if (videos.length === 1 && videos[0].win) {
      const v = videos[0];
      const win = v.win;
      const asset = v.asset;
      const fullEnd = +(v.start + v.duration).toFixed(4);
      if ((proj.duration === 10 || fullEnd > proj.duration) && fullEnd > 0 && typeof api.WV === 'function') {
        api.WV(fullEnd);
      }
      if (asset && asset.width > 0 && asset.height > 0 && proj.width === 2000 && proj.height === 2000) {
        proj.width = asset.width;
        proj.height = asset.height;
      }
      if (win.style !== 'plain' || win.w !== proj.width || win.h !== proj.height || win.windowRadius !== 0) {
        Object.assign(win, {
          style: 'plain',
          showTitle: false,
          windowRadius: 0,
          contentRadius: 0,
          shadow: null,
          bgColor: '#000000',
          x: 0.5,
          y: 0.5,
          w: proj.width,
          h: proj.height,
          scale: 1,
        });
        const comp = api.en(proj, win);
        if (comp) {
          comp.width = proj.width;
          comp.height = proj.height;
          if (typeof api.IS === 'function') {
            for (const clip of comp.clips || []) {
              if (clip.kind === 'video' || clip.kind === 'recording') {
                api.IS(comp, clip);
              }
            }
          }
        }
        v.x = 0.5;
        v.y = 0.5;
        v.wNorm = 1;
        v.hNorm = 1;
      }
    }
  }

  // Playback may disable expensive compositing temporarily, but must not
  // downgrade preview resolution or switch off Every-frame mode.
  function installPlaybackPerformanceGuard(api) {
    if (!api?.vS || api.vS.__spPlaybackGuard) return;
    const originalPlay = api.vS;
    const originalPause = api.Rn;
    let saved = null;
    const guardedPlay = (...args) => {
      if (!saved) {
        saved = {
          compositionEffects: api.state?.compositionEffects,
        };
      }
      try {
        if (api.state) {
          api.state.compositionEffects = false;
        }
      } catch {}
      return originalPlay(...args);
    };
    const guardedPause = (...args) => {
      const result = originalPause?.(...args);
      if (saved && api.state) {
        api.state.compositionEffects = saved.compositionEffects;
        api.state.previewRes = 1;
        api.state.everyFrame = true;
        try { localStorage.setItem('stageos.everyFrame', '1'); } catch {}
        if (typeof api.w$ === 'function') api.w$(1);
        saved = null;
      }
      return result;
    };
    guardedPlay.__spPlaybackGuard = true;
    api.vS = guardedPlay;
    if (originalPause) api.Rn = guardedPause;
  }

  async function decodeAudioTrack(assetUrl, clipOffset, clipDur, minSilenceSec = 0.75) {
    if (!assetUrl) return null;
    let ctx;
    try {
      const resp = await fetch(assetUrl);
      const buf = await resp.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const isMp4 = bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
      if (isMp4) {
        let hasAudioBox = false;
        for (let i = 0; i + 4 <= bytes.length; i++) {
          if (bytes[i] === 0x73 && bytes[i + 1] === 0x6f && bytes[i + 2] === 0x75 && bytes[i + 3] === 0x6e) {
            hasAudioBox = true;
            break;
          }
        }
        if (!hasAudioBox) return { bins: [], fluxes: [], binSec: 0.1, p20: 0, median: 0, p75: 0, p90: 0, maxRms: 0, silentSpans: [], hasAudio: false };
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      const decoded = await Promise.race([
        ctx.decodeAudioData(buf),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Audio decode timeout')), 8000)),
      ]);
      const ch0 = decoded.getChannelData(0);
      const sr = decoded.sampleRate;
      const binSec = 0.1;
      const binSize = Math.max(1, Math.floor(sr * binSec));
      const startSample = Math.max(0, Math.floor(clipOffset * sr));
      const endSample = Math.min(ch0.length, Math.floor((clipOffset + clipDur) * sr));
      const bins = [];
      const fluxes = [];

      for (let i = startSample; i + binSize <= endSample; i += binSize) {
        let sumSq = 0;
        let diffSum = 0;
        let prevV = ch0[i] || 0;
        for (let j = 0; j < binSize; j += 4) {
          const v = ch0[i + j];
          sumSq += v * v;
          diffSum += Math.abs(v - prevV);
          prevV = v;
        }
        bins.push(Math.sqrt(sumSq / (binSize / 4)));
        fluxes.push(diffSum / (binSize / 4));
      }
      if (bins.length < 4) return null;

      const sorted = [...bins].sort((a, b) => a - b);
      const p15 = sorted[Math.floor(sorted.length * 0.15)] || 0.0003;
      const p20 = sorted[Math.floor(sorted.length * 0.20)] || 0.0005;
      const median = sorted[Math.floor(sorted.length * 0.50)] || 0.001;
      const p75 = sorted[Math.floor(sorted.length * 0.75)] || median * 1.35;
      const p90 = sorted[Math.floor(sorted.length * 0.90)] || median * 1.75;
      const maxRms = sorted[sorted.length - 1] || 0.01;

      // Detect silence ("0 talking") spans >= minSilenceSec safely without cutting normal quiet voice
      const silenceThresh = Math.max(0.0022, Math.min(median * 0.24, p15 * 1.45));
      const silentSpans = [];
      let silStart = null;
      for (let i = 0; i < bins.length; i++) {
        if (bins[i] < silenceThresh) {
          if (silStart === null) silStart = i * binSec;
        } else if (silStart !== null) {
          const silEnd = i * binSec;
          if (silEnd - silStart >= minSilenceSec) {
            silentSpans.push({ start: round2(silStart + 0.10), end: round2(silEnd - 0.08) });
          }
          silStart = null;
        }
      }
      if (silStart !== null) {
        const silEnd = bins.length * binSec;
        if (silEnd - silStart >= minSilenceSec + 0.10) {
          silentSpans.push({ start: round2(silStart + 0.10), end: round2(silEnd) });
        }
      }

      return {
        bins,
        fluxes,
        binSec,
        p20,
        median,
        p75,
        p90,
        maxRms,
        silentSpans,
        hasAudio: decoded.numberOfChannels > 0 && decoded.duration > 0,
      };
    } catch {
      return null;
    } finally {
      if (ctx) ctx.close().catch(() => {});
    }
  }

  function inspectAudioWindow(audio, relT) {
    if (!audio) return { rms: 0, energy: 0.45, onset: 1, speechBurst: false, isPeak: false, isStrongPeak: false, isPause: false };
    const idx = clamp(Math.floor(relT / audio.binSec), 0, audio.bins.length - 1);
    const aheadEnd = Math.min(audio.bins.length - 1, idx + 2);
    let localPeak = 0;
    let localFlux = 0;
    for (let i = idx; i <= aheadEnd; i++) {
      if (audio.bins[i] > localPeak) localPeak = audio.bins[i];
      if (audio.fluxes[i] > localFlux) localFlux = audio.fluxes[i];
    }

    // Local 8-second rolling window normalization so long 4-min videos detect peaks in every minute!
    const winLo = Math.max(0, idx - 40);
    const winHi = Math.min(audio.bins.length - 1, idx + 40);
    let winSum = 0;
    let winMax = 0.005;
    let winCnt = 0;
    for (let i = winLo; i <= winHi; i++) {
      const b = audio.bins[i];
      winSum += b;
      if (b > winMax) winMax = b;
      winCnt++;
    }
    const winMean = winCnt ? winSum / winCnt : audio.median;
    const prevStart = Math.max(0, idx - 6);
    let prevSum = 0;
    let prevCount = 0;
    for (let i = prevStart; i < idx; i++) {
      prevSum += audio.bins[i];
      prevCount++;
    }
    const prevMean = prevCount ? prevSum / prevCount : winMean;
    const prevImm = idx > 0 ? audio.bins[idx - 1] : prevMean;
    const onset = localPeak / Math.max(0.002, Math.min(prevMean, prevImm * 1.15));
    const energy = clamp((localPeak - audio.p20 * 0.8) / Math.max(1e-4, Math.max(winMax, audio.p75) - audio.p20 * 0.8), 0, 1);
    const isJump = localPeak > prevMean * 1.24 && localPeak > Math.min(audio.median, winMean) * 1.02;
    const isOnsetSpike = onset >= 1.42 && localPeak >= winMean * 0.90;
    const isPeak = (localPeak >= winMean * 1.32 && isJump) || localPeak >= Math.min(audio.p90, winMax * 0.88) || isOnsetSpike;
    const isStrongPeak = (localPeak >= winMax * 0.86 && isJump) || (localPeak >= winMean * 1.35 && onset >= 1.68);
    const speechBurst = localPeak >= Math.min(audio.median, winMean) * 0.88 && localFlux > 0.006;
    const isPause = audio.bins[idx] <= Math.max(audio.p20, winMean * 0.45) && audio.bins[Math.min(audio.bins.length - 1, idx + 1)] <= Math.max(audio.p20 * 1.25, winMean * 0.55) && prevMean > winMean * 0.82;
    return { rms: localPeak, energy, onset, speechBurst, isPeak, isStrongPeak, isPause };
  }

  function mapSubjectToCamera(win, subjX, subjY, zoom) {
    const deskX = win.x + (subjX - 0.5) * win.wNorm;
    const deskY = win.y + (subjY - 0.5) * win.hNorm;
    const halfView = 0.5 / zoom;
    const halfW = win.wNorm * 0.5;
    const halfH = win.hNorm * 0.5;
    return {
      x: round3(halfView < halfW ? clamp(deskX, win.x - halfW + halfView, win.x + halfW - halfView) : win.x),
      y: round3(halfView < halfH ? clamp(deskY, win.y - halfH + halfView, win.y + halfH - halfView) : win.y),
    };
  }

  function createAnalyzerVideo(assetUrl) {
    if (!assetUrl) return Promise.resolve(null);
    return new Promise((resolve) => {
      const v = document.createElement('video');
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.setAttribute('aria-hidden', 'true');
      v.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:16px;height:16px;opacity:0.001;pointer-events:none;';
      document.body.appendChild(v);
      let settled = false;
      const cleanup = () => {
        v.onloadeddata = null;
        v.oncanplay = null;
        v.onerror = null;
      };
      const done = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        if (!ok) {
          try { v.removeAttribute('src'); v.load(); } catch {}
          v.remove();
        }
        resolve(ok ? v : null);
      };
      const timer = setTimeout(() => done(v.readyState >= 2), 8000);
      v.onloadeddata = () => done(true);
      v.oncanplay = () => done(true);
      v.onerror = () => done(false);
      v.src = assetUrl;
      v.load();
      if (v.readyState >= 2) done(true);
    });
  }

  // Spatial 8x6 grid with color-class & edge detection
  async function sampleSpatialFrame(videoEl, seekT, canvas, ctx, prevPixels, stageCanvas) {
    if (!stageCanvas && !videoEl) {
      return {
        subjX: 0.5, subjY: 0.36, objX: 0.5, objY: 0.36,
        greenObj: null, brightObj: null,
        hasOffCenterObject: false, objectWorth: 0.4, motion: 0.03, isCut: false, pixels: prevPixels,
      };
    }
    try {
      const W = canvas.width;
      const H = canvas.height;
      if (videoEl) {
        const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 10;
        const target = clamp(seekT, 0, Math.max(0, dur - 0.04));
        if (!Number.isFinite(videoEl.currentTime) || Math.abs(videoEl.currentTime - target) > 0.035) {
          await new Promise((resolve) => {
            let finished = false;
            let timer;
            const finish = () => {
              if (finished) return;
              finished = true;
              clearTimeout(timer);
              videoEl.removeEventListener('seeked', finish);
              videoEl.removeEventListener('error', finish);
              resolve();
            };
            timer = setTimeout(finish, 350);
            videoEl.addEventListener('seeked', finish, { once: true });
            videoEl.addEventListener('error', finish, { once: true });
            try { videoEl.currentTime = target; } catch { finish(); }
          });
        }
        if (videoEl.readyState >= 2) {
          ctx.drawImage(videoEl, 0, 0, W, H);
        } else if (stageCanvas && stageCanvas.width > 0 && stageCanvas.height > 0) {
          ctx.drawImage(stageCanvas, 0, 0, W, H);
        }
      } else if (stageCanvas && stageCanvas.width > 0 && stageCanvas.height > 0) {
        ctx.drawImage(stageCanvas, 0, 0, W, H);
      }
      const img = ctx.getImageData(0, 0, W, H).data;

      let bgR = 0, bgG = 0, bgB = 0;
      const pxCount = W * H;
      for (let p = 0; p < img.length; p += 4) {
        bgR += img[p]; bgG += img[p + 1]; bgB += img[p + 2];
      }
      bgR /= pxCount; bgG /= pxCount; bgB /= pxCount;

      const COLS = 8, ROWS = 6;
      const cellEdge = new Float32Array(COLS * ROWS);
      const cellChroma = new Float32Array(COLS * ROWS);
      const cellNovel = new Float32Array(COLS * ROWS);
      const cellSkin = new Float32Array(COLS * ROWS);
      const cellGreen = new Float32Array(COLS * ROWS);
      const cellBright = new Float32Array(COLS * ROWS);
      const cellCount = new Float32Array(COLS * ROWS);

      let totalDiff = 0;
      let cutDiffs = 0;
      let faceWeightSum = 0, faceCx = 0, faceCy = 0;

      for (let py = 1; py < H - 1; py++) {
        const cy = Math.min(ROWS - 1, Math.floor((py / H) * ROWS));
        for (let px = 1; px < W - 1; px++) {
          const cx = Math.min(COLS - 1, Math.floor((px / W) * COLS));
          const cIdx = cy * COLS + cx;
          const i = (py * W + px) * 4;
          const r = img[i], g = img[i + 1], b = img[i + 2];

          const gx = Math.abs(img[i + 4] - img[i - 4]) + Math.abs(img[i + 5] - img[i - 3]);
          const gy = Math.abs(img[i + W * 4] - img[i - W * 4]) + Math.abs(img[i + W * 4 + 1] - img[i - W * 4 + 1]);
          const edge = (gx + gy) / 1020;
          const bgContrast = (Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB)) / 765;

          let diff = 0;
          if (prevPixels) {
            diff = (Math.abs(r - prevPixels[i]) + Math.abs(g - prevPixels[i + 1]) + Math.abs(b - prevPixels[i + 2])) / 765;
            totalDiff += diff;
            if (diff > 0.25) cutDiffs++;
          }

          const ny = py / H;
          const nx = px / W;
          const isSkin = r > 90 && g > 40 && b > 20 && r > g && r > b && (r - g) > 12 && Math.max(r, g, b) - Math.min(r, g, b) > 15;
          const isGreen = g > 50 && g > r * 1.07 && g > b * 1.12;
          const isBright = (r + g + b) / 3 > 190 && edge > 0.08;

          cellEdge[cIdx] += edge;
          cellChroma[cIdx] += bgContrast;
          cellNovel[cIdx] += diff;
          if (isSkin) cellSkin[cIdx] += 1;
          if (isGreen) cellGreen[cIdx] += 1;
          if (isBright) cellBright[cIdx] += 1;
          cellCount[cIdx] += 1;

          const faceBand = ny >= 0.14 && ny <= 0.56 && nx >= 0.20 && nx <= 0.80 ? 2.4 : 0.35;
          const fw = ((isSkin ? 5.0 : 0.25) + edge * 2.2 + diff * 3.0) * faceBand;
          faceWeightSum += fw;
          faceCx += nx * fw;
          faceCy += ny * fw;
        }
      }

      const subjX = faceWeightSum > 0 ? clamp(faceCx / faceWeightSum, 0.24, 0.76) : 0.5;
      const subjY = faceWeightSum > 0 ? clamp(faceCy / faceWeightSum, 0.22, 0.48) : 0.35;

      let bestObjScore = 0;
      let bestObjNovel = 0;
      let objX = subjX;
      let objY = subjY;
      let greenObj = null;
      let bestGreen = 0;
      let brightObj = null;
      let bestBright = 0;

      const isCornerOrEdge = (nx, ny) => (
        nx < 0.22 || nx > 0.72 || ny < 0.20 || ny > 0.68 ||
        ((nx < 0.28 || nx > 0.68) && (ny < 0.28 || ny > 0.64))
      );

      for (let cy = 0; cy < ROWS; cy++) {
        for (let cx = 0; cx < COLS; cx++) {
          const cIdx = cy * COLS + cx;
          const cnt = Math.max(1, cellCount[cIdx]);
          const eAvg = cellEdge[cIdx] / cnt;
          const nAvg = cellNovel[cIdx] / cnt;
          const sFrac = cellSkin[cIdx] / cnt;
          const gFrac = cellGreen[cIdx] / cnt;
          const bFrac = cellBright[cIdx] / cnt;

          const cellNx = (cx + 0.5) / COLS;
          const cellNy = (cy + 0.5) / ROWS;

          if (isCornerOrEdge(cellNx, cellNy)) continue;

          if (gFrac > 0.18 && eAvg > 0.04 && nAvg > 0.04 && prevPixels && gFrac + eAvg + nAvg * 2 > bestGreen) {
            bestGreen = gFrac + eAvg + nAvg * 2;
            greenObj = { x: cellNx, y: cellNy, score: clamp(bestGreen, 0, 1) };
          }
          if (bFrac > 0.20 && nAvg > 0.05 && prevPixels && bFrac + nAvg * 3 > bestBright) {
            bestBright = bFrac + nAvg * 3;
            brightObj = { x: cellNx, y: cellNy, score: clamp(bestBright, 0, 1) };
          }

          // Ignore static background objects/edges: require REAL pixel motion (>= 7.5%) and never boost off-subject walls/booms
          if (!prevPixels || nAvg < 0.075) continue;
          const objScore = nAvg * 4.5 + (sFrac > 0.12 ? 0.18 : 0);
          if (objScore > bestObjScore) {
            bestObjScore = objScore;
            bestObjNovel = nAvg;
            objX = cellNx;
            objY = cellNy;
          }
        }
      }

      const motion = prevPixels ? totalDiff / pxCount : 0;
      const isCut = prevPixels ? (cutDiffs / pxCount > 0.52 || motion > 0.24) : false;
      const distObj = Math.hypot(objX - subjX, objY - subjY);
      const objectWorth = clamp(bestObjScore * 1.35, 0, 1);
      const hasOffCenterObject = Boolean(prevPixels) && distObj > 0.18 && bestObjNovel >= 0.085 && objectWorth > 0.55;

      // Active spatial saliency driven purely by real inner-frame motion around subject
      let salSum = 0, salXSum = 0, salYSum = 0;
      for (let cy = 0; cy < ROWS; cy++) {
        for (let cx = 0; cx < COLS; cx++) {
          const cellNx = (cx + 0.5) / COLS;
          const cellNy = (cy + 0.5) / ROWS;
          if (isCornerOrEdge(cellNx, cellNy)) continue;
          const cIdx = cy * COLS + cx;
          const cnt = Math.max(1, cellCount[cIdx]);
          const nAvg = cellNovel[cIdx] / cnt;
          if (nAvg < 0.025) continue;
          const w = Math.pow(nAvg, 1.45) * 8.0 + (cellSkin[cIdx] / cnt) * 0.35;
          salSum += w;
          salXSum += cellNx * w;
          salYSum += cellNy * w;
        }
      }
      const salientX = salSum > 0.04 ? clamp(salXSum / salSum, 0.24, 0.70) : clamp(subjX, 0.26, 0.68);
      const salientY = salSum > 0.04 ? clamp(salYSum / salSum, 0.22, 0.66) : clamp(subjY, 0.24, 0.62);

      return {
        subjX, subjY,
        objX: clamp(objX, 0.20, 0.80),
        objY: clamp(objY, 0.18, 0.78),
        salientX,
        salientY,
        greenObj,
        brightObj,
        hasOffCenterObject,
        objectWorth,
        motion,
        isCut,
        pixels: new Uint8ClampedArray(img),
      };
    } catch {
      return {
        subjX: 0.5, subjY: 0.36, objX: 0.5, objY: 0.36, salientX: 0.5, salientY: 0.38,
        greenObj: null, brightObj: null,
        hasOffCenterObject: false, objectWorth: 0.4, motion: 0.03, isCut: false, pixels: prevPixels,
      };
    }
  }

  // Match spoken Whisper words against visual detections at that timestamp (NEVER invent fake objects when no words triggered!)
  function findVisualObjectMatch(wordsNearT, obs) {
    if (!wordsNearT?.length) return null;
    const text = wordsNearT.map((w) => w.text.toLowerCase()).join(' ');
    if (/\b(cactus|plant|tree|leaf|leaves|green|succulent|flower|bush|grass)\b/.test(text) && obs.greenObj) {
      return { x: obs.greenObj.x, y: obs.greenObj.y, label: 'Green object / cactus', worth: Math.max(0.75, obs.greenObj.score), ring: true };
    }
    if (/\b(phone|screen|laptop|monitor|chart|graph|button|text|app|code|website)\b/.test(text) && (obs.brightObj || obs.hasOffCenterObject)) {
      const target = obs.brightObj || { x: obs.objX, y: obs.objY };
      return { x: target.x, y: target.y, label: 'Screen / UI detail', worth: 0.78, ring: true };
    }
    if (/\b(look|this|here|see|watch|ring|microphone|mic|box|product|item|object|thing)\b/.test(text) && obs.hasOffCenterObject) {
      return { x: obs.objX, y: obs.objY, label: 'Highlighted item', worth: Math.max(0.68, obs.objectWorth), ring: true };
    }
    return null;
  }

  // Apply Auto Cut (split/trim out 0-talking silent gaps in comp.clips and ripple close!)
  function applyAutoCutSilence(api, primaryVideo, silentSpans) {
    if (!primaryVideo.comp || !primaryVideo.clips?.length || !silentSpans?.length) {
      return { cutsRemoved: 0, newDuration: primaryVideo.duration, mapTime: (t) => t };
    }

    const baseClip = primaryVideo.clips[0];
    const origOffset = baseClip.offset || 0;
    const origDur = primaryVideo.duration;

    // Build speech keep segments by subtracting silentSpans
    const keep = [];
    let cur = 0;
    for (const s of silentSpans) {
      if (s.start > cur + 0.25) {
        keep.push({ from: cur, to: s.start });
      }
      cur = Math.max(cur, s.end);
    }
    if (origDur > cur + 0.25) {
      keep.push({ from: cur, to: origDur });
    }

    if (keep.length <= 1 && (keep[0]?.to - keep[0]?.from || origDur) >= origDur - 0.3) {
      return { cutsRemoved: 0, newDuration: origDur, mapTime: (t) => t };
    }

    const newClips = [];
    let timelineCursor = 0;
    const mapping = [];

    for (const seg of keep) {
      const segDur = round2(seg.to - seg.from);
      if (segDur < 0.25) continue;
      newClips.push({
        ...api.Hn(baseClip),
        id: api.ht(),
        start: round2(timelineCursor),
        offset: round2(origOffset + seg.from),
        duration: segDur,
      });
      mapping.push({ origStart: seg.from, origEnd: seg.to, newStart: timelineCursor, dur: segDur });
      timelineCursor += segDur;
    }

    if (!newClips.length || timelineCursor < Math.max(1.5, origDur * 0.30)) {
      return { cutsRemoved: 0, newDuration: origDur, mapTime: (t) => t };
    }

    primaryVideo.comp.clips = newClips;
    primaryVideo.comp.duration = round2(timelineCursor);
    primaryVideo.clips = newClips;
    primaryVideo.duration = round2(timelineCursor);
    primaryVideo.end = primaryVideo.start + primaryVideo.duration;
    if (typeof api.WV === 'function' && (api.project.duration > primaryVideo.end + 0.5 || Math.abs(api.project.duration - origDur) < 0.25)) {
      api.WV(Math.max(1, round2(primaryVideo.end)));
    }

    const mapTime = (origT) => {
      for (const m of mapping) {
        if (origT >= m.origStart - 0.05 && origT <= m.origEnd + 0.05) {
          return clamp(m.newStart + (origT - m.origStart), 0, timelineCursor);
        }
      }
      return null;
    };

    return { cutsRemoved: silentSpans.length, newDuration: primaryVideo.duration, mapTime };
  }

  // Create Opus Clip style subtitles using ScreenPlay's native subtitleTracks + words karaoke
  function createOpusSubtitles(api, primaryVideo, wordChunks, presetKey, overrideText) {
    const preset = CAPTION_PRESETS[presetKey];
    if (!preset || preset.id === 'none') return 0;

    const proj = api.project;
    // Remove previous AI subtitle tracks/actions
    const existingTracks = Array.isArray(proj.subtitleTracks)
      ? proj.subtitleTracks
      : Object.values(proj.subtitleTracks || {});
    const prevSubIds = new Set(existingTracks.filter((t) => t?._aiEdit).map((t) => t.id));
    proj.actions = (proj.actions || []).filter((a) => !a._aiSub && !prevSubIds.has(a.trackId));
    proj.subtitleTracks = existingTracks.filter((t) => !t?._aiEdit);

    const track = api.k$('bottom');
    const chosenWordColor = (agentConfig.captionWordColor || preset.textColor || '#fde047').trim();
    track._aiEdit = true;
    track.name = preset.label;
    track.place = 'bottom';
    track.hidden = false;
    track.look = preset.look;
    track.textColor = chosenWordColor;
    track.bubbleColor = preset.bubbleColor;
    track.textLook = {
      ...preset.textLook,
      singleLine: true,
      outline: preset.look === 'text',
      baseColor: '#ffffff',
      highlightColor: chosenWordColor,
    };
    // k$('bottom') registers the track through the editor's native reactive path.
    // Do not push it again: duplicate IDs create stale/invisible subtitle rows.

    let words = wordChunks || [];
    if (overrideText && overrideText.trim()) {
      const tokens = overrideText.trim().split(/\s+/);
      const sliceDur = primaryVideo.duration / Math.max(1, tokens.length);
      words = tokens.map((w, idx) => ({
        text: w,
        start: round2(idx * sliceDur),
        end: round2((idx + 1) * sliceDur),
      }));
    }

    if (!words.length) return 0;

    const cleanWords = words
      .map((w) => ({
        ...w,
        text: (preset.uppercase ? String(w.text).toUpperCase() : String(w.text)).trim(),
      }))
      .filter((w) => w.text.length > 0);
    if (!cleanWords.length) return 0;

    // Group strictly into 1-line batches of at most 3 words before starting a new batch
    const maxWords = preset.maxWords || 3;
    const batches = [];
    for (let i = 0; i < cleanWords.length; i += maxWords) {
      const slice = cleanWords.slice(i, i + maxWords);
      if (slice.length) batches.push(slice);
    }

    const vStart = primaryVideo.start;
    const vEnd = vStart + primaryVideo.duration;
    let count = 0;
    for (let idx = 0; idx < batches.length; idx++) {
      const slice = batches[idx];
      const nextSlice = batches[idx + 1];
      const bStart = Math.max(vStart, vStart + (slice[0].start || 0));
      const nextT = nextSlice ? (vStart + (nextSlice[0].start || 0)) : (vStart + (slice[slice.length - 1].end || slice[slice.length - 1].start + 0.5) + 1.0);
      const bEnd = Math.min(vEnd, nextT);
      if (bEnd - bStart < 0.05) continue;

      const relWords = slice.map((w) => ({
        text: w.text,
        start: Math.max(0, (vStart + (w.start || 0)) - bStart),
        end: Math.max(0.05, (vStart + (w.end || w.start + 0.35)) - bStart),
      }));
      const subAction = typeof api.P0e === 'function'
        ? api.P0e(track.id, bStart)
        : { id: api.ht(), kind: 'subtitle', trackId: track.id, start: bStart };
      Object.assign(subAction, {
        kind: 'subtitle',
        trackId: track.id,
        _aiEdit: true,
        _aiSub: true,
        start: bStart,
        duration: bEnd - bStart,
        text: relWords.map((w) => w.text).join(' '),
        words: relWords,
      });
      proj.actions = Array.isArray(proj.actions) ? proj.actions : [];
      if (!proj.actions.some((a) => a.id === subAction.id)) proj.actions.push(subAction);
      count++;
    }
    try { api.Cl(); } catch {}
    return count;
  }

  // Judging Agent Dynamic Evaluation + Real Measured Critique + Tell Edit Agent
  function evaluateAndShowFeedback(api, primaryVideo, observations, appliedBlocks, cursors, onTellEditAgent) {
    const dur = Math.max(0.5, primaryVideo.duration);
    const camBlocks = appliedBlocks.filter((b) => b.kind === 'camTransform').sort((a, b) => a.start - b.start);
    const mbBlocks = appliedBlocks.filter((b) => b.kind === 'motionBlur');
    const shakeBlocks = appliedBlocks.filter((b) => b.kind === 'camNoise');
    const circleBlocks = appliedBlocks.filter((b) => b.kind === 'circle');

    const issues = [];

    // 1. Measure real vocal-sync alignment (% of cuts/zooms near vocal peaks or motion spikes)
    let syncedCount = 0;
    for (const c of camBlocks) {
      const rel = c.start - primaryVideo.start;
      const near = observations.some((o) => Math.abs(o.relT - rel) <= 0.45 && (o.aWin?.isPeak || o.isCut || o.motion >= 0.07 || o.matchedObj));
      if (near) syncedCount++;
    }
    const syncPct = camBlocks.length ? Math.round((syncedCount / camBlocks.length) * 100) : 0;

    // 2. Measure zoom dynamic variety & monotone detection
    const zooms = camBlocks.map((c) => Number(c.zoom) || 1);
    const minZ = zooms.length ? Math.min(...zooms) : 1;
    const maxZ = zooms.length ? Math.max(...zooms) : 1;
    const zoomSpan = round2(maxZ - minZ);

    // 3. Measure timeline coverage & static holes (> 4.2s)
    const lastRel = camBlocks.length ? (camBlocks[camBlocks.length - 1].start - primaryVideo.start) : 0;
    const tailReachPct = Math.round((lastRel / dur) * 100);
    let worstGap = 0;
    for (let i = 0; i < camBlocks.length; i++) {
      const nextT = i + 1 < camBlocks.length ? camBlocks[i + 1].start : primaryVideo.end;
      const gap = nextT - camBlocks[i].start;
      if (gap > worstGap) worstGap = gap;
      if (gap > 14.0 && nextT - primaryVideo.start < dur - 0.8) {
        issues.push({
          type: 'fill_gap',
          time: camBlocks[i].start + gap * 0.5,
          desc: `${fmtTime(camBlocks[i].start + gap * 0.5 - primaryVideo.start)} · ${gap.toFixed(1)}s static hold with no camera beat — add dynamic push`,
        });
      }
    }

    // 4. Motion blur coverage on fast non-snap ramps
    let fastRamps = 0;
    let blurredRamps = 0;
    for (const c of camBlocks) {
      if (!c.snap && c.duration <= 0.25 && (c.zoom || 1) >= 1.25) {
        fastRamps++;
        const hasMb = mbBlocks.some((m) => Math.abs(m.start - c.start) < 0.15);
        if (hasMb) blurredRamps++;
        else if (issues.filter((x) => x.type === 'add_mb').length < 3) {
          issues.push({
            type: 'add_mb',
            time: c.start,
            block: c,
            desc: `${fmtTime(c.start - primaryVideo.start)} · Fast ${c.zoom ? c.zoom + '× ' : ''}ramp lacks subtle motion blur`,
          });
        }
      }
    }

    // 5. Quiet pause shake check
    for (const sh of shakeBlocks) {
      const rel = sh.start - primaryVideo.start;
      const nearObs = observations.find((o) => Math.abs(o.relT - rel) < 0.35);
      if (nearObs && nearObs.aWin?.isPause) {
        issues.push({
          type: 'trim_shake',
          time: sh.start,
          block: sh,
          desc: `${fmtTime(rel)} · Impact shake sits inside quiet pause — remove for cleaner polish`,
        });
      }
    }

    // 6. Missed strong vocal peak in middle/late video
    const missedPeak = observations.find((o) =>
      o.relT > 2.0 && o.relT < dur - 1.2 && o.aWin?.isStrongPeak &&
      camBlocks.every((c) => Math.abs((c.start - primaryVideo.start) - o.relT) > 1.4)
    );
    if (missedPeak) {
      issues.push({
        type: 'fill_gap',
        time: primaryVideo.start + missedPeak.relT,
        desc: `${fmtTime(missedPeak.relT)} · Missed vocal peak (energy ${Math.round(missedPeak.aWin.energy * 100)}%) — add punch zoom`,
      });
    }

    // 7. Unhighlighted object hit
    const strongObjObs = observations.find((o) => o.matchedObj && o.matchedObj.ring && circleBlocks.every((cb) => Math.abs((cb.start - primaryVideo.start) - o.relT) > 1.5));
    if (strongObjObs) {
      issues.push({
        type: 'add_ring',
        time: primaryVideo.start + strongObjObs.relT,
        obs: strongObjObs,
        desc: `${fmtTime(strongObjObs.relT)} · Missed red circle highlight on "${strongObjObs.matchedObj.label}"`,
      });
    }

    // Dynamic weighted score calibrated to human-grade creator pacing (target from trained aiBrain!)
    const cutsPerMin = (camBlocks.length / dur) * 60;
    const idealCpm = aiBrain.targetCutsPerMin || 9.5;
    const pacingScore = clamp(25 - Math.abs(cutsPerMin - idealCpm) * 1.05, 8, 25);
    const syncScore = Math.round((syncPct / 100) * 28);
    const spreadScore = Math.round(clamp(tailReachPct / 90, 0.15, 1) * 25);
    const varietyScore = Math.round(clamp(zoomSpan / 0.48, 0.2, 1) * 14);
    const blurBonus = fastRamps ? Math.round((blurredRamps / fastRamps) * 8) : 7;
    const penalty = issues.filter((i) => i.type !== 'polish').length * 3;
    const score = clamp(Math.round(pacingScore + syncScore + spreadScore + varietyScore + blurBonus - penalty), 48, 98);

    const runMetrics = {
      cutsPerMin: round2(cutsPerMin),
      syncPct,
      tailReachPct,
      usedStyles: camBlocks.map((b) => b.style || 'punch'),
      kbEntryIds: [...activeKnowledgeUseIds],
      format: activeKnowledgeFormat,
    };
    trainAiBrain('auto_judge', runMetrics);

    const summaryLine = `Sync ${syncPct}% · Tail ${tailReachPct}% · Zoom ${minZ.toFixed(2)}×–${maxZ.toFixed(2)}× (${cutsPerMin.toFixed(1)}/min vs target ${idealCpm}/min)`;
    if (!issues.length) {
      issues.push({
        type: 'polish',
        time: primaryVideo.start + Math.min(dur * 0.5, 2.0),
        desc: `${summaryLine} — balanced story pacing & clean cuts.`,
      });
    }

    let gui = document.getElementById(JUDGE_GUI_ID);
    if (gui) gui.remove();
    gui = document.createElement('div');
    gui.id = JUDGE_GUI_ID;

    let trainedMsg = '';
    const renderGui = (curScore, curIssues, fixed) => {
      gui.innerHTML = `
        <div class="sp-jg-head">
          <div class="sp-jg-title">
            <span>Judging Review · Brain #${aiBrain.runsTrained}</span>
            <span class="sp-jg-score" style="background:rgba(255,255,255,0.09);color:#f4f4f5">${curScore}/100</span>
          </div>
          <button type="button" class="sp-jg-close" title="Close">×</button>
        </div>
        <div class="sp-jg-body">
          <div class="sp-jg-item" style="color:#a1a1aa">${summaryLine}</div>
          ${curIssues.map((it) => `<div class="sp-jg-item">${it.desc}</div>`).join('')}
          <div style="display:flex;gap:5px;padding-top:4px;flex-wrap:wrap">
            <button type="button" class="sp-db-btn" style="padding:3px 7px;border:1px solid rgba(255,255,255,0.12);border-radius:5px;background:rgba(255,255,255,0.05);color:#e4e4e7;font-size:10.5px;cursor:pointer" data-train="good">Good (+Reinforce)</button>
            <button type="button" class="sp-db-btn" style="padding:3px 7px;border:1px solid rgba(255,255,255,0.12);border-radius:5px;background:rgba(255,255,255,0.05);color:#e4e4e7;font-size:10.5px;cursor:pointer" data-train="too_spammy">Too Busy (-Calm)</button>
            <button type="button" class="sp-db-btn" style="padding:3px 7px;border:1px solid rgba(255,255,255,0.12);border-radius:5px;background:rgba(255,255,255,0.05);color:#e4e4e7;font-size:10.5px;cursor:pointer" data-train="too_boring">Too Static (+Dynamic)</button>
          </div>
          ${trainedMsg ? `<div style="font-size:10.5px;color:#34d399;padding-top:2px">${trainedMsg}</div>` : ''}
        </div>
        <div class="sp-jg-foot">
          ${fixed
            ? `<span style="font-size:11px;color:#e4e4e7;font-weight:600">✓ Fixes applied</span>`
            : `<button type="button" class="k-btn primary sm sp-tell-edit"><span class="press-body"><span>Tell Edit Agent</span></span></button>`}
        </div>
      `;
      gui.querySelector('.sp-jg-close')?.addEventListener('click', () => gui.remove());
      gui.querySelectorAll('[data-train]').forEach((tb) => {
        tb.addEventListener('click', () => {
          trainAiBrain(tb.dataset.train, runMetrics);
          recordEditorialKnowledgeFeedback(tb.dataset.train, runMetrics);
          trainedMsg = `Brain updated (#${aiBrain.runsTrained}) — target ${aiBrain.targetCutsPerMin}/min, hold ${aiBrain.minBeatSec}s`;
          renderGui(curScore, curIssues, fixed);
        });
      });
      const tellBtn = gui.querySelector('.sp-tell-edit');
      if (tellBtn) {
        tellBtn.addEventListener('click', async () => {
          tellBtn.disabled = true;
          const fixedIssues = await onTellEditAgent(curIssues);
          renderGui(Math.min(99, curScore + Math.max(4, fixedIssues.length * 3)), fixedIssues.length ? fixedIssues.map((d) => ({ desc: d })) : [{ desc: 'All Judging corrections applied to timeline.' }], true);
        });
      }
    };

    renderGui(score, issues, false);
    document.body.appendChild(gui);
  }

  let activeRunRunning = false;
  let activeRunCancelled = false;
  let activeRunStop = null;

  async function runOpusClipPipeline(api, primaryVideo, debrief, cursors, registerBlk) {
    const opusKey = (agentConfig.opusApiKey || '').trim();
    const opusOrg = (agentConfig.opusOrgId || '').trim();
    const opusHdrs = (extra = {}) => {
      const h = { ...extra };
      if (opusKey) h['x-opus-key'] = opusKey;
      if (opusOrg) h['x-opus-org-id'] = opusOrg;
      return h;
    };

    const cfgResp = await fetch('/api/opus/config').then((r) => r.json()).catch(() => ({ hasServerKey: false }));
    if (!opusKey && !cfgResp.hasServerKey) {
      throw new Error('OpusClip API key required (enter in Agents menu or set OPUS_API_KEY)');
    }

    const st0 = getStageRect();
    const inspPt = getInspectorPoint();
    cursors.editing.snapTo(st0.left + st0.width * 0.5, st0.top + st0.height * 0.5);
    cursors.editing.show();

    let sourceUrl = (agentConfig.opusVideoUrl || '').trim();
    if (!sourceUrl) {
      if (!primaryVideo.asset?.url) throw new Error('No video file available to upload to OpusClip');
      debrief.setStatus('OpusClip · Uploading…');
      cursors.editing.setLabel('Editing');
      cursors.rippleClick(st0.left + st0.width * 0.5, st0.top + st0.height * 0.5, '#8b5cf6');

      const blob = await fetch(primaryVideo.asset.url).then((r) => r.blob());
      const upResp = await fetch('/api/opus/upload', {
        method: 'POST',
        headers: opusHdrs({ 'Content-Type': blob.type || 'video/mp4' }),
        body: blob,
      });
      const upJson = await upResp.json().catch(() => ({}));
      if (!upResp.ok || !upJson.ok) {
        throw new Error(upJson.error || `OpusClip upload failed (${upResp.status})`);
      }
      sourceUrl = upJson.videoUrl;
    }

    debrief.setStatus('OpusClip · Creating Project…');
    cursors.autoconfig.setTarget(inspPt.x, inspPt.y);
    cursors.autoconfig.setLabel('Config');
    cursors.autoconfig.show();
    cursors.rippleClick(inspPt.x, inspPt.y, '#06b6d4');

    const tplMap = {
      opus_bold: 'preset-fancy-Karaoke',
      hormozi_green: 'preset-Hormozi-1',
      clean_minimal: 'preset-Minimal',
      opus_box: 'preset-Mozi',
    };
    const brandTemplateId = tplMap[selectedCaptionStyle] || agentConfig.opusBrandTemplate || 'preset-fancy-Karaoke';
    const projPayload = {
      videoUrl: sourceUrl,
      brandTemplateId,
      curationPref: {
        genre: 'Auto',
        skipCurate: false,
      },
      importPref: { sourceLang: 'en' },
    };

    const createResp = await fetch('/api/opus/projects', {
      method: 'POST',
      headers: opusHdrs({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(projPayload),
    });
    const createJson = await createResp.json().catch(() => ({}));
    const projectId = createJson.projectId || createJson.id || createJson.data?.projectId || createJson.data?.id;
    if (!createResp.ok || !projectId) {
      throw new Error(createJson.error || createJson.message || `OpusClip create failed (${createResp.status})`);
    }

    cursors.autoconfig.hide();
    debrief.setPlan([
      { id: 'opus_up', time: 0, label: 'OpusClip Upload', reason: 'Video sent to api.opus.pro', done: true },
      { id: 'opus_job', time: 0, label: `OpusClip Project (${projectId})`, reason: `Template ${brandTemplateId}` },
      { id: 'opus_imp', time: 0, label: 'Import Exportable Clips', reason: 'Waiting for OpusClip render…' },
    ]);

    let clips = [];
    const deadline = Date.now() + 8 * 60 * 1000;
    while (!activeRunCancelled && Date.now() < deadline) {
      const pollResp = await fetch(`/api/opus/projects/${encodeURIComponent(projectId)}`, {
        headers: opusHdrs(),
      });
      const pollJson = await pollResp.json().catch(() => ({}));
      const pObj = pollJson.project || {};
      const stage = pObj.status || pObj.stage || pObj.state || 'Processing';
      clips = Array.isArray(pollJson.clips) ? pollJson.clips : [];

      debrief.setStatus(`OpusClip · ${stage}`);
      cursors.editing.setLabel('Editing');
      if (clips.length > 0 && clips.some((c) => c.uriForExport || c.uriForPreview)) break;
      if (/fail|error/i.test(String(stage))) {
        throw new Error(pObj.failReason || pObj.error || `OpusClip job failed (${stage})`);
      }
      await sleep(4000);
    }

    debrief.markApplied('opus_job');
    if (activeRunCancelled) return [];
    if (!clips.length) throw new Error('OpusClip finished with 0 exportable clips');

    // Display all OpusClip results in Debrief & import top clip onto timeline
    const clipPlans = clips.map((c, idx) => ({
      id: `opus_clip_${idx}`,
      time: Math.round((idx * 0.1) * 10) / 10,
      label: c.title || `Opus Clip #${idx + 1}`,
      reason: `${Math.round((c.durationMs || 0) / 1000)}s · ${(c.text || '').slice(0, 72)}`,
      done: idx === 0,
    }));
    debrief.setPlan(clipPlans);

    const bestClip = clips.find((c) => c.uriForExport || c.uriForPreview) || clips[0];
    const assetRemoteUrl = bestClip.uriForExport || bestClip.uriForPreview;
    if (assetRemoteUrl && typeof api.aa === 'function' && typeof api.Os === 'function' && typeof api.zw === 'function') {
      debrief.setStatus('OpusClip · Importing MP4…');
      cursors.editing.setLabel('Editing');
      const vidResp = await fetch(`/api/opus/proxy?url=${encodeURIComponent(assetRemoteUrl)}`);
      if (vidResp.ok) {
        const mp4Blob = await vidResp.blob();
        const fileName = `${(bestClip.title || 'OpusClip_Edit').replace(/[^\w\- ]+/g, '').slice(0, 32)}.mp4`;
        const file = new File([mp4Blob], fileName, { type: 'video/mp4' });
        const mediaItem = await api.aa(file);
        api.Os(mediaItem);
        const startAt = primaryVideo ? primaryVideo.end + 0.5 : 0;
        const spawned = api.zw(mediaItem.id, startAt);
        if (spawned) registerBlk(spawned);
        api.Et(`Imported OpusClip edit: ${fileName}`, 'circle-check');
      }
    }

    debrief.markApplied('opus_imp');
    debrief.setSummary(`OpusClip generated ${clips.length} pro-edited clip(s) (Project ${projectId}).`);
    debrief.setStatus('Done');
    return clips;
  }

  async function runAiEdit(btn) {
    const api = window.__spAi;
    if (!api) return;

    if (activeRunRunning) {
      activeRunCancelled = true;
      try { activeRunStop?.(); } catch {}
      return;
    }

    normalizeVideoWorkspace(api);
    const { videos, activeWindows } = findTimelineVideos(api);
    if (!videos.length) {
      api.Et('Add a video to the timeline first', 'circle-alert');
      return;
    }

    const oldJudgeGui = document.getElementById(JUDGE_GUI_ID);
    if (oldJudgeGui) oldJudgeGui.remove();

    activeRunRunning = true;
    activeRunCancelled = false;
    activeKnowledgeUseIds = new Set();
    const origHtml = btn.innerHTML;
    btn.innerHTML = `<span class="press-body">${SPARKLE_SVG}<span>Stop AI</span></span>`;
    // Give the browser a paint/input turn before any project cleanup or media
    // setup begins, so clicking AI Edit never creates one long startup task.
    await yieldToBrowser();
    await ensureEditorialKnowledgeBase();

    const primaryVideo = videos.slice().sort((a, b) => a.start - b.start)[0];
    const winId = primaryVideo.win?.id || null;
    const proj = api.project;
    const fps = Math.max(1, proj.fps || 30);
    const snap = (t) => api.Wt(t, fps);
    const origDur = Math.max(1.2, primaryVideo.duration);
    const vStart = primaryVideo.start;
    const assetUrl = resolvePlayableVideoUrl(primaryVideo);

    const cursors = createAgentCursors();
    let analyzerVideo = null;
    // Viewing uses a detached analyzer decoder and must not commandeer the
    // user-facing preview. Stop both immediately when the user presses Stop AI.
    const pauseUserPreview = () => {
      try { if (typeof api.Rn === 'function') api.Rn(); } catch {}
      for (const video of document.querySelectorAll('video')) {
        try { video.pause(); } catch {}
      }
    };
    activeRunStop = () => {
      pauseUserPreview();
      try { analyzerVideo?.pause(); } catch {}
    };

    const prevUserAudio = api.state ? api.state.audio : true;
    const restoreUserPlayback = () => {
      try { if (typeof api.Rn === 'function') api.Rn(); } catch {}
      try {
        if (api.state) {
          api.state._aiMute = false;
          api.state.audio = prevUserAudio;
        }
      } catch {}
    };

    try {
      const prevActions = [...(proj.actions || [])];
      if (primaryVideo.comp && Array.isArray(primaryVideo.comp.clips)) {
        const hadAiClips = primaryVideo.comp.clips.some((c) => c._aiEdit);
        if (hadAiClips) {
          primaryVideo.comp.clips = primaryVideo.comp.clips.filter((c) => !c._aiEdit);
          primaryVideo.clips = primaryVideo.comp.clips.filter((c) => c.kind === 'video' || c.kind === 'recording');
          if (typeof api.Ds === 'function') api.Ds(primaryVideo.comp);
        }
      }
      if (typeof api.WV === 'function' && (proj.duration < primaryVideo.end || proj.duration === 10)) {
        api.WV(Math.max(1, round2(primaryVideo.end)));
      }
      const wideZoom = round2(clamp(Math.max(1.0, 0.98 / Math.min(primaryVideo.wNorm, primaryVideo.hNorm)), 1.0, 1.38));

      let savedIds = [];
      try { savedIds = JSON.parse(localStorage.getItem('sp_ai_edit_ids') || '[]'); } catch {}
      const savedSet = new Set(savedIds);
      const newIds = [];
      const appliedBlocks = [];
      const registerBlk = (blk) => {
        blk._aiEdit = true;
        newIds.push(blk.id);
        appliedBlocks.push(blk);
      };

      api.Cl();
      api.hm();
      pauseUserPreview();

      try {
        for (const act of prevActions) {
          if (act._aiEdit || savedSet.has(act.id) || CAMERA_KINDS.has(act.kind) || (act.kind === 'circle' && act.drawRedRing) || act._aiSub) {
            api.ro(act.id);
          }
        }

        // Clean baseline
        api.GEe('camTransform', { zoom: wideZoom, x: primaryVideo.x, y: primaryVideo.y });
        proj.focus = { ...(proj.focus || api.Qc), strength: activeWindows > 1 ? 4.2 : 0, maxBlur: activeWindows > 1 ? 16 : 0, dolly: 0 };
        proj.cameraNoise = { ...(proj.cameraNoise || api.lf), strength: 0, smooth: 2.5, x: 0.85, y: 0.65, jitter: 0, jitterRate: 4, breathe: 0, zoom: 0, seed: 7 };
        proj.lens = { ...(proj.lens || api.cl.defaults), enabled: true, fullAt: 2.3, distortion: 0, aberration: 0, edgeBlur: 0, vignette: 0.11, vignetteSize: 0.68, halation: 0.03, halationSpread: 0.45, centerX: 0, centerY: 0, grid: 0, gridSize: 1 };
        proj.motionBlur = { ...(proj.motionBlur || api.Gd.defaults), shutter: 0, maxPx: 0 };

        const activeFormat = origDur >= 90 ? 'longform' : 'shorts';
        activeKnowledgeFormat = activeFormat;
        const isLongForm = activeFormat === 'longform';
        const activeEditIntensity = isLongForm ? 'clean' : (origDur <= 45 ? 'hyper' : 'balanced');
        const viewSpeed = clamp(origDur >= 600 ? 5 : origDur >= 240 ? 4 : origDur >= 90 ? 2.5 : 1.5, 1, 6);
        cursors.setMoveSpeed(1);
        const debrief = { setStatus() {}, pushObservation() {}, attachSilences() {}, attachTranscript() {}, setPlan() {}, markApplied() {}, setSummary() {}, refresh() {} };

        // Start local audio decode + video loader + real Whisper STT with progress callback!
        const vidPromise = createAnalyzerVideo(assetUrl);
        const audioPromise = decodeAudioTrack(assetUrl, primaryVideo.clipOffset, origDur, agentConfig.minSilence || 0.75);
        let sttPromise = Promise.resolve(null);

        const [audioInfo, vidEl] = await Promise.all([audioPromise, vidPromise]);
        analyzerVideo = vidEl;
        await yieldToBrowser();
        if (audioInfo?.silentSpans?.length) debrief.attachSilences(audioInfo.silentSpans);
        if (assetUrl && audioInfo?.hasAudio !== false && typeof api.ZOe === 'function') {
          sttPromise = api.ZOe(assetUrl, (ev) => {
            if (activeRunCancelled || !ev) return;
            if (ev.stage === 'loading' && typeof ev.ratio === 'number') {
              debrief.setStatus(`STT Load ${Math.round(ev.ratio * 100)}%`);
            } else if (ev.stage === 'transcribing') {
              debrief.setStatus('Transcribing Speech…');
            }
          }).catch(() => null);
        }

        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 48;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // =========================================================================
        // 1. VIEWING AGENT — buttery smooth native 6x playback muted for user, restored on exit/pause!
        // =========================================================================
        cursors.hideAll();
        const st0 = getStageRect();
        if (agentConfig.viewing) {
          cursors.viewing.snapTo(st0.left + st0.width * 0.28, st0.top + st0.height * 0.38);
          cursors.viewing.show();
        }

        const rawObservations = [];
        let prevPixels = null;
        let smoothX = 0.5;
        let smoothY = 0.36;
        let stepIdx = 0;
        const scanPattern = [
          { dx: 0.0, dy: 0.0 },
          { dx: -0.15, dy: -0.05 },
          { dx: 0.16, dy: 0.04 },
          { dx: -0.09, dy: 0.17 },
          { dx: 0.13, dy: -0.08 },
          { dx: 0.03, dy: 0.12 },
        ];

        const stageCanvas = document.querySelector('[data-stage] canvas');
        let lastRenderMs = 0;
        let lastArrowMs = 0;
        let lastThinkMs = -99999;
        const recentSpots = [];
        const focalZones = (fx, fy) => [
          { x: clamp(fx, 0.08, 0.92), y: clamp(fy, 0.08, 0.90) },
          { x: clamp(fx - 0.18, 0.08, 0.92), y: clamp(fy + 0.16, 0.08, 0.90) },
          { x: clamp(fx + 0.18, 0.08, 0.92), y: clamp(fy - 0.16, 0.08, 0.90) },
          { x: 0.12, y: 0.16 },
          { x: 0.88, y: 0.20 },
          { x: 0.16, y: 0.82 },
          { x: 0.84, y: 0.80 },
          { x: 0.50, y: 0.50 },
        ];
        const pruneSpots = (nowMs) => {
          while (recentSpots.length && nowMs - recentSpots[0].ms > 14000) recentSpots.shift();
        };
        const minSpotDist = (nx, ny) => {
          let best = 999;
          for (const s of recentSpots) {
            const d = Math.hypot(nx - s.x, ny - s.y);
            if (d < best) best = d;
          }
          return best;
        };

        if (agentConfig.viewing) {
          const analyzerOffset = Math.max(0, primaryVideo.clipOffset || 0);
          if (analyzerVideo) {
            try {
              analyzerVideo.currentTime = Math.min(analyzerOffset, Math.max(0, (analyzerVideo.duration || analyzerOffset) - 0.05));
              analyzerVideo.playbackRate = viewSpeed;
              analyzerVideo.pause();
            } catch {}
          }
          pauseUserPreview();
          api.jr(vStart);
          scrollTimelineToTime(vStart);

          let prevRelT = -1;
          let lastSampleRelT = -1;
          const minSampleStep = clamp(0.78 * Math.max(1, viewSpeed * 0.18), 0.78, 1.15);
          const safetyDeadline = performance.now() + ((origDur / viewSpeed) * 1000) + 4500;
          const analysisStartedMs = performance.now();
          let lastTimelineScrollMs = 0;
          let lastStageSeekMs = 0;

          while (!activeRunCancelled && performance.now() < safetyDeadline) {
            const mediaRelT = analyzerVideo ? ((analyzerVideo.currentTime || analyzerOffset) - analyzerOffset) : 0;
            const wallRelT = ((performance.now() - analysisStartedMs) / 1000) * viewSpeed;
            const curRelT = Math.max(0, Math.min(origDur, Math.max(mediaRelT, wallRelT * 0.92)));
            const curAbsT = vStart + curRelT;
            if (performance.now() - lastStageSeekMs >= 260) {
              api.jr(curAbsT);
              lastStageSeekMs = performance.now();
            }
            if (performance.now() - lastTimelineScrollMs >= 520) {
              scrollTimelineToTime(curAbsT);
              lastTimelineScrollMs = performance.now();
            }

            // Stop cleanly on loop wrap-around or reaching video end
            if ((prevRelT > 0.6 && curRelT < prevRelT - 0.5) || curRelT >= origDur - 0.08) {
              if (curRelT >= origDur - 0.35 || prevRelT >= origDur * 0.75) break;
            }
            prevRelT = Math.max(prevRelT, curRelT);

            if (curRelT - lastSampleRelT >= minSampleStep || lastSampleRelT < 0) {
              lastSampleRelT = curRelT;
              const frame = await sampleSpatialFrame(analyzerVideo, analyzerOffset + curRelT, canvas, ctx, prevPixels, stageCanvas);
              prevPixels = frame.pixels;

              smoothX = smoothX * 0.45 + frame.subjX * 0.55;
              smoothY = smoothY * 0.45 + frame.subjY * 0.55;

              const aWin = inspectAudioWindow(audioInfo, curRelT);
              const obsRec = {
                relT: round2(curRelT),
                subjX: smoothX,
                subjY: smoothY,
                objX: frame.objX,
                objY: frame.objY,
                greenObj: frame.greenObj,
                brightObj: frame.brightObj,
                hasOffCenterObject: frame.hasOffCenterObject,
                objectWorth: frame.objectWorth,
                motion: frame.motion,
                isCut: frame.isCut,
                aWin,
              };
              rawObservations.push(obsRec);
              debrief.pushObservation(obsRec);

              // Throttle arrow movement & clicks to natural 1x real wall-clock speed regardless of video playback speed!
              const nowMs = performance.now();
              if (nowMs - lastArrowMs >= 420) {
                lastArrowMs = nowMs;
                const stRect = getStageRect();
                pruneSpots(nowMs);
                const useSalient = frame.motion > 0.04;
                const roamX = 0.50 + Math.sin(stepIdx * 0.71) * 0.38;
                const roamY = 0.50 + Math.cos(stepIdx * 0.53) * 0.36;
                let gazeX = frame.hasOffCenterObject ? (frame.objX * 0.58 + smoothX * 0.22 + roamX * 0.20) : useSalient ? (frame.salientX * 0.42 + smoothX * 0.28 + roamX * 0.30) : (smoothX * 0.50 + roamX * 0.50);
                let gazeY = frame.hasOffCenterObject ? (frame.objY * 0.58 + smoothY * 0.22 + roamY * 0.20) : useSalient ? (frame.salientY * 0.42 + smoothY * 0.28 + roamY * 0.30) : (smoothY * 0.50 + roamY * 0.50);
                gazeX = clamp(gazeX, 0.06, 0.94);
                gazeY = clamp(gazeY, 0.06, 0.94);
                if (minSpotDist(gazeX, gazeY) < 0.16) {
                  let bestZone = null;
                  let bestClear = -1;
                  for (const z of focalZones(frame.subjX, frame.subjY)) {
                    const clear = minSpotDist(z.x, z.y);
                    if (clear > bestClear) {
                      bestClear = clear;
                      bestZone = z;
                    }
                  }
                  if (bestZone) {
                    gazeX = clamp(bestZone.x, 0.06, 0.94);
                    gazeY = clamp(bestZone.y, 0.06, 0.94);
                  }
                }
                const vx = stRect.left + gazeX * stRect.width;
                const vy = stRect.top + gazeY * stRect.height;
                cursors.viewing.setTarget(vx, vy);

                const isEvent = frame.isCut || aWin.isStrongPeak || (frame.greenObj && aWin.speechBurst) || frame.motion > 0.08;
                const isNewSpot = minSpotDist(gazeX, gazeY) >= 0.16;
                const shouldThink = agentConfig.viewingThink && isEvent && isNewSpot && (nowMs - lastThinkMs >= 2600);
                if (shouldThink) {
                  lastThinkMs = nowMs;
                  recentSpots.push({ x: gazeX, y: gazeY, ms: nowMs });
                  cursors.rippleClick(vx, vy, '#e85336');
                }
                cursors.viewing.setLabel('Viewing');
              }

              const nowMs2 = performance.now();
              if (nowMs2 - lastRenderMs > 380) {
                debrief.setStatus(`Viewing ${viewSpeed}× (${fmtTime(curRelT)})`);
                lastRenderMs = nowMs2;
              }
              stepIdx++;
            }
            // Give the browser a meaningful idle slice between samples.  The
            // analyzer is already running at viewSpeed, so a 75ms cadence is
            // sufficient for editorial decisions and much gentler on laptops.
            await sleep(75);
          }
          restoreUserPlayback();
        } else {
          // Fast silent background scan across entire video duration when Viewing animation is off
          const scanStep = clamp(origDur / 80, 0.25, 1.5);
          for (let relT = 0; relT < origDur; relT += scanStep) {
            if (activeRunCancelled) break;
            const frame = await sampleSpatialFrame(analyzerVideo, primaryVideo.clipOffset + relT, canvas, ctx, prevPixels, stageCanvas);
            prevPixels = frame.pixels;
            smoothX = smoothX * 0.52 + frame.subjX * 0.48;
            smoothY = smoothY * 0.52 + frame.subjY * 0.48;
            const obsRec = {
              relT: round2(relT),
              subjX: smoothX, subjY: smoothY,
              objX: frame.objX, objY: frame.objY,
              greenObj: frame.greenObj, brightObj: frame.brightObj,
              hasOffCenterObject: frame.hasOffCenterObject, objectWorth: frame.objectWorth,
              motion: frame.motion, isCut: frame.isCut,
              aWin: inspectAudioWindow(audioInfo, relT),
            };
            rawObservations.push(obsRec);
            debrief.pushObservation(obsRec);
          }
        }

        // Fill any remaining un-sampled observation timeline slots from full audioInfo so planner covers 100% of dur!
        const coverStep = clamp(origDur / Math.min(400, Math.max(40, Math.round(origDur * 3))), 0.25, 1.0);
        for (let t = 0; t < origDur; t += coverStep) {
          if (!rawObservations.some((o) => Math.abs(o.relT - t) < coverStep * 0.7)) {
            const obsRec = {
              relT: round2(t),
              subjX: smoothX, subjY: smoothY,
              objX: smoothX, objY: smoothY,
              greenObj: null, brightObj: null,
              hasOffCenterObject: false, objectWorth: 0.4,
              motion: 0.04, isCut: false,
              aWin: inspectAudioWindow(audioInfo, t),
            };
            rawObservations.push(obsRec);
            debrief.pushObservation(obsRec);
          }
        }
        rawObservations.sort((a, b) => a.relT - b.relT);

        cursors.viewing.hide();
        await yieldToBrowser();
        if (activeRunCancelled) {
          restoreUserPlayback();
          api.jr(vStart);
          api.Et('AI Edit stopped', 'circle-alert');
          return;
        }

        // Wait cleanly for Whisper STT words so all phrases, Opus captions & contextual edits use REAL speech!
        debrief.setStatus('Transcribing Speech…');
        const sttResult = await Promise.race([sttPromise, sleep(Math.min(180000, Math.max(45000, origDur * 500))).then(() => null)]);
        await yieldToBrowser();
        let wordChunks = [];
        const rawWords = Array.isArray(sttResult)
          ? sttResult
          : (sttResult?.chunks || sttResult?.segments || sttResult?.words || sttResult?.result?.chunks || sttResult?.result?.segments || sttResult?.data?.chunks || []);
        if (Array.isArray(rawWords) && rawWords.length) {
          const flattenedWords = rawWords.flatMap((ch) => Array.isArray(ch?.words) ? ch.words : [ch]);
          wordChunks = flattenedWords
            .map((ch) => {
              const txt = String(ch?.text ?? ch?.word ?? '').trim();
              const ts = Array.isArray(ch?.timestamp) ? ch.timestamp : null;
              const s = typeof ch?.start === 'number' ? ch.start : (typeof ch?.start_time === 'number' ? ch.start_time : (ts ? Number(ts[0]) || 0 : 0));
              const e = typeof ch?.end === 'number' ? ch.end : (typeof ch?.end_time === 'number' ? ch.end_time : (ts ? Number(ts[1]) || s + 0.35 : s + 0.35));
              return { text: txt, start: s, end: Math.max(s + 0.08, e) };
            })
            .filter((w) => w.text.length > 0);
        }
        if (wordChunks.length) debrief.attachTranscript(wordChunks);
        const captionsEnabledForRun = selectedCaptionStyle !== 'none';
        if (captionsEnabledForRun && !wordChunks.length && !customCaptionOverride.trim()) {
          // Do not fabricate words or silently claim captions were applied when the
          // browser STT/Whisper adapter is unavailable or returned no timestamps.
          // A manual override remains supported below and will still create native
          // subtitles without transcription.
          api.Et('Captions unavailable: speech transcription returned no timestamped words', 'circle-alert');
          debrief.setStatus('Captions unavailable · no timestamped transcript');
        }
        debrief.refresh();

        // =========================================================================
        // 2. AUTO CUT AGENT — cuts 0-talking silent moments on the video track
        // =========================================================================
        const editorialProfile = isLongForm
          ? { targetCutsPerMin: 2.8, minBeatSec: 12.0, maxCalmHoldSec: 38.0, captionMaxWords: 7 }
          : { targetCutsPerMin: 6.5, minBeatSec: 6.5, maxCalmHoldSec: 18.0, captionMaxWords: 3 };
        const silentSpans = agentConfig.autocut ? (audioInfo?.silentSpans || []) : [];
        let timeMap = (t) => t;
        if (silentSpans.length > 0) {
          const ac0 = getTimelinePoint(winId, vStart, origDur, vStart + silentSpans[0].start, 'video');
          cursors.autocut.snapTo(ac0.x, ac0.y);
          cursors.autocut.show();
          const cutWait = 135;

          for (let i = 0; i < silentSpans.length; i++) {
            if (activeRunCancelled) break;
            const s = silentSpans[i];
            const pt = getTimelinePoint(winId, vStart, origDur, vStart + s.start, 'video');
            cursors.autocut.setTarget(pt.x, pt.y);
            cursors.autocut.setLabel('Cutting');
            await cursors.waitArrival(cursors.autocut, pt.x, pt.y, Math.max(55, Math.round(cutWait * 0.7)), 320);
            cursors.autocut.setLabel('Cutting');
            cursors.rippleClick(pt.x, pt.y, '#f59e0b');
            await sleep(cutWait);
          }

          const cutRes = applyAutoCutSilence(api, primaryVideo, silentSpans);
          timeMap = cutRes.mapTime;
          cursors.autocut.hide();
          if (cutRes.cutsRemoved > 0) {
            // Red rounded markers show exactly where the Cutting Agent removed material.
            // Short cuts are squares; longer removals grow into timeline rectangles.
            requestAnimationFrame(() => renderCutTimelineMarkers(silentSpans, vStart, origDur, cutRes.newDuration, timeMap));
          }
        }

        await yieldToBrowser();
        const dur = primaryVideo.duration;
        const vEnd = vStart + dur;

        // Remap observations & words onto post-cut timeline
        const observations = [];
        for (const o of rawObservations) {
          const mt = timeMap(o.relT);
          if (mt == null) continue;
          const wordsNear = wordChunks.filter((w) => Math.abs((w.start || 0) - o.relT) < 0.7);
          const matchedObj = findVisualObjectMatch(wordsNear, o);
          observations.push({ ...o, relT: mt, matchedObj });
        }

        // Remap word timestamps for subtitles
        const mappedWords = [];
        for (const w of wordChunks) {
          const mt = timeMap(w.start);
          if (mt == null) continue;
          mappedWords.push({
            text: w.text,
            start: round2(mt),
            end: round2(Math.max(mt + 0.15, timeMap(w.end) ?? mt + (w.end - w.start))),
          });
        }

        if (activeRunCancelled) {
          api.jr(vStart);
          return;
        }

        if (agentConfig.useOpusApi && agentConfig.editing) {
          try {
            const opusClips = await runOpusClipPipeline(api, primaryVideo, debrief, cursors, registerBlk);
            if (activeRunCancelled) {
              api.jr(vStart);
              return;
            }
            if (opusClips.length > 0 && agentConfig.judging && appliedBlocks.length > 0) {
              api.jr(appliedBlocks[0].start || vStart);
            }
            api.Et(`OpusClip Pro API complete: ${opusClips.length} clip(s)`, 'circle-check');
            return;
          } catch (opusErr) {
            cursors.editing.hide();
            cursors.autoconfig.hide();
            debrief.setStatus('OpusClip Error');
            debrief.setSummary(opusErr?.message || String(opusErr));
            api.Et(opusErr?.message || 'OpusClip API error', 'circle-alert');
            return;
          }
        }

        // =========================================================================
        // 3 & 4. OPUS-GRADE LOCAL PRO PLANNER (when OpusClip API is toggled off)
        // =========================================================================
        const emphasisRe = /\b(fast|best|secret|stop|look|watch|how|why|never|always|first|zero|free|trick|hack|mistake|million|thousand|hundred|huge|insane|easy|need|must|boom|wait|actually|roblox|cactus|three|two|one|double|triple)\b|[!?\d]/i;
        const selectVerbatimCallout = (phrase) => {
          const words = Array.isArray(phrase.words) ? phrase.words : [];
          const captionRule = retrieveEditorialResources({ category: 'text', format: activeFormat, isEmpWord: phrase.hasEmp, isPhraseStart: true })[0];
          if (captionRule?._knowledgeBase) activeKnowledgeUseIds.add(captionRule.id);
          const anchor = words.findIndex((word) => emphasisRe.test(word.text) || /\d/.test(word.text));
          if (anchor < 0) return '';
          // Keep the strongest spoken word together with its adjacent context;
          // never stitch isolated keywords into a phrase the speaker did not say.
          const start = Math.max(0, Math.min(anchor - 1, words.length - 4));
          const text = words.slice(start, Math.min(words.length, start + 4))
            .map((word) => String(word.text || '').trim())
            .filter(Boolean)
            .join(' ');
          return text.replace(/\s+([,!.?])/g, '$1').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}!?.,]+$/gu, '').trim();
        };

        // Build spoken phrases & candidate callout headlines from real transcript words
        const phrases = [];
        let curPh = [];
        for (const w of mappedWords) {
          const prev = curPh[curPh.length - 1];
          if (curPh.length && ((w.start - prev.end) >= 0.28 || curPh.length >= 6 || /[.!?]$/.test(prev.text))) {
            phrases.push({
              start: curPh[0].start,
              end: prev.end,
              text: curPh.map((x) => x.text).join(' ').trim(),
              words: curPh.map((x) => ({ text: x.text })),
              hasEmp: curPh.some((x) => emphasisRe.test(x.text) || /\d/.test(x.text)),
            });
            curPh = [];
          }
          curPh.push(w);
        }
        if (curPh.length) {
          phrases.push({
            start: curPh[0].start,
            end: curPh[curPh.length - 1].end,
            text: curPh.map((x) => x.text).join(' ').trim(),
            words: curPh.map((x) => ({ text: x.text })),
            hasEmp: curPh.some((x) => emphasisRe.test(x.text) || /\d/.test(x.text)),
          });
        }

        // Score every observation strictly by authentic vocal/visual signal strength
        const scoredObs = observations.map((obs) => {
          const nearWord = mappedWords.find((w) => Math.abs(w.start - obs.relT) < 0.28);
          const isEmpWord = nearWord ? emphasisRe.test(nearWord.text) : false;
          const prevW = nearWord ? mappedWords[mappedWords.indexOf(nearWord) - 1] : null;
          const isPhraseStart = nearWord && (!prevW || (nearWord.start - prevW.end) >= 0.25);

          const score =
            (obs.matchedObj ? 1.05 : 0) +
            (obs.isCut ? 0.78 : 0) +
            (obs.aWin.isStrongPeak ? 0.68 : obs.aWin.isPeak ? 0.42 : 0) +
            (obs.aWin.onset >= 1.48 ? 0.26 : 0) +
            clamp(obs.motion * 3.0, 0, 0.40) +
            (isEmpWord ? 0.34 : 0) +
            (isPhraseStart ? 0.22 : 0);

          return { obs, score, nearWord, isEmpWord, isPhraseStart };
        });

        // Select ONLY authentic editorial transition beats steered by learned aiBrain grammar (~4-8 moves/min)
        const learnedProfile = aiBrain.profiles?.[activeFormat] || editorialProfile;
        const brainCadence = clamp(Number(learnedProfile.minBeatSec) || aiBrain.minBeatSec || 6.5, isLongForm ? 9.0 : 4.5, isLongForm ? 20.0 : 12.5);
        const retentionBeat = !isLongForm && aiBrain.referenceStyle?.enabled && activeEditIntensity === 'hyper' ? Math.min(brainCadence, aiBrain.referenceStyle.shorts.maxStaticBeatSec || 3.2) : brainCadence;
        const minCadence = activeEditIntensity === 'hyper' ? Math.max(3.0, retentionBeat * 0.92) : activeEditIntensity === 'clean' ? brainCadence * 1.5 : brainCadence;
        const maxHoldBase = Number(learnedProfile.maxCalmHoldSec) || aiBrain.maxCalmHoldSec || 18.0;
        const maxHold = isLongForm
          ? (activeEditIntensity === 'hyper' ? Math.max(24.0, maxHoldBase * 0.82) : Math.max(28.0, maxHoldBase))
          : (activeEditIntensity === 'hyper' ? Math.max(14.0, maxHoldBase * 0.8) : activeEditIntensity === 'clean' ? maxHoldBase * 1.35 : Math.max(16.0, maxHoldBase));
        const zScale = (aiBrain.zoomDepthScale || 1.0) * (isLongForm ? 0.72 : 1.0);
        const leadAnticipate = aiBrain.leadAnticipationSec || 0.09;

        // If transcript phrases exist, map each observation to whether it sits cleanly at a phrase/sentence onset!
        const candidates = scoredObs
          .filter((s) => {
            if (s.obs.relT < 1.2 || s.obs.relT > dur - 0.8) return false;
          if (s.obs.matchedObj || s.obs.isCut) return true;
            if (phrases.length > 0) {
              const atPhraseEdge = phrases.some((p) => Math.abs(p.start - s.obs.relT) <= 0.38);
              return (atPhraseEdge && s.score >= 0.55) || (s.isEmpWord && s.score >= 0.88) || s.obs.aWin.isStrongPeak && s.score >= 0.96;
            }
            return s.obs.aWin.isStrongPeak && s.score >= 0.92;
          })
          .sort((a, b) => a.obs.relT - b.obs.relT);

        const picked = [];
        for (const item of candidates) {
          const t = item.obs.relT;
          const strongerNear = candidates.some((o) => o.obs.relT > t && o.obs.relT - t <= 2.4 && o.score > item.score + 0.08 && !item.obs.matchedObj);
          if (strongerNear) continue;
          const prevT = picked.length ? picked[picked.length - 1].obs.relT : 0;
          const reqGap = item.obs.matchedObj ? 4.0 : item.obs.isCut ? 3.5 : item.score >= 1.15 ? minCadence * 0.85 : minCadence;
          if (t - prevT >= reqGap) picked.push(item);
        }

        // Never leave a long raw recording with only the opening zoom when signal confidence is low.
        // Use calm, evenly spaced reframes as a safe editorial baseline; stronger observations still win above.
        const fallbackStep = isLongForm ? 28.0 : (activeEditIntensity === 'hyper' && aiBrain.referenceStyle?.enabled ? 3.2 : 8.0);
        for (let target = fallbackStep; target < dur - 1.5; target += fallbackStep) {
          if (picked.some((p) => Math.abs(p.obs.relT - target) < Math.max(5.0, minCadence * 0.55))) continue;
          const fallback = scoredObs.reduce((best, item) => {
            if (!best || Math.abs(item.obs.relT - target) < Math.abs(best.obs.relT - target)) return item;
            return best;
          }, null);
          if (fallback) {
            fallback.isCalmReframe = true;
            picked.push(fallback);
          }
        }
        picked.sort((a, b) => a.obs.relT - b.obs.relT);

        // Only add sparse breath reframes inside long dead stretches (>= maxHold, stepped sequentially with NO recursive 4s splits)
        const baseAnchors = [0, ...picked.map((p) => p.obs.relT), dur];
        for (let g = 0; g < baseAnchors.length - 1; g++) {
          let lo = baseAnchors[g];
          const hi = baseAnchors[g + 1];
          while (hi - lo > maxHold) {
            const targetMid = lo + Math.min(maxHold * 0.72, (hi - lo) * 0.5);
            const mid = scoredObs
              .filter((s) => s.obs.relT >= lo + 10.0 && s.obs.relT <= hi - 10.0 && Math.abs(s.obs.relT - targetMid) <= 4.5)
              .sort((a, b) => b.score - a.score)[0];
            if (!mid) break;
            mid.isCalmReframe = true;
            picked.push(mid);
            lo = mid.obs.relT;
          }
        }
        picked.sort((a, b) => a.obs.relT - b.obs.relT);

        // Plan MULTI-TOOL Editorial Operations (Zooms, Text Callouts, DOF Focus, Color Pop, Arrows/Circles)
        const ops = [];
        const camPlan = [];
        // A hook is earned by an actual opening signal. Do not stamp the same
        // opening zoom onto every source, especially quiet talking-head clips.
        const openingSignal = scoredObs.find((s) => s.obs.relT <= 2.4 && (s.score >= 0.72 || s.obs.matchedObj || s.obs.isCut));
        const hookZoom = openingSignal ? round2(clamp(wideZoom + 0.12 + openingSignal.score * 0.035, 1.06, 1.24)) : wideZoom;
        if (openingSignal) {
          camPlan.push({
            relT: 0,
            transDur: snap(Math.min(0.85, dur * 0.15)),
            zoom: hookZoom,
            aimX: primaryVideo.x,
            aimY: primaryVideo.y,
            style: 'hook',
            isSnap: false,
            deltaZoom: hookZoom - wideZoom,
            energy: openingSignal.obs.aWin.energy,
          });
        }

        let curZoom = hookZoom;
        let prevAimX = primaryVideo.x;
        let lastCamT = 0;
        let lastStyle = 'hook';
        let snapCount = 0;
        let sideSign = 1;
        const editSeed = Math.abs(Math.round((dur * 11) + (phrases.length * 17) + (observations.length * 7))) % 97;
        const sectionSpan = isLongForm ? 75 : Math.max(12, Math.min(28, dur / 3));

        for (const item of picked) {
          const obs = item.obs;
          if (obs.relT - lastCamT < Math.max(activeEditIntensity === 'hyper' ? 2.8 : 4.2, minCadence * 0.72)) continue;

          let nextZoom = curZoom;
          let transDur = 0.24;
          let isSnap = false;
          let style = 'panShift';
          let aimX = obs.subjX;
          let aimY = obs.subjY;
          let reasonTag = 'Emphasis accent';
          const section = Math.floor(obs.relT / sectionSpan);
          const sectionMode = (editSeed + section) % 7;
          const grammar = chooseEditorialGrammar({
            format: activeFormat,
            seed: editSeed,
            section,
            time: obs.relT,
            lastStyle,
            matchedObj: Boolean(obs.matchedObj),
            isCut: Boolean(obs.isCut),
            isEmpWord: item.isEmpWord,
            isPhraseStart: item.isPhraseStart,
            strongPeak: Boolean(obs.aWin.isStrongPeak),
            pause: Boolean(obs.aWin.isPause),
            sectionChange: section > 0 && Math.abs(obs.relT - section * sectionSpan) < 1.2,
            newIdea: item.isPhraseStart,
            lowMotion: obs.motion < 0.055,
            calm: Boolean(item.isCalmReframe),
          });
          const preferredStyle = grammar.style;
          const ruleSummary = grammar.resource?._knowledgeBase ? ` · ${String(grammar.resource.rule || '').slice(0, 96)}` : '';
          const resourceTag = grammar.resource?.id ? ` · KB:${grammar.resource.id}${ruleSummary}` : '';

          // A clean hold is a deliberate knowledge-base decision, not a
          // missing edit. It prevents long-form footage from receiving a
          // repeated zoom whenever the evidence is weak.
          if (preferredStyle === 'hold' && !obs.matchedObj && !obs.isCut && item.score < 1.05) continue;

          if (obs.matchedObj) {
            nextZoom = round2(clamp(wideZoom + (0.48 + obs.matchedObj.worth * 0.22) * zScale, 1.46, 1.84));
            aimX = obs.matchedObj.x;
            aimY = obs.matchedObj.y;
            style = 'objectZoom';
            transDur = snap(0.24);
            reasonTag = `PROOF_OBJECT · Spotlight "${obs.matchedObj.label}"${resourceTag}`;
          } else if (item.isCalmReframe) {
            if (curZoom > wideZoom + 0.16) {
              nextZoom = wideZoom;
              style = 'pullback';
              transDur = snap(2.2);
              reasonTag = 'BREATH_RESET · Slow pull wide';
            } else if (lastStyle !== 'reframe') {
              nextZoom = round2(clamp(wideZoom + 0.14 * zScale, 1.12, 1.26));
              style = 'reframe';
              transDur = snap(2.8);
              reasonTag = 'EXPOSITION_HOLD · Subtle breathing push';
            } else {
              nextZoom = round2(clamp(wideZoom + 0.20 * zScale, 1.18, 1.32));
              aimX = clamp(obs.subjX + sideSign * 0.06, 0.28, 0.72);
              sideSign *= -1;
              style = 'panShift';
              transDur = snap(1.6);
              reasonTag = 'RULE_THIRDS · Smooth lateral reframe';
            }
          } else if (obs.isCut) {
            nextZoom = curZoom > wideZoom + 0.15 ? wideZoom : round2(clamp(wideZoom + 0.26 * zScale, 1.24, 1.40));
            isSnap = true;
            transDur = snap(0.08);
            style = 'cut';
            reasonTag = `VISUAL_CUT · Snap framing sync${resourceTag}`;
          } else if ((obs.aWin.isPause || lastStyle === 'escalate') && curZoom > wideZoom + 0.18) {
            nextZoom = wideZoom;
            style = 'pullback';
            transDur = snap(0.32);
            reasonTag = 'BREATH_RESET · Wide relief on sentence pause';
          } else if (curZoom <= wideZoom + 0.22) {
            nextZoom = round2(clamp(wideZoom + (0.26 + obs.aWin.energy * 0.18) * zScale, 1.24, 1.50));
            const preferPan = preferredStyle === 'panShift' || (preferredStyle !== 'reframe' && preferredStyle !== 'punch' && sectionMode !== 1 && (item.isEmpWord || aiBrain.effectWeights.panShift > aiBrain.effectWeights.jumpCut) && lastStyle !== 'panShift');
            if (preferredStyle === 'pullback' && curZoom > wideZoom + 0.16) {
              nextZoom = wideZoom;
              style = 'pullback';
              transDur = snap(1.7);
              reasonTag = `BREATH_RESET · Knowledge-base release${resourceTag}`;
            } else if (preferredStyle === 'escalate' && curZoom < 1.56 && item.score >= 0.82) {
              nextZoom = round2(clamp(curZoom + 0.18 * zScale, 1.40, 1.68));
              style = 'escalate';
              transDur = snap(0.22);
              reasonTag = `EMPHASIS_ESCALATE · Section build${resourceTag}`;
            } else if (preferredStyle === 'cut' && obs.aWin.isStrongPeak) {
              isSnap = true;
              transDur = snap(0.08);
              style = 'cut';
              reasonTag = `IMPACT_SYNC · Evidence-backed snap${resourceTag}`;
            } else if (preferPan) {
              aimX = clamp(obs.subjX + sideSign * 0.06, 0.28, 0.72);
              sideSign *= -1;
              style = 'panShift';
              reasonTag = `KEY_REVEAL · Rule-of-thirds pan (lead -${Math.round(leadAnticipate * 1000)}ms)${resourceTag}`;
            } else {
              style = preferredStyle === 'reframe' || sectionMode === 2 ? 'reframe' : 'punch';
              reasonTag = `${style === 'reframe' ? 'EXPOSITION_REFRAME' : 'KEY_REVEAL'} · Knowledge-backed grammar${resourceTag}`;
            }
            if (obs.aWin.isStrongPeak && lastStyle !== 'cut' && snapCount < Math.max(2, Math.floor(dur / 22))) {
              isSnap = true;
              transDur = snap(0.08);
              snapCount++;
            } else {
              transDur = snap(0.24);
            }
          } else if (curZoom > wideZoom + 0.24 && curZoom < 1.54 && item.score >= 0.88 && lastStyle !== 'escalate') {
            nextZoom = round2(clamp(curZoom + 0.20 * zScale, 1.48, 1.72));
            style = 'escalate';
            transDur = snap(0.20);
            reasonTag = 'EMPHASIS_ESCALATE · Tight build-up close-up';
          } else {
            nextZoom = wideZoom;
            style = 'pullback';
            isSnap = obs.aWin.isStrongPeak;
            transDur = snap(isSnap ? 0.08 : 0.34);
            reasonTag = 'BREATH_RESET · Return to clean wide anchor';
          }

          if (Math.abs(nextZoom - curZoom) < 0.03 && Math.abs(aimX - prevAimX) < 0.04) continue;

          camPlan.push({
            relT: obs.relT,
            transDur,
            zoom: nextZoom,
            aimX,
            aimY,
            style,
            reasonTag,
            isSnap,
            deltaZoom: Math.abs(nextZoom - curZoom),
            energy: obs.aWin.energy,
          });
          curZoom = nextZoom;
          prevAimX = aimX;
          lastStyle = style;
          lastCamT = obs.relT;
        }

        for (const ed of camPlan) {
          const curAbs = snap(vStart + ed.relT);
          const blockStart = (ed.style === 'punch' || ed.style === 'panShift' || ed.style === 'objectZoom' || ed.style === 'escalate') && !ed.isSnap
            ? snap(Math.max(vStart, curAbs - leadAnticipate))
            : curAbs;
          ops.push({ kind: 'cam', t: blockStart, focusT: curAbs, ed });

          // Motion blur ONLY on large swift zoom deltas (never on slow reframes or every move)
          const motionRule = retrieveEditorialResources({
            category: 'motion-design', format: activeFormat,
            signals: [ed.energy >= 0.72 ? 'strongPeak' : '', ed.isSnap ? 'isCut' : ''].filter(Boolean),
          })[0];
          if (ed.deltaZoom >= 0.36 && !ed.isSnap && ed.transDur <= 0.32 && ed.style !== 'hook' && motionRule) {
            if (motionRule._knowledgeBase) activeKnowledgeUseIds.add(motionRule.id);
            ops.push({
              kind: 'motionBlur',
              t: blockStart,
              focusT: curAbs,
              dur: snap(Math.max(0.18, ed.transDur + 0.04)),
              shutter: ed.style === 'pullback' ? 0.012 : 0.015,
              maxPx: ed.style === 'pullback' ? 54 : 78,
            });
          }
        }

        // Pro Tool B: Animated On-Screen Hook & Key Callout Titles (ONLY when real transcript phrases exist, spaced >= 18s, max 4)
        if (typeof api.Hj === 'function' && primaryVideo.comp && phrases.length > 0) {
          const hookPh = phrases.find((p) => p.start < 2.2);
          const hookText = hookPh
            ? hookPh.words.map((word) => word.text).slice(0, 5).join(' ').replace(/[.?!,]+$/g, '')
            : '';
          if (hookText && hookText.length >= 3 && dur >= 2.2) {
            ops.push({
              kind: 'textClip',
              t: snap(vStart + 0.10),
              focusT: snap(vStart + 0.10),
              dur: Math.min(2.4, dur * 0.4),
              text: hookText,
              color: '#fde047',
              placeY: 0.14,
              label: 'Opening Hook Title',
              motionStyle: 'textReveal',
            });
          }

          let lastTextT = 4.0;
          let textCount = 0;
          for (const ph of phrases) {
            if (textCount >= (isLongForm ? 6 : 3) || ph.start < 5.0 || ph.start > dur - 1.8) continue;
            if (!ph.hasEmp || ph.start - lastTextT < (isLongForm ? 42.0 : 18.0)) continue;
            const snippet = selectVerbatimCallout(ph);
            if (snippet.length >= 3) {
              lastTextT = ph.start;
              textCount++;
              ops.push({
                kind: 'textClip',
                t: snap(vStart + ph.start),
                focusT: snap(vStart + ph.start),
                dur: clamp(ph.end - ph.start + 0.55, 1.4, 2.5),
                text: snippet,
                color: '#ffffff',
                placeY: 0.16,
                label: isLongForm ? `Chapter cue · "${snippet}"` : `Callout "${snippet}"`,
                chapterCue: isLongForm,
                motionStyle: isLongForm ? 'textReveal' : 'bounceEntrance',
              });
            }
          }
        }

        // Pro Tool C: Depth-of-Field Subject Focus (rare — ONLY calm strong storytelling lines >= 36s apart, max 3)
        const focusSpans = [];
        for (const s of scoredObs) {
          if (focusSpans.length >= 3) break;
          if (s.obs.relT < 4.0 || s.obs.relT > dur - 3.0) continue;
          if (!s.obs.aWin.isPause && s.obs.aWin.speechBurst && s.obs.aWin.energy >= 0.42 && s.obs.motion < 0.055 && !s.obs.matchedObj && focusSpans.every((t) => Math.abs(t - s.obs.relT) >= 36.0)) {
            const absT = snap(vStart + s.obs.relT);
            focusSpans.push(s.obs.relT);
            ops.push({ kind: 'focus', t: absT, focusT: absT, dur: snap(Math.min(2.4, Math.max(1.4, vEnd - absT))) });
          }
        }

        // Pro Tool D: Exposure / Contrast Pop Accent (adjust clip) on top climax impact peaks (>= 28s apart, max 3)
        if (typeof api.Hj === 'function' && primaryVideo.comp && activeEditIntensity !== 'clean') {
          const climaxObs = scoredObs
            .filter((s) => s.obs.relT >= 2.5 && s.obs.relT <= dur - 0.8 && s.obs.aWin.isStrongPeak)
            .sort((a, b) => b.score - a.score);
          const pickedFlash = [];
          for (const co of climaxObs) {
            if (pickedFlash.length >= Math.min(3, Math.max(1, Math.floor(dur / 30)))) break;
            if (pickedFlash.every((t) => Math.abs(t - co.obs.relT) >= 28.0)) {
              pickedFlash.push(co.obs.relT);
              const ft = snap(vStart + co.obs.relT);
              ops.push({ kind: 'adjustPop', t: ft, focusT: ft, dur: 0.26, label: 'Exposure Climax Pop' });
            }
          }
        }

        // Pro Tool E: Micro Impact Shake ONLY on rare top vocal/visual climax peaks (>= 34s apart, max 2)
        const maxShakes = Math.min(2, Math.max(1, Math.floor(dur / 36)));
        const impactSpikes = scoredObs
          .filter((s) => s.obs.relT >= 3.0 && s.obs.relT <= dur - 0.8 && s.obs.aWin.isStrongPeak && s.obs.motion >= 0.05)
          .sort((a, b) => b.score - a.score);
        const pickedShakes = [];
        for (const sp of impactSpikes) {
          if (pickedShakes.length >= maxShakes) break;
          if (pickedShakes.every((t) => Math.abs(t - sp.obs.relT) >= 34.0)) {
            const st = snap(vStart + sp.obs.relT);
            pickedShakes.push(sp.obs.relT);
            ops.push({ kind: 'shake', t: st, focusT: st, energy: sp.obs.aWin.energy });
          }
        }

        // Pro Tool F: Red Circle + Animated Arrow Pointer onto real matched objects / visual props!
        const ringHits = [];
        for (const obs of observations) {
          if (obs.relT < 0.7 || obs.relT > dur - 0.6) continue;
          const isMatchedRing = obs.matchedObj?.ring;
          const isDetailProp = !isMatchedRing && obs.hasOffCenterObject && obs.objectWorth >= 0.72 && obs.aWin.speechBurst;
          if ((isMatchedRing || isDetailProp) && ringHits.every((r) => Math.abs(r.relT - obs.relT) >= 5.5)) {
            ringHits.push(obs);
            const absT = snap(vStart + obs.relT);
            const ax = obs.matchedObj ? obs.matchedObj.x : obs.objX;
            const ay = obs.matchedObj ? obs.matchedObj.y : obs.objY;
            const lbl = obs.matchedObj ? obs.matchedObj.label : 'Visual Detail';
            ops.push({ kind: 'circle', t: absT, focusT: absT, aimX: ax, aimY: ay, label: lbl });
            ops.push({ kind: 'arrowPtr', t: absT, focusT: absT, aimX: ax, aimY: ay, label: lbl });
          }
        }

        // Pro Tool G: sound effects are earned, not sprayed. Only use a real
        // transient/object/cut moment, space them out, and keep long-form sparse.
        const sfxHits = [];
        const sfxGap = isLongForm ? 14.0 : 6.0;
        const maxSfx = isLongForm ? Math.min(6, Math.max(1, Math.floor(dur / 24))) : Math.min(10, Math.max(2, Math.floor(dur / 8)));
        const sfxCandidates = audioInfo?.hasAudio ? scoredObs
          .filter((s) => s.obs.relT >= 0.45 && s.obs.relT <= dur - 0.25)
          .map((s) => ({ ...s, worth: (s.obs.matchedObj ? 0.52 : 0) + (s.obs.isCut ? 0.38 : 0) + (s.obs.aWin.isStrongPeak ? 0.34 : s.obs.aWin.isPeak ? 0.16 : 0) + clamp(s.obs.motion * 2.2, 0, 0.18) + (s.isEmpWord ? 0.12 : 0) }))
          .filter((s) => s.worth >= 0.42)
          .sort((a, b) => b.worth - a.worth) : [];
        for (const hit of sfxCandidates) {
          if (sfxHits.length >= maxSfx || sfxHits.some((t) => Math.abs(t - hit.obs.relT) < sfxGap)) continue;
          const soundRule = retrieveEditorialResources({
            category: 'sound', format: activeFormat,
            matchedObj: Boolean(hit.obs.matchedObj), isCut: Boolean(hit.obs.isCut), strongPeak: Boolean(hit.obs.aWin.isStrongPeak),
          })[0];
          if (!soundRule) continue;
          if (soundRule._knowledgeBase) activeKnowledgeUseIds.add(soundRule.id);
          const kind = hit.obs.isCut || hit.obs.aWin.isStrongPeak ? 'whoosh' : hit.obs.matchedObj ? 'click' : 'pop';
          sfxHits.push(hit.obs.relT);
          const st = snap(vStart + hit.obs.relT);
          ops.push({ kind: 'sfx', t: st, focusT: st, sfxKind: kind, volume: round2(clamp(0.18 + hit.worth * 0.22, 0.18, 0.38)), label: `${kind} SFX`, worth: hit.worth });
        }

        // Pro Tool H: add an image visualization only when the spoken object
        // has a matching imported image. Otherwise leave the frame clean.
        const imageHits = [];
        for (const obs of observations) {
          if (!obs.matchedObj || obs.matchedObj.worth < 0.78 || obs.relT < 0.8 || obs.relT > dur - 0.8) continue;
          const nearbyText = mappedWords.filter((w) => Math.abs(w.start - obs.relT) < 0.9).map((w) => w.text).join(' ');
          const image = chooseMatchingImage(api, `${obs.matchedObj.label} ${nearbyText}`);
          if (!image || imageHits.some((t) => Math.abs(t - obs.relT) < 8.0)) continue;
          imageHits.push(obs.relT);
          const it = snap(vStart + obs.relT + 0.04);
          ops.push({ kind: 'imageOverlay', t: it, focusT: it, mediaId: image.id, dur: snap(Math.min(1.8, Math.max(0.9, vEnd - it))), aimX: obs.matchedObj.x, aimY: obs.matchedObj.y, label: `Visualize ${obs.matchedObj.label}`, worth: obs.matchedObj.worth });
          if (imageHits.length >= (isLongForm ? 3 : 5)) break;
        }

        ops.sort((a, b) => a.t - b.t);
        saveAiBrain();
        await recordEditorialKnowledgeRun({ format: activeFormat, duration: dur, styles: camPlan.map((item) => item.style) });

        const filteredOps = ops.filter((op) => {
          if (activeEditIntensity === 'clean' && (op.kind === 'shake' || op.kind === 'adjustPop')) return false;
          return true;
        });

        const describeOp = (op) => {
          if (op.kind === 'cam') return { label: `Zoom ${op.ed.zoom}× (${op.ed.style})`, reason: op.ed.reasonTag || 'Editorial story framing' };
          if (op.kind === 'motionBlur') return { label: `Motion Blur ${Math.round(op.shutter * 1000)}ms`, reason: 'Swift transition ease' };
          if (op.kind === 'textClip') return { label: op.label, reason: 'On-screen retention hook text' };
          if (op.kind === 'focus') return { label: 'Subject DOF Focus', reason: 'Soft background blur on close story line' };
          if (op.kind === 'adjustPop') return { label: op.label, reason: 'Climax brightness & contrast punch' };
          if (op.kind === 'shake') return { label: 'Impact Micro-Shake', reason: 'Top transient vocal accent' };
          if (op.kind === 'circle') return { label: `Red Ring (${op.label})`, reason: 'Matched speech visual highlight' };
          if (op.kind === 'arrowPtr') return { label: `Pointer Arrow (${op.label})`, reason: 'Direct viewer cue to object' };
          if (op.kind === 'sfx') return { label: `${op.label} · ${Math.round(op.worth * 100)}% worth`, reason: 'Transient/object moment earned a restrained audio accent' };
          if (op.kind === 'imageOverlay') return { label: op.label, reason: 'Matching imported image correlated with the spoken object; smooth fade in/out' };
          return { label: op.kind, reason: 'Timeline effect' };
        };

        const planEntries = [
          ...silentSpans.map((s, idx) => ({ id: `cut_${idx}`, time: s.start, label: 'Auto Cut Silence', reason: `${(s.end - s.start).toFixed(1)}s zero-talking gap removed`, preDone: true })),
          ...filteredOps.map((op, idx) => ({ id: `op_${idx}`, time: op.t, ...describeOp(op) })),
        ];
        if (isLongForm) {
          let lastBrollT = -24;
          for (const ph of phrases) {
            if (planEntries.filter((p) => p.id.startsWith('broll_')).length >= 8) break;
            if (ph.start < 8 || ph.start - lastBrollT < 20) continue;
            const cue = ph.text.split(/\s+/).slice(0, 7).join(' ');
            if (cue.length < 8) continue;
            lastBrollT = ph.start;
            planEntries.push({
              id: `broll_${Math.round(ph.start * 10)}`,
              time: vStart + ph.start,
              label: `B-roll cue · ${cue}`,
              reason: 'Suggest supporting footage, screen recording, or visual proof here',
            });
          }
        }

        // Motion-design cues are intentionally sparse. Existing primitives are
        // applied automatically; Fusion-only ideas remain transparent plan cues.
        const motionCueLimit = isLongForm ? 6 : 3;
        const motionCues = [];
        let lastMotionCueT = -24;
        for (const ph of phrases) {
          if (motionCues.length >= motionCueLimit || ph.start < (isLongForm ? 10 : 4) || ph.start > dur - 2) continue;
          if (ph.start - lastMotionCueT < (isLongForm ? 34 : 16) || !ph.hasEmp) continue;
          const asset = chooseAssetSource(ph.text);
          const intent = asset.intent;
          const style = intent.tag === 'title' ? 'textReveal' : intent.tag === 'stat' ? 'bounceEntrance' : intent.tag === 'proof' ? 'animatedArrow' : 'layeredComposition';
          const supported = style === 'textReveal' || style === 'bounceEntrance' || style === 'animatedArrow';
          lastMotionCueT = ph.start;
          motionCues.push({
            id: `motion_${Math.round(ph.start * 10)}`,
            time: vStart + ph.start,
            label: `Motion cue · ${style}`,
            reason: supported
              ? `${intent.tag} beat; use ${asset.sourceLabel} when a matching asset is available`
              : `Fusion-style layered composition cue; safe fallback is existing text/camera primitives`,
            assetSource: asset.sourceId,
            preDone: false,
          });
        }
        planEntries.push(...motionCues);

        if (aiBrain.referenceStyle?.enabled) {
          const styleProfile = isLongForm ? aiBrain.referenceStyle.longform : aiBrain.referenceStyle.shorts;
          const impactCues = scoredObs.filter((s) => s.obs.relT >= 0.6 && s.obs.relT <= dur - 0.4 && s.obs.aWin.isStrongPeak)
            .sort((a, b) => a.obs.relT - b.obs.relT);
          let lastImpactCue = -99;
          let impactCount = 0;
          for (const item of impactCues) {
            if (item.obs.relT - lastImpactCue < (isLongForm ? 12 : 5.5)) continue;
            lastImpactCue = item.obs.relT;
            impactCount++;
            planEntries.push({
              id: `impact_${Math.round(item.obs.relT * 10)}`,
              time: vStart + item.obs.relT,
              label: 'Impact cut cue',
              reason: `Peak-aligned change; lead by ${styleProfile.impactLeadFrames} frames and use flash/zoom only if the transient is clear`,
              preDone: false,
            });
            if (impactCount >= (isLongForm ? 4 : 6)) break;
          }
          if (!isLongForm && styleProfile.progressCue && phrases.length >= 2) {
            const totalSections = Math.min(8, Math.max(2, phrases.filter((ph) => ph.hasEmp).length));
            const progressionHandoff = agentConfig.threeD
              ? create3DPromptingAgentTask({
                template: 'progressionGraphic',
                time: vStart,
                footage: 'the current source clip',
                subject: `ordered sequence with ${totalSections} sections`,
                brief: `Build a clean numbered 3D progression card for an ordered sequence from 1 to ${totalSections}. Use simple readable geometry, restrained depth, clear current-step emphasis, smooth chapter transition motion, and keep all numbers title-safe. Validate the card at the chapter changes before rendering the final version.`,
                text: `1–${totalSections}`,
              })
              : null;
            planEntries.push({
              id: 'progress_tracker',
              time: vStart,
              label: progressionHandoff ? `3D Prompting Agent → 3D Agent · Progress 1–${totalSections}` : `Progress cue · 1–${totalSections}`,
              reason: 'Clean numbered progression graphic for an ordered short-form sequence',
              agent: progressionHandoff ? '3D Agent' : undefined,
              handoff: progressionHandoff || undefined,
              prompt: progressionHandoff?.prompt,
              preDone: false,
            });
          }
        }

        const threeDSignals = phrases.filter((ph) => /\b(3d|three[- ]?d|blender|tracked|tracking|environment|floating|extruded|scene|mask|segmentation|planet|earth|world|building|warehouse|forest|bunker|progress|chapter|next up)\b/i.test(ph.text || ''));
        if (threeDSignals.length > 0 && agentConfig.threeD && aiBrain.threeDPrompting?.enabled) {
          const first3D = threeDSignals[0];
          const signalText = first3D.text || '';
          const template = /\b(tracked|tracking|mask|segmentation)\b/i.test(signalText) ? 'advancedTracking' : /\b(environment|scene|building|warehouse|forest|bunker)\b/i.test(signalText) ? 'environment' : 'trackedText';
          const brief = /\b(planet|earth|world)\b/i.test(signalText)
            ? `Create a large Earth-like planet as the visual subject being discussed. Place it in the scene with believable scale, atmosphere, lighting, rotation, and contact/occlusion logic; keep the speaker and important text readable.`
            : `Create a 3D visual for this spoken idea: ${signalText}. Make the graphic specific to the footage, not a generic decoration.`;
          const handoff = create3DPromptingAgentTask({ template, time: vStart + first3D.start, footage: 'the current source clip', subject: signalText, brief, text: signalText });
          planEntries.push({
            id: `3d_method_${Math.round(first3D.start * 10)}`,
            time: vStart + first3D.start,
            label: `3D Prompting Agent → 3D Agent · ${template}`,
            reason: `Work order at ${fmtTime(vStart + first3D.start)}: ${brief}`,
            agent: '3D Agent',
            handoff,
            prompt: handoff.prompt,
            preDone: false,
          });
        }

        // Respect the user's selected visual language across durations. The
        // planner adapts pacing and effects for long-form; it must not silently
        // swap the requested subtitle treatment.
        const captionStyleForRun = selectedCaptionStyle;
        if (captionStyleForRun !== 'none' && (mappedWords.length > 0 || customCaptionOverride.trim())) {
          planEntries.push({ id: 'subtitles', time: vStart, label: `Captions (${CAPTION_PRESETS[captionStyleForRun].label})`, reason: isLongForm ? 'Chapter-aware phrase captions for long-form YouTube' : 'Opus Clip synced dynamic captions' });
        }
        planEntries.sort((a, b) => a.time - b.time);
        debrief.setPlan(planEntries);
        for (const pe of planEntries) {
          if (pe.preDone) debrief.markApplied(pe.id);
        }
        debrief.setStatus(agentConfig.editing ? 'Edit Plan Ready · Editing…' : 'Edit Plan Ready');

        const inspPt = getInspectorPoint();
        const opWait = 105;
        const runConfigHandoff = async () => {
          if (!agentConfig.autoconfig) return;
          cursors.editing.setLabel('Editing');
          cursors.autoconfig.setTarget(inspPt.x, inspPt.y);
          cursors.autoconfig.setLabel('Config');
          cursors.autoconfig.show();
          await sleep(opWait);
          cursors.autoconfig.setLabel('Config');
          cursors.rippleClick(inspPt.x, inspPt.y, '#06b6d4');
          await sleep(Math.max(40, Math.round(opWait * 0.85)));
          cursors.autoconfig.hide();
        };

        if (agentConfig.editing) {
          const edStartPt = getTimelinePoint(winId, vStart, dur, vStart, 'camera');
          cursors.editing.snapTo(edStartPt.x, edStartPt.y);
          cursors.editing.setLabel('Editing');
          cursors.editing.show();
          cursors.autoconfig.snapTo(inspPt.x, inspPt.y);

          for (let idx = 0; idx < filteredOps.length; idx++) {
            if (activeRunCancelled) break;
            const op = filteredOps[idx];
            const rowHint = (op.kind === 'circle' || op.kind === 'arrowPtr') ? 'actions' : op.kind === 'sfx' ? 'audio' : op.kind === 'textClip' || op.kind === 'adjustPop' || op.kind === 'imageOverlay' ? 'video' : 'camera';
            scrollTimelineToTime(op.t);
            const tlPt = getTimelinePoint(winId, vStart, dur, op.t, rowHint);
            cursors.editing.setTarget(tlPt.x, tlPt.y);
            cursors.editing.setLabel('Editing');
            await cursors.waitArrival(cursors.editing, tlPt.x, tlPt.y, Math.max(45, Math.round(opWait * 0.6)), 300);
            api.jr(op.focusT);

            if (op.kind === 'cam') {
              const ed = op.ed;
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const target = ed.style === 'hook'
                ? { x: primaryVideo.x, y: primaryVideo.y }
                : mapSubjectToCamera(primaryVideo, ed.aimX, ed.aimY, ed.zoom);
              const camBlk = api.ds('camTransform', op.t);
              if (camBlk) {
                registerBlk(camBlk);
                camBlk.duration = ed.transDur;
                await runConfigHandoff();
                if (api.Kt(camBlk)) api.rG(camBlk, { zoom: ed.zoom, x: target.x, y: target.y });
                if (ed.isSnap && typeof api.IV === 'function') api.IV(camBlk, true);
                api.EV(proj, camBlk.id);
              }
            } else if (op.kind === 'motionBlur') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const mbBlk = api.ds('motionBlur', op.t);
              if (mbBlk) {
                registerBlk(mbBlk);
                mbBlk.duration = op.dur;
                await runConfigHandoff();
                mbBlk.shutter = op.shutter;
                mbBlk.maxPx = op.maxPx;
                if (api.Kt(mbBlk)) api.rG(mbBlk, { shutter: op.shutter, maxPx: op.maxPx });
                api.EV(proj, mbBlk.id);
              }
            } else if (op.kind === 'textClip' && primaryVideo.comp && typeof api.Hj === 'function') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const tClip = api.Hj(primaryVideo.comp, 'text', Math.max(0, op.t - vStart));
              if (tClip) {
                tClip._aiEdit = true;
                tClip.duration = op.dur;
                tClip.y = op.chapterCue ? 0.10 : op.placeY;
                // Browser-safe fallback for Fusion Letter Zoom / Super Bouncy Down.
                // Keep the requested style as metadata for future native animation support.
                tClip._aiMotionStyle = op.motionStyle || (op.chapterCue ? 'textReveal' : 'fade');
                tClip.entrance = op.motionStyle === 'bounceEntrance'
                  ? { kind: 'fade', dir: 'up', duration: 0.34, overshoot: 1.08 }
                  : { kind: 'fade', dir: 'up', duration: 0.25 };
                tClip.exit = { kind: 'fade', dir: 'down', duration: 0.22 };
                tClip.textLayer = {
                  text: op.text,
                  size: Math.round((proj.height || 1080) * 0.056),
                  color: op.chapterCue ? '#38bdf8' : (op.color || '#fde047'),
                  weight: 800,
                  align: 'center',
                  shadow: true,
                };
                if (typeof api.Ds === 'function') api.Ds(primaryVideo.comp);
                await runConfigHandoff();
              }
            } else if (op.kind === 'focus') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const focBlk = api.ds('camFocus', op.t);
              if (focBlk) {
                registerBlk(focBlk);
                focBlk.duration = op.dur;
                focBlk.strength = 4.8;
                focBlk.maxBlur = 16;
                if (api.Kt(focBlk)) api.rG(focBlk, { strength: 4.8, maxBlur: 16, dolly: 0 });
                api.EV(proj, focBlk.id);
                await runConfigHandoff();
              }
            } else if (op.kind === 'adjustPop' && primaryVideo.comp && typeof api.Hj === 'function') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const adjClip = api.Hj(primaryVideo.comp, 'adjust', Math.max(0, op.t - vStart));
              if (adjClip) {
                adjClip._aiEdit = true;
                adjClip.duration = op.dur;
                adjClip.exit = { kind: 'fade', dir: 'auto', duration: op.dur * 0.85 };
                adjClip.effects = { brightness: 1.24, contrast: 1.18, saturate: 1.14, hueRotate: 0, blur: 0, grayscale: 0, strength: 0.9 };
                if (typeof api.Ds === 'function') api.Ds(primaryVideo.comp);
                await runConfigHandoff();
              }
            } else if (op.kind === 'shake') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const shakeBlk = api.ds('camNoise', op.t);
              if (shakeBlk) {
                registerBlk(shakeBlk);
                shakeBlk.duration = 0.32;
                shakeBlk.easeIn = 0.04;
                shakeBlk.easeOut = 0.24;
                const str = round2(1.9 + op.energy * 1.1);
                const jit = round2(0.40 + op.energy * 0.28);
                await runConfigHandoff();
                shakeBlk.noise = { ...(shakeBlk.noise || api.lf), strength: str, smooth: 0.55, x: 0.9, y: 0.75, jitter: jit, jitterRate: 11, breathe: 0.5, zoom: 0.28, seed: 11 + idx };
                if (api.Kt(shakeBlk)) api.rG(shakeBlk, { strength: str, jitter: jit, breathe: 0.5 });
                api.EV(proj, shakeBlk.id);
              }
            } else if (op.kind === 'lens') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const lensBlk = api.ds('camLens', op.t);
              if (lensBlk) {
                registerBlk(lensBlk);
                lensBlk.duration = op.dur;
                lensBlk.atAnyZoom = true;
                lensBlk.easeIn = 0.16;
                lensBlk.easeOut = 0.26;
                await runConfigHandoff();
                lensBlk.lens = { ...(proj.lens || {}), distortion: 0, aberration: 0, edgeBlur: 0, vignette: op.vig, vignetteSize: 0.58, halation: 0.05 };
                if (api.Kt(lensBlk)) api.rG(lensBlk, { distortion: 0, edgeBlur: 0, vignette: op.vig });
                api.EV(proj, lensBlk.id);
              }
            } else if (op.kind === 'circle') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const circBlk = api.ds('circle', op.t);
              if (circBlk) {
                registerBlk(circBlk);
                circBlk.drawRedRing = true;
                circBlk.ringColor = '#ef4444';
                circBlk.duration = Math.min(1.6, Math.max(0.8, vEnd - op.t));
                const ringTarget = mapSubjectToCamera(primaryVideo, op.aimX, op.aimY, 1);
                circBlk.x = ringTarget.x;
                circBlk.y = ringTarget.y;
                circBlk.width = 0.22;
                circBlk.height = 0.24;
                await runConfigHandoff();
              }
            } else if (op.kind === 'arrowPtr') {
              cursors.editing.setLabel('Editing');
              cursors.rippleClick(tlPt.x, tlPt.y, '#3b82f6');
              const arrBlk = api.ds('arrow', op.t);
              if (arrBlk) {
                registerBlk(arrBlk);
                arrBlk.duration = Math.min(1.5, Math.max(0.8, vEnd - op.t));
                const tgt = mapSubjectToCamera(primaryVideo, op.aimX, op.aimY, 1);
                arrBlk.toX = tgt.x;
                arrBlk.toY = tgt.y;
                arrBlk.x = clamp(tgt.x > 0.5 ? tgt.x - 0.16 : tgt.x + 0.16, 0.12, 0.88);
                arrBlk.y = clamp(tgt.y > 0.5 ? tgt.y - 0.12 : tgt.y + 0.12, 0.12, 0.88);
                await runConfigHandoff();
              }
            } else if (op.kind === 'sfx') {
              cursors.editing.setLabel('SFX');
              cursors.rippleClick(tlPt.x, tlPt.y, '#f59e0b');
              const sfxMedia = await ensureAiSfxMedia(api, op.sfxKind);
              const sfxTrack = audioInfo?.hasAudio === false ? 0 : 1;
              const sfxClip = addAiAudioClip(api, primaryVideo.comp, sfxMedia, Math.max(0, op.t - vStart), op.volume, sfxTrack);
              if (sfxClip) {
                registerBlk(sfxClip);
                await runConfigHandoff();
              }
            } else if (op.kind === 'imageOverlay') {
              cursors.editing.setLabel('Visual');
              cursors.rippleClick(tlPt.x, tlPt.y, '#38bdf8');
              const imageMedia = (api.media || {})[op.mediaId];
              const imageClip = addAiImageClip(api, primaryVideo.comp, imageMedia, Math.max(0, op.t - vStart), op.dur, op.aimX, op.aimY);
              if (imageClip) {
                registerBlk(imageClip);
                await runConfigHandoff();
              }
            }
            debrief.markApplied(`op_${idx}`);
          }

          cursors.editing.hide();
          cursors.autoconfig.hide();

          // Dedicated Purple Subtitles Agent!
          if (captionStyleForRun !== 'none' && (mappedWords.length > 0 || customCaptionOverride.trim())) {
            const subPt = getTimelinePoint(winId, vStart, dur, vStart + dur * 0.25, 'actions');
            const capSt = getStageRect();
            const capStageX = capSt.left + capSt.width * 0.50;
            const capStageY = capSt.top + capSt.height * 0.84;
            cursors.subtitles.snapTo(subPt.x, subPt.y);
            cursors.subtitles.setLabel('Subtitles');
            cursors.subtitles.show();
            cursors.subtitles.setTarget(subPt.x, subPt.y);
            await cursors.waitArrival(cursors.subtitles, subPt.x, subPt.y, 90, 320);
            cursors.rippleClick(subPt.x, subPt.y, '#a855f7');
            const subCount = createOpusSubtitles(api, primaryVideo, mappedWords, captionStyleForRun, customCaptionOverride);
            if (subCount > 0) {
              cursors.subtitles.setTarget(capStageX, capStageY);
              await cursors.waitArrival(cursors.subtitles, capStageX, capStageY, 90, 340);
              cursors.rippleClick(capStageX, capStageY, '#a855f7');
              await sleep(160);
              debrief.markApplied('subtitles');
            }
            cursors.subtitles.hide();
          }
        }

        cursors.editing.hide();
        cursors.autoconfig.hide();
        cursors.subtitles.hide();
        await yieldToBrowser();

        if (activeRunCancelled) {
          api.jr(vStart);
          return;
        }

        try { localStorage.setItem('sp_ai_edit_ids', JSON.stringify(newIds)); } catch {}
        api.jr(vStart);

        api.Et(`AI Edit complete: ${appliedBlocks.length} blocks · ${activeKnowledgeUseIds.size} knowledge rules consulted`, 'circle-check');
      } finally {
        api.gl();
        api.Cl();
      }
    } catch (err) {
      console.error('[AI Edit error]', err);
      api.Et(`AI Edit failed: ${err?.message || err}`, 'circle-alert');
    } finally {
      restoreUserPlayback();
      // AI Edit owns the preview only for the duration of the run. Always
      // cancel any pending playback gate/frame and leave the visible player
      // at a clean, playable position, including when STT or Viewing fails.
      try { if (typeof api.Rn === 'function') api.Rn(); } catch {}
      try { if (typeof api.jr === 'function') api.jr(vStart); } catch {}
      if (analyzerVideo) {
        analyzerVideo.removeAttribute('src');
        analyzerVideo.load();
        analyzerVideo.remove();
      }
      cursors.destroy();
      activeRunRunning = false;
      activeRunStop = null;
      btn.innerHTML = origHtml;
      positionBtn();
    }
  }

  function toggleCaptionsMenu(capBtn) {
    const existing = document.getElementById(CAP_MENU_ID);
    if (existing) {
      existing.remove();
      return;
    }

    const menu = document.createElement('div');
    menu.id = CAP_MENU_ID;

    const render = () => {
      menu.innerHTML = `
        <div class="sp-cap-hdr">Opus Clip Caption Style</div>
        ${Object.values(CAPTION_PRESETS).map((p) => `
          <button type="button" class="sp-cap-opt ${selectedCaptionStyle === p.id ? 'active' : ''}" data-preset="${p.id}">
            <span>
              <strong>${p.label}</strong>
              <span class="sp-cap-sub">${p.desc}</span>
            </span>
            ${p.textColor ? `<span class="sp-cap-swatch" style="background:${p.textColor}"></span>` : ''}
          </button>
        `).join('')}
        <input type="text" class="sp-cap-input" placeholder="Optional custom subtitle text…" value="${customCaptionOverride.replace(/"/g, '&quot;')}" />
      `;

      menu.querySelectorAll('.sp-cap-opt').forEach((opt) => {
        opt.addEventListener('click', () => {
          selectedCaptionStyle = opt.dataset.preset;
          try { localStorage.setItem('sp_caption_preset', selectedCaptionStyle); } catch {}
          capBtn.innerHTML = `<span class="press-body">${CAP_SVG}<span>${CAPTION_PRESETS[selectedCaptionStyle].label}</span></span>`;
          positionBtn();
          menu.remove();
        });
      });

      const inp = menu.querySelector('.sp-cap-input');
      if (inp) {
        inp.addEventListener('input', () => { customCaptionOverride = inp.value; });
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') menu.remove(); });
      }
    };

    render();
    document.body.appendChild(menu);

    const r = capBtn.getBoundingClientRect();
    menu.style.left = `${Math.max(12, Math.round(r.right - 268))}px`;
    menu.style.top = `${Math.max(12, Math.round(r.top - menu.offsetHeight - 8))}px`;

    const closeOnOut = (e) => {
      if (!menu.contains(e.target) && e.target !== capBtn && !capBtn.contains(e.target)) {
        menu.remove();
        window.removeEventListener('pointerdown', closeOnOut, true);
      }
    };
    setTimeout(() => window.addEventListener('pointerdown', closeOnOut, true), 10);
  }

  async function showEditorialKnowledgeManager() {
    await ensureEditorialKnowledgeBase();
    document.getElementById('sp-kb-manager')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'sp-kb-manager';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:10150;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:16px;font:12px/1.45 system-ui,sans-serif;color:#f4f4f5';
    const panel = document.createElement('section');
    panel.style.cssText = 'width:min(760px,96vw);max-height:88vh;overflow:auto;background:#141416;border:1px solid rgba(255,255,255,.16);border-radius:12px;box-shadow:0 24px 70px #000;padding:16px';
    overlay.appendChild(panel);

    const field = (labelText, placeholder, multi = false) => {
      const wrap = document.createElement('label');
      wrap.style.cssText = 'display:grid;gap:4px;color:#a1a1aa;font-size:11px';
      wrap.append(document.createTextNode(labelText));
      const control = document.createElement(multi ? 'textarea' : 'input');
      if (!multi) control.type = 'text';
      control.placeholder = placeholder;
      control.style.cssText = `width:100%;box-sizing:border-box;padding:8px;border:1px solid rgba(255,255,255,.12);border-radius:6px;background:#0d0d0e;color:#f4f4f5;font:12px/1.4 system-ui,sans-serif;${multi ? 'min-height:72px;resize:vertical' : ''}`;
      wrap.appendChild(control);
      return { wrap, control };
    };
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px';
    const title = document.createElement('strong');
    title.textContent = 'Editorial Knowledge Database';
    title.style.fontSize = '15px';
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = 'Close';
    close.style.cssText = 'padding:6px 10px;border:1px solid rgba(255,255,255,.15);border-radius:6px;background:#202023;color:#fff;cursor:pointer';
    close.addEventListener('click', () => overlay.remove());
    header.append(title, close);
    panel.appendChild(header);

    const privacy = document.createElement('p');
    privacy.textContent = `Stored in this browser's IndexedDB (${editorialKnowledge.length} rules). Edit-run records store rule IDs and style metrics only—never video, audio, or transcripts. Export the JSON to back it up or move it to another browser.`;
    privacy.style.cssText = 'margin:0 0 12px;color:#a1a1aa';
    panel.appendChild(privacy);

    const toolbar = document.createElement('div');
    toolbar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px';
    const actionButton = (text) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = text;
      button.style.cssText = 'padding:6px 9px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:#202023;color:#fff;cursor:pointer';
      toolbar.appendChild(button); return button;
    };
    const exportButton = actionButton('Export database JSON');
    const importButton = actionButton('Import database JSON');
    const importFile = document.createElement('input'); importFile.type = 'file'; importFile.accept = '.json,application/json'; importFile.hidden = true;
    toolbar.appendChild(importFile);
    exportButton.addEventListener('click', async () => {
      const payload = await window.__spEditorialKB.export();
      const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = 'screenplay-editorial-knowledge.json'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    importButton.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', async () => {
      const file = importFile.files?.[0]; if (!file) return;
      try {
        const payload = JSON.parse(await file.text());
        if (!Array.isArray(payload.entries)) throw new Error('Expected an entries array.');
        for (const entry of payload.entries) await saveEditorialKnowledgeEntry({ ...entry, builtIn: false });
        status.textContent = `Imported ${payload.entries.length} knowledge entries.`;
        renderList();
      } catch (error) { status.textContent = `Import failed: ${error.message}`; }
      importFile.value = '';
    });
    panel.appendChild(toolbar);

    const status = document.createElement('div');
    status.style.cssText = 'min-height:18px;margin:4px 0;color:#86efac';
    panel.appendChild(status);

    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:6px;max-height:270px;overflow:auto;margin-bottom:14px';
    panel.appendChild(list);
    const renderList = () => {
      list.replaceChildren();
      for (const entry of editorialKnowledge.slice().sort((a, b) => a.title.localeCompare(b.title))) {
        const card = document.createElement('article');
        card.style.cssText = 'padding:8px 10px;border:1px solid rgba(255,255,255,.09);border-radius:7px;background:#101011';
        const name = document.createElement('strong'); name.textContent = `${entry.title}${entry.builtIn ? ' · built-in' : ''}`;
        const rule = document.createElement('div'); rule.textContent = entry.rule; rule.style.cssText = 'margin-top:3px;color:#d4d4d8';
        const detail = document.createElement('small'); detail.textContent = `Tags: ${(entry.tags || []).join(', ') || 'none'} · Source: ${entry.source?.title || 'user-added'}${editorialKnowledgeFeedback[entry.id] ? ` · Feedback score ${editorialKnowledgeFeedback[entry.id]}` : ''}`; detail.style.color = '#8b8b94';
        card.append(name, rule, detail);
        const feedbackRow = document.createElement('div'); feedbackRow.style.cssText = 'display:flex;gap:5px;margin-top:5px;flex-wrap:wrap';
        for (const [label, signal] of [['Helpful', 'good'], ['Too repetitive', 'too_spammy'], ['Not relevant', 'not_relevant']]) {
          const rate = document.createElement('button'); rate.type = 'button'; rate.textContent = label;
          rate.style.cssText = 'padding:3px 7px;border:1px solid rgba(255,255,255,.12);border-radius:5px;background:#202023;color:#d4d4d8;cursor:pointer';
          rate.addEventListener('click', async () => {
            await recordEditorialKnowledgeFeedback(signal, { kbEntryIds: [entry.id], format: activeKnowledgeFormat });
            status.textContent = `Feedback saved for “${entry.title}”. Future matches will be weighted accordingly.`;
            renderList();
          });
          feedbackRow.appendChild(rate);
        }
        card.appendChild(feedbackRow);
        if (!entry.builtIn) {
          const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove';
          remove.style.cssText = 'margin-top:5px;padding:3px 7px;border:1px solid rgba(255,255,255,.12);border-radius:5px;background:#202023;color:#fca5a5;cursor:pointer';
          remove.addEventListener('click', async () => { await deleteEditorialKnowledgeEntry(entry.id); renderList(); privacy.textContent = `Stored in this browser's IndexedDB (${editorialKnowledge.length} rules). Edit-run records store rule IDs and style metrics only—never video, audio, or transcripts. Export the JSON to back it up or move it to another browser.`; });
          card.appendChild(remove);
        }
        list.appendChild(card);
      }
    };
    renderList();

    const form = document.createElement('form');
    form.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
    const titleField = field('Rule title', 'e.g. Use a reaction cut only when a real reaction exists');
    const categoryField = field('Rule category', 'custom, story, pacing, text, sound, motion-design');
    const tagsField = field('Retrieval tags (comma-separated)', 'matchedObj, newIdea, isCut');
    const signalsField = field('Trigger signals (comma-separated)', 'matchedObj, isCut, strongPeak, pause, phraseStart');
    const ruleField = field('Editing rule', 'When this footage/story condition applies, do…', true);
    const avoidField = field('Do not use when (comma-separated)', 'single subject, weak signal');
    const sourceField = field('Source / reference', 'URL or note name');
    const stylesField = field('Preferred edit styles (optional)', 'objectZoom, reframe, pullback, cut');
    form.append(titleField.wrap, categoryField.wrap, tagsField.wrap, signalsField.wrap);
    ruleField.wrap.style.gridColumn = '1 / -1'; form.appendChild(ruleField.wrap);
    form.append(avoidField.wrap, sourceField.wrap, stylesField.wrap);
    const save = document.createElement('button'); save.type = 'submit'; save.textContent = 'Add rule to database';
    save.style.cssText = 'grid-column:1 / -1;justify-self:start;padding:7px 10px;border:0;border-radius:6px;background:#fff;color:#111;cursor:pointer;font-weight:650';
    form.appendChild(save);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        const rawSource = sourceField.control.value.trim();
        const looksLikeUrl = /^https?:\/\//i.test(rawSource);
        await saveEditorialKnowledgeEntry({
          title: titleField.control.value,
          rule: ruleField.control.value,
          category: categoryField.control.value.trim() || 'custom',
          tags: tagsField.control.value.split(',').map((x) => x.trim()).filter(Boolean),
          signals: signalsField.control.value.split(',').map((x) => x.trim()).filter(Boolean),
          avoid: avoidField.control.value.split(',').map((x) => x.trim()).filter(Boolean),
          styles: stylesField.control.value.split(',').map((x) => x.trim()).filter(Boolean),
          formats: ['shorts', 'longform'],
          source: { title: looksLikeUrl ? 'User reference' : (rawSource || 'User-added knowledge'), url: looksLikeUrl ? rawSource : '', note: looksLikeUrl ? '' : rawSource },
          builtIn: false,
        });
        titleField.control.value = ''; categoryField.control.value = ''; tagsField.control.value = ''; signalsField.control.value = ''; ruleField.control.value = ''; avoidField.control.value = ''; sourceField.control.value = ''; stylesField.control.value = '';
        status.textContent = 'Rule saved. It will be retrieved on the next AI edit when its tags match.';
        renderList();
        privacy.textContent = `Stored in this browser's IndexedDB (${editorialKnowledge.length} rules). Edit-run records store rule IDs and style metrics only—never video, audio, or transcripts. Export the JSON to back it up or move it to another browser.`;
      } catch (error) { status.textContent = error.message; }
    });
    panel.appendChild(form);
    overlay.addEventListener('click', (event) => { if (event.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
  }

  function toggleAiMenu(aiBtn) {
    if (activeRunRunning) {
      activeRunCancelled = true;
      try { activeRunStop?.(); } catch {}
      return;
    }
    const existing = document.getElementById(AI_MENU_ID);
    if (existing) {
      existing.remove();
      return;
    }

    const capMenu = document.getElementById(CAP_MENU_ID);
    if (capMenu) capMenu.remove();

    const menu = document.createElement('div');
    menu.id = AI_MENU_ID;

    const render = () => {
      menu.innerHTML = `
        <div class="sp-am-hdr">
          <span>Agents</span>
          <span></span>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="viewing" ${agentConfig.viewing ? 'checked' : ''}/>Viewing</label>
            <label class="sp-am-lbl" style="font-size:10.5px;color:var(--ui-ink-2,#a1a1aa)">Think<input type="checkbox" class="sp-sw" data-key="viewingThink" ${agentConfig.viewingThink ? 'checked' : ''}/></label>
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="autocut" ${agentConfig.autocut ? 'checked' : ''}/>Auto Cut</label>
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="editing" ${agentConfig.editing ? 'checked' : ''}/>Editing</label>
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="autoconfig" ${agentConfig.autoconfig ? 'checked' : ''}/>Auto Config</label>
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="threeD" ${agentConfig.threeD ? 'checked' : ''}/>3D Agent</label>
          </div>
        </div>

        <div class="sp-am-sec">
          <button type="button" data-kb-open style="width:100%;padding:7px 8px;border:1px solid rgba(255,255,255,.12);border-radius:6px;background:rgba(255,255,255,.05);color:#f4f4f5;text-align:left;cursor:pointer">Editorial Knowledge Database · ${editorialKnowledge.length || 'loading'} rules</button>
          <div style="font-size:10px;color:var(--ui-ink-2,#a1a1aa);margin-top:4px">Source-backed editing rules, custom notes, and feedback</div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row" style="margin-bottom:6px">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-cap-toggle ${selectedCaptionStyle !== 'none' ? 'checked' : ''}/>Captions</label>
          </div>
          ${selectedCaptionStyle !== 'none' ? `
          <div class="sp-am-row">
            <span style="font-size:10.5px;color:#a1a1aa">Word Color</span>
            <div style="display:flex;align-items:center;gap:4px">
              ${['#fde047', '#4ade80', '#38bdf8', '#f87171', '#c084fc', '#fb923c', '#ffffff'].map((hex) => `
                <button type="button" data-word-swatch="${hex}" title="${hex}" style="width:14px;height:14px;border-radius:4px;border:${(agentConfig.captionWordColor || '#fde047').toLowerCase() === hex ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)'};background:${hex};cursor:pointer;padding:0"></button>
              `).join('')}
              <input type="color" data-word-color value="${agentConfig.captionWordColor || '#fde047'}" style="width:18px;height:16px;border:none;background:transparent;padding:0;cursor:pointer" title="Custom color" />
            </div>
          </div>
          ` : ''}
        </div>

        <button type="button" class="k-btn primary sm" style="width:100%;justify-content:center" data-run-now>
          <span class="press-body"><span>Run AI Edit</span></span>
        </button>
      `;

      menu.querySelector('[data-cap-toggle]')?.addEventListener('change', (e) => {
        selectedCaptionStyle = e.target.checked ? 'opus_bold' : 'none';
        try { localStorage.setItem('sp_caption_preset', selectedCaptionStyle); } catch {}
        render();
      });
      menu.querySelector('[data-kb-open]')?.addEventListener('click', () => {
        menu.remove();
        showEditorialKnowledgeManager();
      });
      const applyWordColor = (col) => {
        agentConfig.captionWordColor = col;
        saveAgentConfig();
        const tracks = window.__spAi?.project?.subtitleTracks || [];
        for (const tr of tracks) {
          if (tr._aiEdit || tr.look === 'text') {
            tr.textColor = col;
            tr.textLook = { ...(tr.textLook || {}), singleLine: true, outline: true, baseColor: '#ffffff', highlightColor: col };
          }
        }
        window.__spAi?.Cl?.();
      };
      menu.querySelectorAll('[data-word-swatch]').forEach((sw) => {
        sw.addEventListener('click', () => {
          applyWordColor(sw.dataset.wordSwatch);
          render();
        });
      });
      menu.querySelector('[data-word-color]')?.addEventListener('input', (e) => {
        applyWordColor(e.target.value);
      });

      menu.querySelectorAll('input[data-key]').forEach((inp) => {
        inp.addEventListener('change', () => {
          agentConfig[inp.dataset.key] = inp.checked;
          saveAgentConfig();
          if (inp.dataset.key === 'useOpusApi') render();
        });
      });
      menu.querySelectorAll('input[data-text]').forEach((inp) => {
        inp.addEventListener('input', () => {
          agentConfig[inp.dataset.text] = inp.value;
          saveAgentConfig();
        });
      });
      menu.querySelector('[data-run-now]')?.addEventListener('click', () => {
        menu.remove();
        runAiEdit(aiBtn);
      });
    };

    render();
    document.body.appendChild(menu);

    const r = aiBtn.getBoundingClientRect();
    menu.style.left = `${Math.max(12, Math.round(r.right - 288))}px`;
    menu.style.top = `${Math.max(12, Math.round(r.top - menu.offsetHeight - 8))}px`;

    const closeOnOut = (e) => {
      if (!menu.contains(e.target) && e.target !== aiBtn && !aiBtn.contains(e.target)) {
        menu.remove();
        window.removeEventListener('pointerdown', closeOnOut, true);
      }
    };
    setTimeout(() => window.addEventListener('pointerdown', closeOnOut, true), 10);
  }

  function findTimelineRulerBar() {
    const exact = document.querySelector('[data-tour="render-range"]');
    if (exact) return exact;

    const candidates = Array.from(document.querySelectorAll('span, div'));
    const timelineLabel = candidates.find(
      (el) => el.children.length === 0 && el.textContent.trim() === 'Timeline'
    );
    if (!timelineLabel) return null;

    let cur = timelineLabel.parentElement;
    let best = null;
    while (cur && cur !== document.body) {
      const r = cur.getBoundingClientRect();
      if (r.width > 350 && r.height >= 20 && r.height <= 64) {
        best = cur;
      } else if (r.height > 64) {
        break;
      }
      cur = cur.parentElement;
    }
    return best;
  }

  let trackedBar = null;
  let resizeObs = null;

  function positionBtn() {
    const btn = document.getElementById(BTN_ID);
    const capBtn = document.getElementById(CAP_BTN_ID);
    const dbBtn = document.getElementById('sp-debrief-btn');
    const dbPanel = document.getElementById('sp-ai-debrief-panel');
    if (capBtn) capBtn.remove();
    if (dbBtn) dbBtn.remove();
    if (dbPanel) dbPanel.remove();
    if (!btn) return;
    const bar = trackedBar && document.contains(trackedBar) ? trackedBar : findTimelineRulerBar();
    if (!bar) {
      btn.style.display = 'none';
      return;
    }
    trackedBar = bar;
    const rect = bar.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = 'inline-flex';
    const top = Math.round(rect.top + (rect.height - btn.offsetHeight) / 2);
    const curLeft = Math.round(rect.right - btn.offsetWidth - 8);
    btn.style.top = `${top}px`;
    btn.style.left = `${curLeft}px`;
  }

  let didInitWorkspace = false;

  const SHORT_BUTTON_HINTS = [
    [/take the tour/i, 'Tour'],
    [/composition effects/i, 'VFX'],
    [/camera view|camera position|camera bounds/i, 'Camera'],
    [/add window|media window|video window/i, 'Video'],
    [/add cursor|cursor action|pointer/i, 'Cursor'],
    [/fullscreen/i, 'Fullscreen'],
    [/select|move windows/i, 'Select'],
    [/pan view/i, 'Pan'],
    [/zoom view|zoom in|zoom out/i, 'Zoom'],
    [/reset|fit view/i, 'Fit'],
    [/isolate/i, 'Isolate'],
    [/loop/i, 'Loop'],
    [/mute/i, 'Mute'],
    [/snapshot/i, 'Snapshot'],
    [/project settings/i, 'Settings'],
    [/editor theme/i, 'Theme'],
    [/desktop size|canvas/i, 'Canvas'],
    [/collapse.*media|media pool/i, 'Media'],
    [/new bin|bin/i, 'Bin'],
    [/nothing copied|paste/i, 'Paste'],
    [/relink/i, 'Relink'],
    [/remove from the pool|remove/i, 'Remove'],
    [/record.*voice|record.*recorder|voice.?over/i, 'Voice'],
    [/use framing/i, 'Framing'],
    [/depth of field/i, 'DOF'],
    [/camera shake/i, 'Shake'],
    [/motion blur/i, 'Blur'],
    [/speak a line|speak/i, 'Speak'],
    [/subtitle|caption/i, 'Subtitle'],
    [/taskbar/i, 'Taskbar'],
    [/wallpaper|colour|color/i, 'Background'],
    [/upload/i, 'Upload'],
    [/render/i, 'Render'],
    [/undo/i, 'Undo'],
    [/redo/i, 'Redo'],
  ];

  function shortenButtonHints() {
    for (const el of document.querySelectorAll('button[title], [role="button"][title], button[aria-label], [role="button"][aria-label]')) {
      if (el.id === BTN_ID) continue;
      const raw = el.dataset.spFullHint || el.getAttribute('aria-label') || el.getAttribute('title') || '';
      if (!raw) continue;
      if (!el.dataset.spFullHint) el.dataset.spFullHint = raw;
      const match = SHORT_BUTTON_HINTS.find(([re]) => re.test(raw));
      const keyword = match ? match[1] : raw.split(/[·:—]/)[0].trim().split(/\s+/).slice(0, 2).join(' ');
      if (keyword && keyword.length < raw.length) {
        if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', keyword);
        if (el.hasAttribute('title')) el.setAttribute('title', keyword);
      }
    }
  }

  function ensureUI() {
    injectStyles();
    hideLogoFallback();
    shortenButtonHints();
    if (window.__spAi?.project) {
      normalizeVideoWorkspace(window.__spAi);
      installPlaybackPerformanceGuard(window.__spAi);
    }

    if (!didInitWorkspace && window.__spAi?.project) {
      const { videos } = findTimelineVideos(window.__spAi);
      normalizeVideoWorkspace(window.__spAi);
      if (videos.length > 0) {
        didInitWorkspace = true;
      }
    }

    let btn = document.getElementById(BTN_ID);
    const oldCap = document.getElementById(CAP_BTN_ID);
    const oldDb = document.getElementById('sp-debrief-btn');
    const oldDbPanel = document.getElementById('sp-ai-debrief-panel');
    if (oldCap) oldCap.remove();
    if (oldDb) oldDb.remove();
    if (oldDbPanel) oldDbPanel.remove();
    const bar = findTimelineRulerBar();
    if (!bar) return;

    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      btn.className = 'k-btn primary sm';
      btn.title = 'AI Edit';
      btn.innerHTML = `<span class="press-body"><span>AI Edit</span></span>`;
      btn.addEventListener('click', () => toggleAiMenu(btn));
      document.body.appendChild(btn);
    }

    if (bar !== trackedBar) {
      trackedBar = bar;
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(positionBtn);
      resizeObs.observe(bar);
      resizeObs.observe(document.body);
    }
    positionBtn();
  }

  const observer = new MutationObserver(() => ensureUI());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('DOMContentLoaded', ensureUI);
  window.addEventListener('resize', positionBtn);
})();
