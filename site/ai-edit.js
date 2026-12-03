(() => {
  const BTN_ID = 'sp-ai-edit-btn';
  const CAP_BTN_ID = 'sp-captions-btn';
  const CAP_MENU_ID = 'sp-captions-menu';
  const AI_MENU_ID = 'sp-ai-agent-menu';
  const DEBRIEF_BTN_ID = 'sp-debrief-btn';
  const DEBRIEF_PANEL_ID = 'sp-ai-debrief-panel';
  const LAYER_ID = 'sp-ai-cursors-layer';
  const JUDGE_GUI_ID = 'sp-judge-feedback-gui';
  const STYLE_ID = 'sp-ai-edit-style';
  const CAMERA_KINDS = new Set(['camTransform', 'camFocus', 'camNoise', 'camLens', 'motionBlur', 'camZoom', 'camMove']);

  const SPARKLE_SVG = '';
  const PLAY_TRI_SVG = '';
  const CAP_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 15h4"/><path d="M15 15h2"/><path d="M7 11h2"/><path d="M13 11h4"/></svg>`;
  const MD_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>`;

  const DEFAULT_AGENT_CONFIG = {
    viewing: true,
    viewingSpeed: 1,
    viewingThink: true,
    autocut: true,
    minSilence: 0.75,
    editing: true,
    autoconfig: true,
    editIntensity: 'balanced',
    redCircles: true,
    judging: true,
    judgeGui: true,
    useOpusApi: false,
    opusApiKey: '',
    opusOrgId: '',
    opusVideoUrl: '',
    opusBrandTemplate: 'preset-fancy-Karaoke',
  };
  let agentConfig = { ...DEFAULT_AGENT_CONFIG };
  try {
    const saved = JSON.parse(localStorage.getItem('sp_ai_config') || 'null');
    if (saved && typeof saved === 'object') {
      agentConfig = { ...DEFAULT_AGENT_CONFIG, ...saved };
      if (agentConfig.useOpusApi && !(agentConfig.opusApiKey || '').trim()) {
        agentConfig.useOpusApi = false;
      }
      if (agentConfig.viewingSpeed === 6) agentConfig.viewingSpeed = 1;
    }
  } catch {}
  const saveAgentConfig = () => {
    try { localStorage.setItem('sp_ai_config', JSON.stringify(agentConfig)); } catch {}
  };

  // Curated Editorial Knowledge Brain + On-Device Reinforcement Training (localStorage.sp_ai_brain)
  const DEFAULT_BRAIN = {
    runsTrained: 0,
    goodEdits: 0,
    targetCutsPerMin: 9.5,
    zoomDepthScale: 1.0,
    leadAnticipationSec: 0.09,
    minBeatSec: 4.8,
    maxCalmHoldSec: 12.0,
    effectWeights: {
      panShift: 1.18,
      reframe: 1.14,
      jumpCut: 0.92,
      escalate: 0.88,
      textHook: 1.15,
      dofFocus: 0.95,
      adjustPop: 0.85,
      microShake: 0.55,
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
        effectWeights: { ...DEFAULT_BRAIN.effectWeights, ...(sb.effectWeights || {}) },
      };
    }
  } catch {}
  const saveAiBrain = () => {
    try { localStorage.setItem('sp_ai_brain', JSON.stringify(aiBrain)); } catch {}
  };

  function trainAiBrain(signal, metrics = null) {
    aiBrain.runsTrained = (aiBrain.runsTrained || 0) + 1;
    if (metrics) aiBrain.lastEditMetrics = metrics;

    if (signal === 'good') {
      aiBrain.goodEdits = (aiBrain.goodEdits || 0) + 1;
      if (metrics?.cutsPerMin) {
        aiBrain.targetCutsPerMin = round2(clamp(aiBrain.targetCutsPerMin * 0.72 + metrics.cutsPerMin * 0.28, 5, 16));
      }
      if (metrics?.usedStyles) {
        for (const st of metrics.usedStyles) {
          if (aiBrain.effectWeights[st] != null) aiBrain.effectWeights[st] = round2(clamp(aiBrain.effectWeights[st] + 0.06, 0.35, 1.8));
        }
      }
    } else if (signal === 'too_spammy') {
      aiBrain.targetCutsPerMin = round2(clamp(aiBrain.targetCutsPerMin * 0.78, 4.5, 14));
      aiBrain.minBeatSec = round2(clamp(aiBrain.minBeatSec * 1.24, 3.2, 10.5));
      aiBrain.maxCalmHoldSec = round2(clamp(aiBrain.maxCalmHoldSec * 1.18, 8.0, 20.0));
      aiBrain.effectWeights.microShake = round2(clamp(aiBrain.effectWeights.microShake * 0.72, 0.2, 1.4));
      aiBrain.effectWeights.jumpCut = round2(clamp(aiBrain.effectWeights.jumpCut * 0.85, 0.35, 1.4));
    } else if (signal === 'too_boring') {
      aiBrain.targetCutsPerMin = round2(clamp(aiBrain.targetCutsPerMin * 1.22, 6, 18));
      aiBrain.minBeatSec = round2(clamp(aiBrain.minBeatSec * 0.84, 2.8, 8.0));
      aiBrain.maxCalmHoldSec = round2(clamp(aiBrain.maxCalmHoldSec * 0.85, 6.0, 14.0));
      aiBrain.zoomDepthScale = round2(clamp(aiBrain.zoomDepthScale + 0.08, 0.75, 1.35));
      aiBrain.effectWeights.panShift = round2(clamp(aiBrain.effectWeights.panShift + 0.12, 0.4, 1.8));
      aiBrain.effectWeights.textHook = round2(clamp(aiBrain.effectWeights.textHook + 0.10, 0.4, 1.8));
    } else if (signal === 'auto_judge' && metrics) {
      if (metrics.cutsPerMin > 16) {
        aiBrain.minBeatSec = round2(clamp(aiBrain.minBeatSec + 0.6, 3.2, 9.5));
      } else if (metrics.syncPct < 55) {
        aiBrain.leadAnticipationSec = round2(clamp(aiBrain.leadAnticipationSec + 0.02, 0.05, 0.15));
      }
      if (metrics.tailReachPct < 75) {
        aiBrain.maxCalmHoldSec = round2(clamp(aiBrain.maxCalmHoldSec - 0.8, 7.5, 15.0));
      }
    }
    saveAiBrain();
  }

  const CAPTION_PRESETS = {
    opus_bold: {
      id: 'opus_bold',
      label: 'Opus Bold Pop',
      desc: 'All-caps bold punchy text (Yellow pop)',
      place: 'bottom',
      look: 'text',
      textColor: '#fde047',
      bubbleColor: '#111113',
      uppercase: true,
      maxChars: 16,
      textLook: { font: 'Space Grotesk', size: 64, align: 'center' },
    },
    hormozi_green: {
      id: 'hormozi_green',
      label: 'Hormozi Neon',
      desc: 'High-contrast bold green retention captions',
      place: 'bottom',
      look: 'text',
      textColor: '#4ade80',
      bubbleColor: '#09090b',
      uppercase: true,
      maxChars: 14,
      textLook: { font: 'Space Grotesk', size: 66, align: 'center' },
    },
    clean_minimal: {
      id: 'clean_minimal',
      label: 'Clean Minimal',
      desc: 'Crisp white sans captions, lower third',
      place: 'bottom',
      look: 'text',
      textColor: '#ffffff',
      bubbleColor: '#18181b',
      uppercase: false,
      maxChars: 26,
      textLook: { font: 'Geist', size: 48, align: 'center' },
    },
    opus_box: {
      id: 'opus_box',
      label: 'Opus Dark Pill',
      desc: 'White bold words inside sleek dark box',
      place: 'bottom',
      look: 'bubble',
      textColor: '#ffffff',
      bubbleColor: '#111113',
      uppercase: true,
      maxChars: 18,
      textLook: { font: 'Space Grotesk', size: 52, align: 'center' },
    },
    none: {
      id: 'none',
      label: 'No Subtitles',
      desc: 'Skip auto captions',
    },
  };

  let selectedCaptionStyle = localStorage.getItem('sp_caption_preset') || 'opus_bold';
  if (!CAPTION_PRESETS[selectedCaptionStyle]) selectedCaptionStyle = 'opus_bold';
  let customCaptionOverride = '';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round2 = (v) => Math.round(v * 100) / 100;
  const round3 = (v) => Math.round(v * 1000) / 1000;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
      #${BTN_ID}, #${CAP_BTN_ID}, #${DEBRIEF_BTN_ID} {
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
      #${DEBRIEF_PANEL_ID} {
        position: fixed;
        right: 8px;
        top: 48px;
        bottom: 210px;
        width: 312px;
        z-index: 10040;
        display: flex;
        flex-direction: column;
        border-radius: 8px;
        background: var(--ui-card, #141416);
        border: 1px solid var(--ui-border, rgba(255,255,255,0.10));
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
        color: var(--ui-ink, #e4e4e7);
        font-family: var(--ui-font, Inter, system-ui, sans-serif);
        font-size: 11.5px;
        overflow: hidden;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 7px 10px;
        border-bottom: 1px solid rgba(255,255,255,0.07);
        background: rgba(255,255,255,0.02);
      }
      #${DEBRIEF_PANEL_ID} .sp-db-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 600;
        font-size: 11px;
        color: #f4f4f5;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-badge {
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 10px;
        font-weight: 500;
        background: rgba(255,255,255,0.08);
        color: #a1a1aa;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-acts {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-btn {
        background: transparent;
        border: 1px solid rgba(255,255,255,0.08);
        color: #a1a1aa;
        border-radius: 4px;
        padding: 2px 6px;
        font-size: 10px;
        cursor: pointer;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-btn:hover { background: rgba(255,255,255,0.08); color: #ffffff; }
      #${DEBRIEF_PANEL_ID} .sp-db-body {
        padding: 8px 10px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10.5px;
        color: #a1a1aa;
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(255,255,255,0.06);
      }
      #${DEBRIEF_PANEL_ID} .sp-db-sec-hdr {
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #71717a;
        margin-top: 2px;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-card {
        padding: 7px 8px;
        border-radius: 6px;
        background: var(--ui-field, rgba(255,255,255,0.035));
        border: 1px solid rgba(255,255,255,0.06);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-ts {
        background: rgba(255,255,255,0.07);
        border: none;
        color: #f4f4f5;
        font-size: 10.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        padding: 1px 6px;
        border-radius: 4px;
        cursor: pointer;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-ts:hover { background: rgba(255,255,255,0.16); }
      #${DEBRIEF_PANEL_ID} .sp-db-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        font-size: 10px;
        color: #a1a1aa;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-chip {
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(255,255,255,0.04);
      }
      #${DEBRIEF_PANEL_ID} .sp-db-quote {
        font-size: 10.5px;
        line-height: 1.38;
        color: #d4d4d8;
        padding-left: 6px;
        border-left: 2px solid rgba(255,255,255,0.18);
      }
      #${DEBRIEF_PANEL_ID} .sp-db-plan-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 6px;
        border-radius: 5px;
        background: rgba(255,255,255,0.025);
        border: 1px solid rgba(255,255,255,0.05);
        font-size: 10.5px;
        cursor: pointer;
      }
      #${DEBRIEF_PANEL_ID} .sp-db-plan-item:hover { background: rgba(255,255,255,0.06); }
      #${DEBRIEF_PANEL_ID} .sp-tag {
        margin-left: auto;
        padding: 0 5px;
        border-radius: 4px;
        font-size: 9.5px;
        font-weight: 600;
        flex-shrink: 0;
      }
      #${DEBRIEF_PANEL_ID} .sp-tag-plan { background: rgba(255,255,255,0.06); color: #71717a; }
      #${DEBRIEF_PANEL_ID} .sp-tag-done { background: rgba(255,255,255,0.14); color: #f4f4f5; }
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
    const autocut = makeCursor('Auto Cut', '#f59e0b', '#d97706');
    const autoconfig = makeCursor('Auto Config', '#06b6d4', '#0891b2');
    const editing = makeCursor('Editing', '#8b5cf6', '#7538e3');
    const judging = makeCursor('Judging', '#10b981', '#067d4c');

    document.body.appendChild(layer);

    let alive = true;
    let moveBoost = 0.28;
    const all = [viewing, autocut, autoconfig, editing, judging];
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
      setMoveSpeed(mult) {
        moveBoost = clamp(0.24 + (Math.max(1, mult) - 1) * 0.11, 0.24, 0.72);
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
    const stage = document.querySelector('[data-stage]') || document.querySelector('canvas');
    return stage ? stage.getBoundingClientRect() : new DOMRect(window.innerWidth * 0.25, 80, window.innerWidth * 0.5, window.innerHeight * 0.45);
  }

  function getInspectorPoint() {
    const insp = document.querySelector('.ins-root') || document.querySelector('.ins-scroll');
    if (insp) {
      const r = insp.getBoundingClientRect();
      return { x: r.left + r.width * 0.48, y: r.top + Math.min(220, r.height * 0.38) };
    }
    return { x: window.innerWidth - 180, y: 240 };
  }

  function getBlockElementCenter(blkId) {
    if (!blkId) return null;
    try {
      const el = document.querySelector(`[data-v2-item="${CSS.escape(blkId)}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return null;
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, rect: r };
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

  function normalizeVideoWorkspace(api) {
    const proj = api.project;
    if (!proj) return;

    if (api.state && api.state.previewRes !== 1 && typeof api.w$ === 'function') {
      api.w$(1);
    }

    if (proj.wallpaper && proj.wallpaper.kind === 'preset' && !proj.wallpaper.color) {
      proj.wallpaper = { ...proj.wallpaper, url: null, color: '#000000' };
    }

    const { videos } = findTimelineVideos(api);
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

  async function decodeAudioTrack(assetUrl, clipOffset, clipDur, minSilenceSec = 0.75) {
    if (!assetUrl) return null;
    let ctx;
    try {
      const resp = await fetch(assetUrl);
      const buf = await resp.arrayBuffer();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(buf);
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

      return { bins, fluxes, binSec, p20, median, p75, p90, maxRms, silentSpans };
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
      v.src = assetUrl;
      const done = (ok) => resolve(ok ? v : null);
      const timer = setTimeout(() => done(v.readyState >= 2), 2000);
      v.onloadeddata = () => { clearTimeout(timer); done(true); };
      v.onerror = () => { clearTimeout(timer); done(false); };
    });
  }

  // Spatial 8x6 grid with color-class & edge detection (reads live stageCanvas at <0.5ms with zero seek stutter!)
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
      if (stageCanvas && stageCanvas.width > 0 && stageCanvas.height > 0) {
        ctx.drawImage(stageCanvas, 0, 0, W, H);
      } else {
        videoEl.currentTime = clamp(seekT, 0, Math.max(0, (videoEl.duration || 10) - 0.04));
        await Promise.race([
          new Promise((res) => { videoEl.onseeked = res; }),
          sleep(65),
        ]);
        ctx.drawImage(videoEl, 0, 0, W, H);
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
        nx < 0.18 || nx > 0.82 || ny < 0.18 || ny > 0.82 ||
        ((nx < 0.26 || nx > 0.74) && (ny < 0.28 || ny > 0.72))
      );

      for (let cy = 0; cy < ROWS; cy++) {
        for (let cx = 0; cx < COLS; cx++) {
          const cIdx = cy * COLS + cx;
          const cnt = Math.max(1, cellCount[cIdx]);
          const eAvg = cellEdge[cIdx] / cnt;
          const cAvg = cellChroma[cIdx] / cnt;
          const nAvg = cellNovel[cIdx] / cnt;
          const sFrac = cellSkin[cIdx] / cnt;
          const gFrac = cellGreen[cIdx] / cnt;
          const bFrac = cellBright[cIdx] / cnt;

          const cellNx = (cx + 0.5) / COLS;
          const cellNy = (cy + 0.5) / ROWS;
          const distFromFace = Math.hypot(cellNx - subjX, cellNy - subjY);

          if (isCornerOrEdge(cellNx, cellNy)) continue;

          if (gFrac > 0.18 && eAvg > 0.04 && (nAvg > 0.02 || !prevPixels) && gFrac + eAvg + nAvg * 2 > bestGreen) {
            bestGreen = gFrac + eAvg + nAvg * 2;
            greenObj = { x: cellNx, y: cellNy, score: clamp(bestGreen, 0, 1) };
          }
          if (bFrac > 0.20 && (nAvg > 0.02 || !prevPixels) && bFrac + eAvg + nAvg * 2 > bestBright) {
            bestBright = bFrac + eAvg + nAvg * 2;
            brightObj = { x: cellNx, y: cellNy, score: clamp(bestBright, 0, 1) };
          }

          if (prevPixels && nAvg < 0.022) continue;
          const objScore = (nAvg * 5.2 + eAvg * 1.1 + cAvg * 0.7) * (sFrac < 0.25 && distFromFace > 0.18 ? 1.35 : 0.85);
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
      const objectWorth = clamp(bestObjScore * 1.4, 0, 1);
      const hasOffCenterObject = distObj > 0.20 && objectWorth > 0.58 && (!prevPixels || bestObjNovel > 0.025);

      // Active spatial saliency center driven by live inner-frame motion instead of static background corners
      let salSum = 0, salXSum = 0, salYSum = 0;
      for (let cy = 0; cy < ROWS; cy++) {
        for (let cx = 0; cx < COLS; cx++) {
          const cellNx = (cx + 0.5) / COLS;
          const cellNy = (cy + 0.5) / ROWS;
          if (isCornerOrEdge(cellNx, cellNy)) continue;
          const cIdx = cy * COLS + cx;
          const cnt = Math.max(1, cellCount[cIdx]);
          const nAvg = cellNovel[cIdx] / cnt;
          const eAvg = cellEdge[cIdx] / cnt;
          const w = Math.pow(nAvg, 1.35) * 6.0 + eAvg * 0.25;
          salSum += w;
          salXSum += cellNx * w;
          salYSum += cellNy * w;
        }
      }
      const salientX = salSum > 0.02 ? clamp(salXSum / salSum, 0.22, 0.78) : clamp(subjX, 0.25, 0.75);
      const salientY = salSum > 0.02 ? clamp(salYSum / salSum, 0.22, 0.76) : clamp(subjY, 0.25, 0.72);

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
    const prevSubIds = new Set((proj.subtitleTracks || []).filter((t) => t._aiEdit).map((t) => t.id));
    proj.actions = (proj.actions || []).filter((a) => !a._aiSub && !prevSubIds.has(a.trackId));
    proj.subtitleTracks = (proj.subtitleTracks || []).filter((t) => !t._aiEdit);

    const track = api.k$(preset.place || 'bottom');
    track._aiEdit = true;
    track.name = preset.label;
    track.place = preset.place || 'bottom';
    track.look = preset.look;
    track.textColor = preset.textColor;
    track.bubbleColor = preset.bubbleColor;
    track.textLook = { ...preset.textLook };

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

    const formattedWords = words.map((w) => ({
      ...w,
      text: preset.uppercase ? String(w.text).toUpperCase() : String(w.text),
    }));

    const clipProxy = {
      start: primaryVideo.start,
      offset: 0,
      duration: primaryVideo.duration,
      speed: 1,
    };

    const blocks = api.E8(clipProxy, formattedWords, preset.maxChars || 18);
    for (const b of blocks) {
      proj.actions.push({
        id: api.ht(),
        kind: 'subtitle',
        trackId: track.id,
        _aiEdit: true,
        _aiSub: true,
        ...b,
      });
    }
    return blocks.length;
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
      if (gap > 4.2 && nextT - primaryVideo.start < dur - 0.6) {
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

  let latestDebriefCtrl = null;

  function createDebriefPanel(meta = {}) {
    let panel = document.getElementById(DEBRIEF_PANEL_ID);
    if (!panel) {
      panel = document.createElement('div');
      panel.id = DEBRIEF_PANEL_ID;
      panel.innerHTML = `
        <div class="sp-db-head">
          <span class="sp-db-title">${MD_SVG}<span>Debrief</span><span class="sp-db-badge" data-db-badge>Live</span></span>
          <div class="sp-db-acts">
            <button type="button" class="sp-db-btn" data-db-copy title="Copy Markdown">Copy</button>
            <button type="button" class="sp-db-btn" data-db-close title="Hide Panel">✕</button>
          </div>
        </div>
        <div class="sp-db-body" data-db-body></div>
      `;
      document.body.appendChild(panel);
      panel.querySelector('[data-db-close]')?.addEventListener('click', () => {
        panel.style.display = 'none';
      });
      panel.querySelector('[data-db-copy]')?.addEventListener('click', () => {
        if (!latestDebriefCtrl) return;
        navigator.clipboard?.writeText(latestDebriefCtrl.toMarkdown()).catch(() => {});
        const b = panel.querySelector('[data-db-copy]');
        if (b) { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1200); }
      });
    }
    panel.style.display = 'flex';

    const durTotal = Math.max(1, meta.duration || 10);
    const numBuckets = Math.max(1, Math.ceil(durTotal / 30));
    const buckets = Array.from({ length: numBuckets }, (_, i) => ({
      start: i * 30,
      end: Math.min(durTotal, (i + 1) * 30),
      samples: 0,
      talkSamples: 0,
      peaks: [],
      silences: [],
      motionSum: 0,
      cuts: 0,
      objects: new Set(),
      focusPoints: [],
      words: [],
    }));
    const editPlanItems = [];
    let statusText = 'Watching';
    let finalSummary = '';

    const fmtMinSec = (sec) => {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    };

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const render = () => {
      const badge = panel.querySelector('[data-db-badge]');
      if (badge) badge.textContent = statusText;
      const body = panel.querySelector('[data-db-body]');
      if (!body) return;

      const wasAtBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 40;
      const agentList = [
        agentConfig.viewing && `${agentConfig.viewingSpeed}×`,
        agentConfig.autocut && 'Cut',
        agentConfig.editing && 'Edit',
        agentConfig.autoconfig && 'Config',
        agentConfig.judging && 'Judge',
      ].filter(Boolean).join(' · ');

      let html = `
        <div class="sp-db-meta">
          <span style="color:#f4f4f5;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px">${esc(meta.title || 'Clip')}</span>
          <span>${fmtTime(durTotal)} · ${esc(agentList || 'Custom')}</span>
        </div>
        <div class="sp-db-sec-hdr">Timeline Breakdown (30s)</div>
      `;

      for (const b of buckets) {
        const range = `${fmtMinSec(b.start)} – ${fmtMinSec(Math.ceil(b.end))}`;
        if (!b.samples && !b.words.length && !b.silences.length) {
          html += `<div class="sp-db-card" style="opacity:0.45"><div class="sp-db-row"><button type="button" class="sp-db-ts" data-seek="${b.start}">${range}</button><span style="font-size:10px;color:#71717a">Queued</span></div></div>`;
          continue;
        }
        const talkPct = b.samples ? Math.round((b.talkSamples / b.samples) * 100) : 0;
        const avgMotion = b.samples ? Math.round((b.motionSum / b.samples) * 100) : 0;
        const transcript = b.words.map((w) => w.text).join(' ').trim();
        const objStr = b.objects.size ? Array.from(b.objects).slice(0, 2).join(', ') : 'Speaker frame';
        const silChips = b.silences.length ? `<span class="sp-db-chip">${b.silences.length} silent</span>` : '';

        html += `
          <div class="sp-db-card">
            <div class="sp-db-row">
              <button type="button" class="sp-db-ts" data-seek="${b.start}" title="Jump to ${range}">${range}</button>
              <div class="sp-db-chips">
                <span class="sp-db-chip">${talkPct}% talk</span>
                <span class="sp-db-chip">${b.peaks.length} peaks</span>
                <span class="sp-db-chip">${avgMotion}% move</span>
                ${silChips}
              </div>
            </div>
            ${transcript ? `<div class="sp-db-quote">"${esc(transcript.slice(0, 140))}${transcript.length > 140 ? '…' : ''}"</div>` : ''}
            <div style="font-size:10px;color:#71717a">${esc(objStr)}${b.cuts ? ` · ${b.cuts} visual cuts` : ''}</div>
          </div>
        `;
      }

      html += `<div class="sp-db-sec-hdr" style="margin-top:4px">Edit Plan (${editPlanItems.length})</div>`;
      if (!editPlanItems.length) {
        html += `<div class="sp-db-card" style="opacity:0.55;font-size:10.5px">Waiting for segment scan…</div>`;
      } else {
        for (const it of editPlanItems) {
          html += `
            <div class="sp-db-plan-item" data-seek="${it.time}">
              <button type="button" class="sp-db-ts">${fmtTime(it.time)}</button>
              <div style="min-width:0;flex:1">
                <div style="color:#f4f4f5;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.label)}</div>
                <div style="color:#71717a;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.reason)}</div>
              </div>
              <span class="sp-tag ${it.done ? 'sp-tag-done' : 'sp-tag-plan'}">${it.done ? 'Done' : 'Plan'}</span>
            </div>
          `;
        }
      }

      if (finalSummary) {
        html += `<div class="sp-db-sec-hdr" style="margin-top:4px">Summary</div><div class="sp-db-card" style="font-size:10.5px;color:#d4d4d8">${esc(finalSummary)}</div>`;
      }

      body.innerHTML = html;
      body.querySelectorAll('[data-seek]').forEach((el) => {
        el.addEventListener('click', () => {
          const t = Number(el.dataset.seek);
          if (Number.isFinite(t) && window.__spAi?.jr) window.__spAi.jr(t);
        });
      });
      if (wasAtBottom) body.scrollTop = body.scrollHeight;
    };

    const ctrl = {
      setStatus(txt) {
        statusText = txt;
        render();
      },
      pushObservation(obs) {
        const idx = Math.min(buckets.length - 1, Math.max(0, Math.floor(obs.relT / 30)));
        const b = buckets[idx];
        b.samples++;
        if (!obs.aWin.isPause && (obs.aWin.speechBurst || obs.aWin.energy > 0.22)) b.talkSamples++;
        if (obs.aWin.isPeak && (!b.peaks.length || obs.relT - b.peaks[b.peaks.length - 1] > 0.6)) b.peaks.push(obs.relT);
        b.motionSum += obs.motion || 0;
        if (obs.isCut) b.cuts++;
        if (obs.greenObj) b.objects.add(`Green Object (${Math.round(obs.objX * 100)}%,${Math.round(obs.objY * 100)}%)`);
        else if (obs.brightObj) b.objects.add(`Screen/Prop (${Math.round(obs.objX * 100)}%,${Math.round(obs.objY * 100)}%)`);
        else if (obs.hasOffCenterObject && obs.objectWorth > 0.55) b.objects.add(`Detail (${Math.round(obs.objX * 100)}%,${Math.round(obs.objY * 100)}%)`);
        if (b.focusPoints.length < 40) b.focusPoints.push({ x: obs.subjX, y: obs.subjY });
      },
      attachSilences(silences) {
        for (const b of buckets) b.silences = [];
        for (const s of silences || []) {
          const idx = Math.min(buckets.length - 1, Math.max(0, Math.floor(s.start / 30)));
          buckets[idx].silences.push(s);
        }
        render();
      },
      attachTranscript(words) {
        for (const b of buckets) b.words = [];
        for (const w of words || []) {
          const idx = Math.min(buckets.length - 1, Math.max(0, Math.floor((w.start || 0) / 30)));
          buckets[idx].words.push(w);
        }
        render();
      },
      setPlan(items) {
        editPlanItems.length = 0;
        for (const it of items) editPlanItems.push({ ...it, done: false });
        render();
      },
      markApplied(id) {
        const found = editPlanItems.find((x) => x.id === id);
        if (found) found.done = true;
        render();
      },
      setSummary(txt) {
        finalSummary = txt;
        render();
      },
      refresh: render,
      toMarkdown() {
        const lines = [`# ${meta.title || 'Timeline Video'} (${fmtTime(durTotal)})`, '', '## 30s Video Debrief'];
        for (const b of buckets) {
          lines.push('', `### ${fmtMinSec(b.start)} - ${fmtMinSec(Math.ceil(b.end))}`);
          const transcript = b.words.map((w) => w.text).join(' ').trim();
          if (transcript) lines.push(`> "${transcript}"`);
          const talkPct = b.samples ? Math.round((b.talkSamples / b.samples) * 100) : 0;
          lines.push(`- **Audio:** Talking ${talkPct}%, ${b.peaks.length} peaks, ${b.silences.length} silent cuts`);
          lines.push(`- **Objects:** ${b.objects.size ? Array.from(b.objects).join(', ') : 'Primary subject'}`);
        }
        lines.push('', '## Edit Plan');
        for (const it of editPlanItems) {
          lines.push(`- [${it.done ? 'x' : ' '}] **${fmtTime(it.time)}** · ${it.label} — ${it.reason}`);
        }
        if (finalSummary) lines.push('', '## Judge Summary', finalSummary);
        return lines.join('\n');
      },
    };
    latestDebriefCtrl = ctrl;
    render();
    return ctrl;
  }

  let activeRunRunning = false;
  let activeRunCancelled = false;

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
      cursors.editing.setLabel('Editing · Uploading to Opus');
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
    cursors.autoconfig.setLabel('Auto Config · Opus Template');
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
      cursors.editing.setLabel(`OpusClip · ${stage}`);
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
      cursors.editing.setLabel('Editing · Importing Opus Clip');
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
    const origHtml = btn.innerHTML;
    btn.innerHTML = `<span class="press-body">${SPARKLE_SVG}<span>Stop AI</span></span>`;

    const primaryVideo = videos.slice().sort((a, b) => a.start - b.start)[0];
    const winId = primaryVideo.win?.id || null;
    const proj = api.project;
    const fps = Math.max(1, proj.fps || 30);
    const snap = (t) => api.Wt(t, fps);
    const origDur = Math.max(1.2, primaryVideo.duration);
    const vStart = primaryVideo.start;
    const assetUrl = primaryVideo.asset?.url;

    const cursors = createAgentCursors();
    let analyzerVideo = null;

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

        const viewSpeed = clamp(Number(agentConfig.viewingSpeed) || 1, 1, 8);
        cursors.setMoveSpeed(viewSpeed);
        const debrief = createDebriefPanel({
          title: primaryVideo.asset?.name || primaryVideo.win?.title || 'Clip',
          width: proj.width,
          height: proj.height,
          duration: origDur,
        });

        // Start local audio decode + video loader + real Whisper STT with progress callback!
        const audioPromise = decodeAudioTrack(assetUrl, primaryVideo.clipOffset, origDur, agentConfig.minSilence || 0.75);
        const vidPromise = createAnalyzerVideo(assetUrl);
        let sttPromise = Promise.resolve(null);
        if (assetUrl && typeof api.ZOe === 'function') {
          sttPromise = api.ZOe(assetUrl, (ev) => {
            if (activeRunCancelled || !ev) return;
            if (ev.stage === 'loading' && typeof ev.ratio === 'number') {
              debrief.setStatus(`STT Load ${Math.round(ev.ratio * 100)}%`);
            } else if (ev.stage === 'transcribing') {
              debrief.setStatus('Transcribing Speech…');
            }
          }).catch(() => null);
        }

        const [audioInfo, vidEl] = await Promise.all([audioPromise, vidPromise]);
        analyzerVideo = vidEl;
        if (audioInfo?.silentSpans?.length) debrief.attachSilences(audioInfo.silentSpans);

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
        let lastThinkT = -2;
        const recentSpots = [];
        const focalZones = (fx, fy) => [
          { x: clamp(fx, 0.28, 0.72), y: clamp(fy, 0.24, 0.46) },
          { x: 0.50, y: 0.58 },
          { x: 0.34, y: 0.42 },
          { x: 0.66, y: 0.42 },
          { x: 0.44, y: 0.36 },
          { x: 0.56, y: 0.52 },
        ];
        const pruneSpots = (t) => {
          while (recentSpots.length && t - recentSpots[0].t > 4.0) recentSpots.shift();
        };
        const minSpotDist = (nx, ny) => {
          let best = 999;
          for (const s of recentSpots) {
            const d = Math.hypot(nx - s.x, ny - s.y);
            if (d < best) best = d;
          }
          return best;
        };

        if (agentConfig.viewing && typeof api.vS === 'function' && api.state) {
          // Stay at crisp 1x (or chosen speed), muting only when playback exceeds 1x!
          if (viewSpeed > 1.1) {
            api.state._aiMute = true;
            api.state.audio = false;
          }
          api.jr(vStart);
          scrollTimelineToTime(vStart);
          api.vS(viewSpeed);

          let prevRelT = -1;
          let lastSampleRelT = -1;
          const minSampleStep = clamp(0.22 * Math.max(1, viewSpeed * 0.35), 0.22, 0.45);
          const safetyDeadline = performance.now() + ((origDur / viewSpeed) * 1000) + 4500;

          while (!activeRunCancelled && performance.now() < safetyDeadline) {
            const curAbsT = api.state.currentTime ?? vStart;
            const curRelT = Math.max(0, curAbsT - vStart);
            scrollTimelineToTime(curAbsT);

            // Stop cleanly on loop wrap-around or reaching video end
            if ((prevRelT > 0.6 && curRelT < prevRelT - 0.5) || curRelT >= origDur - 0.08 || !api.state.playing) {
              if (curRelT >= origDur - 0.35 || prevRelT >= origDur * 0.75) break;
            }
            prevRelT = Math.max(prevRelT, curRelT);

            if (curRelT - lastSampleRelT >= minSampleStep || lastSampleRelT < 0) {
              lastSampleRelT = curRelT;
              const frame = await sampleSpatialFrame(analyzerVideo, primaryVideo.clipOffset + curRelT, canvas, ctx, prevPixels, stageCanvas);
              prevPixels = frame.pixels;

              smoothX = smoothX * 0.45 + frame.subjX * 0.55;
              smoothY = smoothY * 0.45 + frame.subjY * 0.55;

              const aWin = inspectAudioWindow(audioInfo, curRelT);
              const stRect = getStageRect();

              // Follow inner active motion & steer away from recently clicked spots/corners
              pruneSpots(curRelT);
              const useSalient = frame.motion > 0.018 || !prevPixels;
              let gazeX = frame.hasOffCenterObject ? frame.objX : useSalient ? (frame.salientX * 0.65 + smoothX * 0.35) : smoothX;
              let gazeY = frame.hasOffCenterObject ? frame.objY : useSalient ? (frame.salientY * 0.65 + smoothY * 0.35) : smoothY;
              gazeX = clamp(gazeX, 0.22, 0.78);
              gazeY = clamp(gazeY, 0.22, 0.76);
              if (minSpotDist(gazeX, gazeY) < 0.14) {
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
                  gazeX = clamp(bestZone.x * 0.75 + gazeX * 0.25, 0.22, 0.78);
                  gazeY = clamp(bestZone.y * 0.75 + gazeY * 0.25, 0.22, 0.76);
                }
              }
              const vx = stRect.left + gazeX * stRect.width;
              const vy = stRect.top + gazeY * stRect.height;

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

              cursors.viewing.setTarget(vx, vy);
              const isEvent = frame.greenObj || frame.hasOffCenterObject || frame.isCut || aWin.isStrongPeak || frame.motion > 0.045;
              const isNewSpot = minSpotDist(gazeX, gazeY) >= 0.14;
              const shouldThink = agentConfig.viewingThink && isEvent && isNewSpot && (curRelT - lastThinkT >= 1.8);
              if (shouldThink) {
                lastThinkT = curRelT;
                recentSpots.push({ x: gazeX, y: gazeY, t: curRelT });
                cursors.rippleClick(vx, vy, '#e85336');
                cursors.viewing.setLabel('Viewing · Thinking…');
              } else {
                cursors.viewing.setLabel(frame.greenObj ? 'Viewing · Object' : frame.hasOffCenterObject ? 'Viewing · Detail' : `Viewing · ${viewSpeed}× (${fmtTime(curRelT)})`);
              }

              const nowMs = performance.now();
              if (nowMs - lastRenderMs > 380) {
                debrief.setStatus(`Viewing ${viewSpeed}× (${fmtTime(curRelT)})`);
                lastRenderMs = nowMs;
              }
              stepIdx++;
            }
            await sleep(45);
          }
          restoreUserPlayback();
        } else {
          // Fast silent background scan across entire video duration when Viewing animation is off
          const scanStep = clamp(origDur / 80, 0.25, 1.5);
          for (let relT = 0; relT < origDur; relT += scanStep) {
            if (activeRunCancelled) break;
            const frame = await sampleSpatialFrame(analyzerVideo, primaryVideo.clipOffset + relT, canvas, ctx, prevPixels, null);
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
        if (activeRunCancelled) {
          restoreUserPlayback();
          api.jr(vStart);
          api.Et('AI Edit stopped', 'circle-alert');
          return;
        }

        // Wait cleanly for Whisper STT words so all phrases, Opus captions & contextual edits use REAL speech!
        debrief.setStatus('Transcribing Speech…');
        const sttResult = await Promise.race([sttPromise, sleep(45000).then(() => null)]);
        let wordChunks = [];
        const rawWords = Array.isArray(sttResult) ? sttResult : (sttResult && Array.isArray(sttResult.chunks) ? sttResult.chunks : []);
        if (rawWords.length) {
          wordChunks = rawWords
            .map((ch) => {
              const txt = (ch.text || '').trim();
              const s = typeof ch.start === 'number' ? ch.start : (Array.isArray(ch.timestamp) ? Number(ch.timestamp[0]) || 0 : 0);
              const e = typeof ch.end === 'number' ? ch.end : (Array.isArray(ch.timestamp) ? Number(ch.timestamp[1]) || s + 0.35 : s + 0.35);
              return { text: txt, start: s, end: Math.max(s + 0.08, e) };
            })
            .filter((w) => w.text.length > 0);
        }
        if (wordChunks.length) debrief.attachTranscript(wordChunks);
        debrief.refresh();

        // =========================================================================
        // 2. AUTO CUT AGENT — cuts 0-talking silent moments on the video track
        // =========================================================================
        const silentSpans = agentConfig.autocut ? (audioInfo?.silentSpans || []) : [];
        let timeMap = (t) => t;
        if (silentSpans.length > 0) {
          const ac0 = getTimelinePoint(winId, vStart, origDur, vStart + silentSpans[0].start, 'video');
          cursors.autocut.snapTo(ac0.x, ac0.y);
          cursors.autocut.show();
          const cutWait = Math.max(70, Math.round(145 / Math.sqrt(viewSpeed)));

          for (let i = 0; i < silentSpans.length; i++) {
            if (activeRunCancelled) break;
            const s = silentSpans[i];
            const pt = getTimelinePoint(winId, vStart, origDur, vStart + s.start, 'video');
            cursors.autocut.setTarget(pt.x, pt.y);
            cursors.autocut.setLabel('Auto Cut · Thinking…');
            await sleep(cutWait);
            cursors.autocut.setLabel(`Auto Cut · 0 talking (${(s.end - s.start).toFixed(1)}s)`);
            cursors.rippleClick(pt.x, pt.y, '#f59e0b');
            await sleep(cutWait);
          }

          const cutRes = applyAutoCutSilence(api, primaryVideo, silentSpans);
          timeMap = cutRes.mapTime;
          cursors.autocut.hide();
        }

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

        // Select ONLY authentic editorial transition beats steered by learned aiBrain grammar (~5-12 moves/min)
        const brainCadence = clamp(aiBrain.minBeatSec || 4.8, 2.8, 10.5);
        const minCadence = agentConfig.editIntensity === 'hyper' ? Math.max(2.6, brainCadence * 0.68) : agentConfig.editIntensity === 'clean' ? brainCadence * 1.55 : brainCadence;
        const maxHold = agentConfig.editIntensity === 'hyper' ? Math.max(6.2, aiBrain.maxCalmHoldSec * 0.65) : agentConfig.editIntensity === 'clean' ? aiBrain.maxCalmHoldSec * 1.4 : (aiBrain.maxCalmHoldSec || 12.0);
        const zScale = aiBrain.zoomDepthScale || 1.0;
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
            return s.obs.aWin.isStrongPeak && s.score >= 0.84;
          })
          .sort((a, b) => a.obs.relT - b.obs.relT);

        const picked = [];
        for (const item of candidates) {
          const t = item.obs.relT;
          const strongerNear = candidates.some((o) => o.obs.relT > t && o.obs.relT - t <= 2.0 && o.score > item.score + 0.08 && !item.obs.matchedObj);
          if (strongerNear) continue;
          const prevT = picked.length ? picked[picked.length - 1].obs.relT : 0;
          const reqGap = item.obs.matchedObj ? 2.4 : item.obs.isCut ? 2.2 : item.score >= 1.15 ? minCadence * 0.72 : minCadence;
          if (t - prevT >= reqGap) picked.push(item);
        }

        // Only fill genuinely long calm stretches (> maxHold) with slow organic movement (zero metronome zoom spam!)
        const fillCalmSpan = (lo, hi) => {
          if (hi - lo <= maxHold) return;
          const mid = scoredObs
            .filter((s) => s.obs.relT >= lo + minCadence * 0.8 && s.obs.relT <= hi - minCadence * 0.6)
            .sort((a, b) => b.score - a.score)[0];
          if (mid) {
            mid.isCalmReframe = true;
            picked.push(mid);
            fillCalmSpan(lo, mid.obs.relT);
            fillCalmSpan(mid.obs.relT, hi);
          }
        };
        const anchorPts = [0, ...picked.map((p) => p.obs.relT), dur];
        for (let g = 0; g < anchorPts.length - 1; g++) {
          fillCalmSpan(anchorPts[g], anchorPts[g + 1]);
        }
        picked.sort((a, b) => a.obs.relT - b.obs.relT);

        // Plan MULTI-TOOL Editorial Operations (Zooms, Text Callouts, DOF Focus, Color Pop, Arrows/Circles)
        const ops = [];
        const camPlan = [];
        const hookZoom = round2(clamp(wideZoom + 0.12, 1.06, 1.20));
        camPlan.push({
          relT: 0,
          transDur: snap(Math.min(0.85, dur * 0.15)),
          zoom: hookZoom,
          aimX: primaryVideo.x,
          aimY: primaryVideo.y,
          style: 'hook',
          isSnap: false,
          deltaZoom: hookZoom - wideZoom,
          energy: 0.4,
        });

        let curZoom = hookZoom;
        let lastCamT = 0;
        let lastStyle = 'hook';
        let snapCount = 0;
        let sideSign = 1;

        for (const item of picked) {
          const obs = item.obs;
          if (obs.relT - lastCamT < Math.max(2.0, minCadence * 0.55)) continue;

          let nextZoom = curZoom;
          let transDur = 0.24;
          let isSnap = false;
          let style = 'reframe';
          let aimX = obs.subjX;
          let aimY = obs.subjY;
          let reasonTag = 'Emphasis accent';

          if (obs.matchedObj) {
            nextZoom = round2(clamp(wideZoom + (0.48 + obs.matchedObj.worth * 0.22) * zScale, 1.46, 1.84));
            aimX = obs.matchedObj.x;
            aimY = obs.matchedObj.y;
            style = 'objectZoom';
            transDur = snap(0.24);
            reasonTag = `PROOF_OBJECT · Spotlight "${obs.matchedObj.label}"`;
          } else if (item.isCalmReframe) {
            // Smooth slow cinematic drift instead of jerky jump!
            nextZoom = curZoom > wideZoom + 0.20 ? wideZoom : round2(clamp(wideZoom + 0.14 * zScale, 1.10, 1.26));
            style = 'reframe';
            transDur = snap(2.8);
            reasonTag = 'EXPOSITION_HOLD · Smooth breathing push';
          } else if (obs.isCut) {
            nextZoom = curZoom > wideZoom + 0.15 ? wideZoom : round2(clamp(wideZoom + 0.26 * zScale, 1.24, 1.40));
            isSnap = true;
            transDur = snap(0.08);
            style = 'cut';
            reasonTag = 'VISUAL_CUT · Snap framing sync';
          } else if ((obs.aWin.isPause || lastStyle === 'escalate') && curZoom > wideZoom + 0.18) {
            nextZoom = wideZoom;
            style = 'pullback';
            transDur = snap(0.32);
            reasonTag = 'BREATH_RESET · Wide relief on sentence pause';
          } else if (curZoom <= wideZoom + 0.22) {
            // Alternate between side-third balance panShift and center punch (NEVER repeat exact same style twice!)
            nextZoom = round2(clamp(wideZoom + (0.26 + obs.aWin.energy * 0.18) * zScale, 1.24, 1.50));
            const preferPan = (item.isEmpWord || aiBrain.effectWeights.panShift > aiBrain.effectWeights.jumpCut) && lastStyle !== 'panShift';
            if (preferPan) {
              aimX = clamp(obs.subjX + sideSign * 0.06, 0.28, 0.72);
              sideSign *= -1;
              style = 'panShift';
              reasonTag = `KEY_REVEAL · Rule-of-thirds pan (lead -${Math.round(leadAnticipate * 1000)}ms)`;
            } else {
              style = 'punch';
              reasonTag = `KEY_REVEAL · Vocal onset punch (lead -${Math.round(leadAnticipate * 1000)}ms)`;
            }
            if (obs.aWin.isStrongPeak && lastStyle !== 'cut' && snapCount < Math.max(2, Math.floor(dur / 18))) {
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
          if (ed.deltaZoom >= 0.36 && !ed.isSnap && ed.transDur <= 0.32 && ed.style !== 'hook') {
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

        // Pro Tool B: Animated On-Screen Hook & Key Callout Titles (text clip on comp!)
        if (typeof api.Hj === 'function' && primaryVideo.comp) {
          const hookPh = phrases.find((p) => p.start < 2.2);
          const hookText = hookPh
            ? hookPh.text.split(/\s+/).slice(0, 5).join(' ').replace(/[.?!,]+$/g, '').toUpperCase()
            : (primaryVideo.win?.title || '').replace(/\.[^.]+$/, '').toUpperCase().slice(0, 26);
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
            });
          }

          // Pick standout key phrase / stat callouts spaced well apart (>= 12s)
          let lastTextT = 3.0;
          for (const ph of phrases) {
            if (ph.start < 4.0 || ph.start > dur - 1.8) continue;
            if (!ph.hasEmp || ph.start - lastTextT < 12.0) continue;
            const snippet = ph.text.split(/\s+/).filter((w) => emphasisRe.test(w) || /\d/.test(w)).slice(0, 3).join(' ').toUpperCase();
            if (snippet.length >= 3) {
              lastTextT = ph.start;
              ops.push({
                kind: 'textClip',
                t: snap(vStart + ph.start),
                focusT: snap(vStart + ph.start),
                dur: clamp(ph.end - ph.start + 0.55, 1.4, 2.5),
                text: snippet,
                color: '#ffffff',
                placeY: 0.16,
                label: `Callout "${snippet}"`,
              });
            }
          }
        }

        // Pro Tool C: Depth-of-Field Subject Focus (camFocus) on calm storytelling segments (>= 18s apart)
        const focusSpans = [];
        for (const s of scoredObs) {
          if (s.obs.relT < 3.0 || s.obs.relT > dur - 2.8) continue;
          if (!s.obs.aWin.isPause && s.obs.motion < 0.07 && !s.obs.matchedObj && focusSpans.every((t) => Math.abs(t - s.obs.relT) >= 18.0)) {
            const absT = snap(vStart + s.obs.relT);
            focusSpans.push(s.obs.relT);
            ops.push({ kind: 'focus', t: absT, focusT: absT, dur: snap(Math.min(2.4, Math.max(1.4, vEnd - absT))) });
          }
        }

        // Pro Tool D: Exposure / Contrast Pop Accent (adjust clip) on climax impact peaks (>= 18s apart)
        if (typeof api.Hj === 'function' && primaryVideo.comp && agentConfig.editIntensity !== 'clean') {
          const climaxObs = scoredObs
            .filter((s) => s.obs.relT >= 2.0 && s.obs.relT <= dur - 0.8 && s.obs.aWin.isStrongPeak)
            .sort((a, b) => b.score - a.score);
          const pickedFlash = [];
          for (const co of climaxObs) {
            if (pickedFlash.length >= Math.max(1, Math.floor(dur / 22))) break;
            if (pickedFlash.every((t) => Math.abs(t - co.obs.relT) >= 18.0)) {
              pickedFlash.push(co.obs.relT);
              const ft = snap(vStart + co.obs.relT);
              ops.push({ kind: 'adjustPop', t: ft, focusT: ft, dur: 0.26, label: 'Exposure Climax Pop' });
            }
          }
        }

        // Pro Tool E: Micro Impact Shake ONLY on rare climax peak impacts (>= 20s apart, max 4)
        const maxShakes = Math.min(4, Math.max(1, Math.floor(dur / 24)));
        const impactSpikes = scoredObs
          .filter((s) => s.obs.relT >= 2.0 && s.obs.relT <= dur - 0.8 && s.obs.aWin.isStrongPeak && s.obs.motion >= 0.05)
          .sort((a, b) => b.score - a.score);
        const pickedShakes = [];
        for (const sp of impactSpikes) {
          if (pickedShakes.length >= maxShakes) break;
          if (pickedShakes.every((t) => Math.abs(t - sp.obs.relT) >= 20.0)) {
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

        ops.sort((a, b) => a.t - b.t);

        const filteredOps = ops.filter((op) => {
          if ((op.kind === 'circle' || op.kind === 'arrowPtr') && !agentConfig.redCircles) return false;
          if (agentConfig.editIntensity === 'clean' && (op.kind === 'shake' || op.kind === 'adjustPop')) return false;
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
          return { label: op.kind, reason: 'Timeline effect' };
        };

        const planEntries = [
          ...silentSpans.map((s, idx) => ({ id: `cut_${idx}`, time: s.start, label: 'Auto Cut Silence', reason: `${(s.end - s.start).toFixed(1)}s zero-talking gap removed`, preDone: true })),
          ...filteredOps.map((op, idx) => ({ id: `op_${idx}`, time: op.t, ...describeOp(op) })),
        ];
        if (selectedCaptionStyle !== 'none' && (mappedWords.length > 0 || customCaptionOverride.trim())) {
          planEntries.push({ id: 'subtitles', time: vStart, label: `Captions (${CAPTION_PRESETS[selectedCaptionStyle].label})`, reason: 'Opus Clip synced dynamic captions' });
        }
        planEntries.sort((a, b) => a.time - b.time);
        debrief.setPlan(planEntries);
        for (const pe of planEntries) {
          if (pe.preDone) debrief.markApplied(pe.id);
        }
        debrief.setStatus(agentConfig.editing ? 'Edit Plan Ready · Editing…' : 'Edit Plan Ready');

        const inspPt = getInspectorPoint();
        const opWait = Math.max(50, Math.round(105 / Math.sqrt(viewSpeed)));
        const runConfigHandoff = async (label) => {
          if (!agentConfig.autoconfig) return;
          cursors.editing.setLabel('Editing · Wait');
          cursors.autoconfig.setTarget(inspPt.x, inspPt.y);
          cursors.autoconfig.setLabel('Auto Config · Thinking…');
          cursors.autoconfig.show();
          await sleep(opWait);
          cursors.autoconfig.setLabel(`Auto Config · ${label}`);
          cursors.rippleClick(inspPt.x, inspPt.y, '#06b6d4');
          await sleep(Math.max(40, Math.round(opWait * 0.85)));
          cursors.autoconfig.hide();
        };

        if (agentConfig.editing) {
          const edStartPt = getTimelinePoint(winId, vStart, dur, vStart, 'camera');
          cursors.editing.snapTo(edStartPt.x, edStartPt.y);
          cursors.editing.show();
          cursors.autoconfig.snapTo(inspPt.x, inspPt.y);

          for (let idx = 0; idx < filteredOps.length; idx++) {
            if (activeRunCancelled) break;
            const op = filteredOps[idx];
            const rowHint = (op.kind === 'circle' || op.kind === 'arrowPtr') ? 'actions' : op.kind === 'textClip' || op.kind === 'adjustPop' ? 'video' : 'camera';
            const tlPt = getTimelinePoint(winId, vStart, dur, op.t, rowHint);
            cursors.editing.setTarget(tlPt.x, tlPt.y);
            cursors.editing.setLabel('Editing · Thinking…');
            await sleep(opWait);
            api.jr(op.focusT);

            if (op.kind === 'cam') {
              const ed = op.ed;
              cursors.editing.setLabel(`Editing · +Zoom ${ed.zoom}×`);
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const target = ed.style === 'hook'
                ? { x: primaryVideo.x, y: primaryVideo.y }
                : mapSubjectToCamera(primaryVideo, ed.aimX, ed.aimY, ed.zoom);
              const camBlk = api.ds('camTransform', op.t);
              if (camBlk) {
                registerBlk(camBlk);
                camBlk.duration = ed.transDur;
                await runConfigHandoff(`Zoom ${ed.zoom}×`);
                if (api.Kt(camBlk)) api.rG(camBlk, { zoom: ed.zoom, x: target.x, y: target.y });
                if (ed.isSnap && typeof api.IV === 'function') api.IV(camBlk, true);
                api.EV(proj, camBlk.id);
              }
            } else if (op.kind === 'motionBlur') {
              cursors.editing.setLabel('Editing · +Blur');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const mbBlk = api.ds('motionBlur', op.t);
              if (mbBlk) {
                registerBlk(mbBlk);
                mbBlk.duration = op.dur;
                await runConfigHandoff(`Motion Blur ${Math.round(op.shutter * 1000)}ms`);
                mbBlk.shutter = op.shutter;
                mbBlk.maxPx = op.maxPx;
                if (api.Kt(mbBlk)) api.rG(mbBlk, { shutter: op.shutter, maxPx: op.maxPx });
                api.EV(proj, mbBlk.id);
              }
            } else if (op.kind === 'textClip' && primaryVideo.comp && typeof api.Hj === 'function') {
              cursors.editing.setLabel('Editing · +Hook Text');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const tClip = api.Hj(primaryVideo.comp, 'text', Math.max(0, op.t - vStart));
              if (tClip) {
                tClip._aiEdit = true;
                tClip.duration = op.dur;
                tClip.y = op.placeY;
                tClip.entrance = { kind: 'fade', dir: 'up', duration: 0.25 };
                tClip.exit = { kind: 'fade', dir: 'down', duration: 0.22 };
                tClip.textLayer = {
                  text: op.text,
                  size: Math.round((proj.height || 1080) * 0.056),
                  color: op.color || '#fde047',
                  weight: 800,
                  align: 'center',
                  shadow: true,
                };
                if (typeof api.Ds === 'function') api.Ds(primaryVideo.comp);
                await runConfigHandoff('Title Callout');
              }
            } else if (op.kind === 'focus') {
              cursors.editing.setLabel('Editing · +DOF Focus');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const focBlk = api.ds('camFocus', op.t);
              if (focBlk) {
                registerBlk(focBlk);
                focBlk.duration = op.dur;
                focBlk.strength = 4.8;
                focBlk.maxBlur = 16;
                if (api.Kt(focBlk)) api.rG(focBlk, { strength: 4.8, maxBlur: 16, dolly: 0 });
                api.EV(proj, focBlk.id);
                await runConfigHandoff('Depth Focus');
              }
            } else if (op.kind === 'adjustPop' && primaryVideo.comp && typeof api.Hj === 'function') {
              cursors.editing.setLabel('Editing · +Color Pop');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const adjClip = api.Hj(primaryVideo.comp, 'adjust', Math.max(0, op.t - vStart));
              if (adjClip) {
                adjClip._aiEdit = true;
                adjClip.duration = op.dur;
                adjClip.exit = { kind: 'fade', dir: 'auto', duration: op.dur * 0.85 };
                adjClip.effects = { brightness: 1.24, contrast: 1.18, saturate: 1.14, hueRotate: 0, blur: 0, grayscale: 0, strength: 0.9 };
                if (typeof api.Ds === 'function') api.Ds(primaryVideo.comp);
                await runConfigHandoff('Exposure Accent');
              }
            } else if (op.kind === 'shake') {
              cursors.editing.setLabel('Editing · +Impact');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const shakeBlk = api.ds('camNoise', op.t);
              if (shakeBlk) {
                registerBlk(shakeBlk);
                shakeBlk.duration = 0.32;
                shakeBlk.easeIn = 0.04;
                shakeBlk.easeOut = 0.24;
                const str = round2(1.9 + op.energy * 1.1);
                const jit = round2(0.40 + op.energy * 0.28);
                await runConfigHandoff(`Shake ${str}px`);
                shakeBlk.noise = { ...(shakeBlk.noise || api.lf), strength: str, smooth: 0.55, x: 0.9, y: 0.75, jitter: jit, jitterRate: 11, breathe: 0.5, zoom: 0.28, seed: 11 + idx };
                if (api.Kt(shakeBlk)) api.rG(shakeBlk, { strength: str, jitter: jit, breathe: 0.5 });
                api.EV(proj, shakeBlk.id);
              }
            } else if (op.kind === 'lens') {
              cursors.editing.setLabel('Editing · +Focus');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const lensBlk = api.ds('camLens', op.t);
              if (lensBlk) {
                registerBlk(lensBlk);
                lensBlk.duration = op.dur;
                lensBlk.atAnyZoom = true;
                lensBlk.easeIn = 0.16;
                lensBlk.easeOut = 0.26;
                await runConfigHandoff(`Vignette ${Math.round(op.vig * 100)}%`);
                lensBlk.lens = { ...(proj.lens || {}), distortion: 0, aberration: 0, edgeBlur: 0, vignette: op.vig, vignetteSize: 0.58, halation: 0.05 };
                if (api.Kt(lensBlk)) api.rG(lensBlk, { distortion: 0, edgeBlur: 0, vignette: op.vig });
                api.EV(proj, lensBlk.id);
              }
            } else if (op.kind === 'circle') {
              cursors.editing.setLabel('Editing · +Red Circle');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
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
                await runConfigHandoff(`Circle · ${op.label}`);
              }
            } else if (op.kind === 'arrowPtr') {
              cursors.editing.setLabel('Editing · +Pointer');
              cursors.rippleClick(tlPt.x, tlPt.y, '#8b5cf6');
              const arrBlk = api.ds('arrow', op.t);
              if (arrBlk) {
                registerBlk(arrBlk);
                arrBlk.duration = Math.min(1.5, Math.max(0.8, vEnd - op.t));
                const tgt = mapSubjectToCamera(primaryVideo, op.aimX, op.aimY, 1);
                arrBlk.toX = tgt.x;
                arrBlk.toY = tgt.y;
                arrBlk.x = clamp(tgt.x > 0.5 ? tgt.x - 0.16 : tgt.x + 0.16, 0.12, 0.88);
                arrBlk.y = clamp(tgt.y > 0.5 ? tgt.y - 0.12 : tgt.y + 0.12, 0.12, 0.88);
                await runConfigHandoff(`Arrow · ${op.label}`);
              }
            }
            debrief.markApplied(`op_${idx}`);
          }

          // Subtitles step (Opus Clip style)
          if (selectedCaptionStyle !== 'none' && (mappedWords.length > 0 || customCaptionOverride.trim())) {
            const subPt = getTimelinePoint(winId, vStart, dur, vStart + dur * 0.35, 'actions');
            cursors.editing.setTarget(subPt.x, subPt.y);
            cursors.editing.setLabel(`Editing · ${CAPTION_PRESETS[selectedCaptionStyle].label}`);
            await sleep(opWait);
            const subCount = createOpusSubtitles(api, primaryVideo, mappedWords, selectedCaptionStyle, customCaptionOverride);
            if (subCount > 0) {
              await runConfigHandoff(CAPTION_PRESETS[selectedCaptionStyle].label);
              debrief.markApplied('subtitles');
            }
          }
        }

        cursors.editing.hide();
        cursors.autoconfig.hide();

        if (activeRunCancelled) {
          api.jr(vStart);
          return;
        }

        // =========================================================================
        // 5. JUDGING AGENT — checks video canvas + exact timeline effect blocks & thinks!
        // =========================================================================
        if (agentConfig.judging && appliedBlocks.length > 0) {
          debrief.setStatus('Judging…');
          const j0 = getTimelinePoint(winId, vStart, dur, vStart, 'camera');
          cursors.judging.snapTo(j0.x, j0.y);
          cursors.judging.show();
          const jWait = Math.max(70, Math.round(145 / Math.sqrt(viewSpeed)));

          const blocksToJudge = [...appliedBlocks].sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
          for (const blk of blocksToJudge) {
            if (activeRunCancelled) break;
            const bStart = blk.start ?? vStart;
            api.jr(bStart);

            // Step A: Look at the video canvas at the exact timestamp & target of this effect
            const stRect = getStageRect();
            const tgtX = stRect.left + clamp(typeof blk.x === 'number' ? blk.x : 0.5, 0.12, 0.88) * stRect.width;
            const tgtY = stRect.top + clamp(typeof blk.y === 'number' ? blk.y : 0.4, 0.12, 0.88) * stRect.height;
            cursors.judging.setTarget(tgtX, tgtY);
            cursors.judging.setLabel(`Judging · ${fmtTime(bStart - vStart)}`);
            await sleep(jWait);
            cursors.judging.setLabel('Judging · Thinking…');
            cursors.rippleClick(tgtX, tgtY, '#10b981');
            await sleep(jWait);

            // Step B: Move down to the exact placed effect block on the timeline
            const rowHint = blk.type === 'circle' || blk.type === 'text' ? 'actions' : 'camera';
            const blkPt = getBlockElementCenter(blk.id) || getTimelinePoint(winId, vStart, dur, bStart, rowHint);
            cursors.judging.setTarget(blkPt.x, blkPt.y);
            cursors.judging.setLabel(`Judging · ${blk.type}`);
            await sleep(jWait);
            cursors.rippleClick(blkPt.x, blkPt.y, '#10b981');
            await sleep(Math.max(55, Math.round(jWait * 0.85)));
          }
          cursors.judging.hide();
        }

        debrief.setSummary(`Placed ${appliedBlocks.length} distributed effects across ${fmtTime(dur)}${silentSpans.length ? ` (${silentSpans.length} silence cuts)` : ''}.`);
        debrief.setStatus('Done');

        try { localStorage.setItem('sp_ai_edit_ids', JSON.stringify(newIds)); } catch {}
        api.jr(vStart);

        // Open Judging Feedback GUI with "Tell Edit Agent" button if Judging + GUI enabled
        if (agentConfig.judging && agentConfig.judgeGui && appliedBlocks.length > 0) {
          evaluateAndShowFeedback(api, primaryVideo, observations, appliedBlocks, cursors, async (issues) => {
          const cFix = createAgentCursors();
          const fixedDesc = [];
          api.Cl();
          api.hm();
          try {
            const p0 = getTimelinePoint(winId, vStart, dur, vStart, 'camera');
            cFix.editing.snapTo(p0.x, p0.y);
            cFix.editing.show();

            for (const iss of issues) {
              if (!iss.type || iss.type === 'polish') continue;
              const rowHint = iss.type === 'add_ring' ? 'actions' : 'camera';
              const tPt = (iss.block && getBlockElementCenter(iss.block.id)) || getTimelinePoint(winId, vStart, dur, iss.time, rowHint);
              cFix.editing.setTarget(tPt.x, tPt.y);
              cFix.editing.setLabel('Editing · Thinking…');
              api.jr(iss.time);
              await sleep(170);
              cFix.editing.setLabel('Editing · Fixing');
              cFix.rippleClick(tPt.x, tPt.y, '#8b5cf6');
              await sleep(140);

              if (iss.type === 'add_mb' && iss.block) {
                const mb = api.ds('motionBlur', iss.block.start);
                if (mb) {
                  registerBlk(mb);
                  mb.duration = 0.24;
                  mb.shutter = 0.016;
                  mb.maxPx = 85;
                  if (api.Kt(mb)) api.rG(mb, { shutter: 0.016, maxPx: 85 });
                  api.EV(proj, mb.id);
                  fixedDesc.push(`${fmtTime(iss.time - vStart)} · Added smooth motion blur`);
                }
              } else if (iss.type === 'fill_gap') {
                const cam = api.ds('camTransform', snap(iss.time));
                if (cam) {
                  registerBlk(cam);
                  cam.duration = 1.1;
                  const target = mapSubjectToCamera(primaryVideo, 0.5, 0.36, round2(wideZoom + 0.24));
                  if (api.Kt(cam)) api.rG(cam, { zoom: round2(wideZoom + 0.24), x: target.x, y: target.y });
                  api.EV(proj, cam.id);
                  fixedDesc.push(`${fmtTime(iss.time - vStart)} · Added gentle push to fix static hold`);
                }
              } else if (iss.type === 'trim_shake' && iss.block) {
                api.ro(iss.block.id);
                fixedDesc.push(`${fmtTime(iss.time - vStart)} · Removed shake from quiet pause`);
              } else if (iss.type === 'add_ring' && iss.obs) {
                const circ = api.ds('circle', snap(iss.time));
                if (circ) {
                  registerBlk(circ);
                  circ.drawRedRing = true;
                  circ.ringColor = '#ef4444';
                  circ.duration = 1.4;
                  circ.x = iss.obs.matchedObj.x;
                  circ.y = iss.obs.matchedObj.y;
                  circ.width = 0.22;
                  circ.height = 0.24;
                  fixedDesc.push(`${fmtTime(iss.time - vStart)} · Added red circle on ${iss.obs.matchedObj.label}`);
                }
              }
              await sleep(140);
            }
            api.jr(vStart);
            api.Et('Edit Agent applied Judging fixes', 'circle-check');
          } finally {
            api.gl();
            api.Cl();
            cFix.destroy();
          }
          return fixedDesc;
          });
        }

        api.Et(`AI Edit complete: ${appliedBlocks.length} blocks placed`, 'circle-check');
      } finally {
        api.gl();
        api.Cl();
      }
    } catch (err) {
      console.error('[AI Edit error]', err);
      api.Et(`AI Edit failed: ${err?.message || err}`, 'circle-alert');
    } finally {
      restoreUserPlayback();
      if (analyzerVideo) {
        analyzerVideo.removeAttribute('src');
        analyzerVideo.load();
      }
      cursors.destroy();
      activeRunRunning = false;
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

  function toggleAiMenu(aiBtn) {
    if (activeRunRunning) {
      activeRunCancelled = true;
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
          <span>Pipeline</span>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="viewing" ${agentConfig.viewing ? 'checked' : ''}/>Viewing</label>
            <label class="sp-am-lbl" style="font-size:10.5px;color:var(--ui-ink-2,#a1a1aa)">Think<input type="checkbox" class="sp-sw" data-key="viewingThink" ${agentConfig.viewingThink ? 'checked' : ''}/></label>
          </div>
          <div class="sp-seg">
            ${[1, 1.5, 2, 3, 4, 6].map((sp) => `<button type="button" class="sp-seg-btn ${Number(agentConfig.viewingSpeed) === sp ? 'active' : ''}" data-speed="${sp}">${sp}×</button>`).join('')}
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="autocut" ${agentConfig.autocut ? 'checked' : ''}/>Auto Cut</label>
            <div class="sp-seg" style="margin-top:0">
              ${[0.5, 0.75, 1.2].map((ms) => `<button type="button" class="sp-seg-btn ${Number(agentConfig.minSilence) === ms ? 'active' : ''}" data-sil="${ms}">${ms}s</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="editing" ${agentConfig.editing ? 'checked' : ''}/>Editing</label>
            <label class="sp-am-lbl" style="font-size:10.5px;color:var(--ui-ink-2,#a1a1aa)">Circles<input type="checkbox" class="sp-sw" data-key="redCircles" ${agentConfig.redCircles ? 'checked' : ''}/></label>
          </div>
          <div class="sp-seg">
            ${[['clean', 'Clean'], ['balanced', 'Balanced'], ['hyper', 'Tight']].map(([k, lbl]) => `<button type="button" class="sp-seg-btn ${agentConfig.editIntensity === k ? 'active' : ''}" data-int="${k}">${lbl}</button>`).join('')}
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="autoconfig" ${agentConfig.autoconfig ? 'checked' : ''}/>Auto Config</label>
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="judging" ${agentConfig.judging ? 'checked' : ''}/>Judging</label>
          </div>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row" style="margin-bottom:4px">
            <span class="sp-am-lbl" style="cursor:default">Captions</span>
            <button type="button" class="sp-seg-btn" data-open-debrief style="background:rgba(255,255,255,0.06)">Debrief Panel</button>
          </div>
          <select class="sp-am-inp" data-cap-style style="margin-top:0">
            ${Object.values(CAPTION_PRESETS).map((p) => `<option value="${p.id}" ${selectedCaptionStyle === p.id ? 'selected' : ''}>${p.label}</option>`).join('')}
          </select>
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row">
            <label class="sp-am-lbl"><input type="checkbox" class="sp-sw" data-key="useOpusApi" ${agentConfig.useOpusApi ? 'checked' : ''}/>OpusClip API</label>
            <span style="font-size:10px;color:#71717a">${agentConfig.useOpusApi ? 'api.opus.pro' : 'Free Local'}</span>
          </div>
          ${agentConfig.useOpusApi ? `
            <input type="password" class="sp-am-inp" data-text="opusApiKey" placeholder="Opus Bearer API key (or set OPUS_API_KEY env)" value="${String(agentConfig.opusApiKey || '').replace(/"/g, '&quot;')}" />
            <div style="display:flex;gap:5px">
              <input type="text" class="sp-am-inp" data-text="opusOrgId" placeholder="Org ID (optional)" value="${String(agentConfig.opusOrgId || '').replace(/"/g, '&quot;')}" />
              <input type="text" class="sp-am-inp" data-text="opusVideoUrl" placeholder="Video URL (blank = upload)" value="${String(agentConfig.opusVideoUrl || '').replace(/"/g, '&quot;')}" />
            </div>
          ` : ''}
        </div>

        <div class="sp-am-sec">
          <div class="sp-am-row" style="margin-bottom:4px">
            <span class="sp-am-lbl" style="cursor:default">Editorial Brain</span>
            <button type="button" class="sp-seg-btn" data-reset-brain style="background:rgba(255,255,255,0.06)">Reset (${aiBrain.runsTrained})</button>
          </div>
          <div style="font-size:10px;color:#71717a">Target ${aiBrain.targetCutsPerMin}/min · Hold ≥${aiBrain.minBeatSec}s · Lead -${Math.round((aiBrain.leadAnticipationSec || 0.09) * 1000)}ms</div>
        </div>

        <button type="button" class="k-btn primary sm" style="width:100%;justify-content:center" data-run-now>
          <span class="press-body"><span>Run AI Edit</span></span>
        </button>
      `;

      menu.querySelector('[data-cap-style]')?.addEventListener('change', (e) => {
        selectedCaptionStyle = e.target.value;
        try { localStorage.setItem('sp_caption_preset', selectedCaptionStyle); } catch {}
      });
      menu.querySelector('[data-open-debrief]')?.addEventListener('click', () => {
        const panel = document.getElementById(DEBRIEF_PANEL_ID);
        if (panel) {
          panel.style.display = panel.style.display === 'none' ? 'flex' : 'none';
        } else {
          const { videos } = findTimelineVideos(window.__spAi || { project: {}, media: {}, OH: () => [], en: () => null, Cw: () => ({}) });
          const v = videos[0];
          createDebriefPanel({
            title: v?.asset?.name || v?.win?.title || 'Project',
            width: window.__spAi?.project?.width || 1920,
            height: window.__spAi?.project?.height || 1080,
            duration: v?.duration || window.__spAi?.project?.duration || 10,
          });
        }
        menu.remove();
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
      menu.querySelectorAll('[data-speed]').forEach((b) => {
        b.addEventListener('click', () => {
          agentConfig.viewingSpeed = Number(b.dataset.speed);
          saveAgentConfig();
          render();
        });
      });
      menu.querySelectorAll('[data-sil]').forEach((b) => {
        b.addEventListener('click', () => {
          agentConfig.minSilence = Number(b.dataset.sil);
          saveAgentConfig();
          render();
        });
      });
      menu.querySelectorAll('[data-int]').forEach((b) => {
        b.addEventListener('click', () => {
          agentConfig.editIntensity = b.dataset.int;
          saveAgentConfig();
          render();
        });
      });
      menu.querySelector('[data-reset-brain]')?.addEventListener('click', () => {
        aiBrain = { ...DEFAULT_BRAIN, effectWeights: { ...DEFAULT_BRAIN.effectWeights } };
        saveAiBrain();
        render();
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
    const dbBtn = document.getElementById(DEBRIEF_BTN_ID);
    if (capBtn) capBtn.remove();
    if (dbBtn) dbBtn.remove();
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

  function ensureUI() {
    injectStyles();
    hideLogoFallback();

    if (!didInitWorkspace && window.__spAi?.project) {
      const { videos } = findTimelineVideos(window.__spAi);
      normalizeVideoWorkspace(window.__spAi);
      if (videos.length > 0) {
        didInitWorkspace = true;
      }
    }

    let btn = document.getElementById(BTN_ID);
    const oldCap = document.getElementById(CAP_BTN_ID);
    const oldDb = document.getElementById(DEBRIEF_BTN_ID);
    if (oldCap) oldCap.remove();
    if (oldDb) oldDb.remove();
    const bar = findTimelineRulerBar();
    if (!bar) return;

    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      btn.className = 'k-btn primary sm';
      btn.title = 'Configure & run AI Agents (Viewing, Auto Cut, Editing, Auto Config, Judging)';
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
