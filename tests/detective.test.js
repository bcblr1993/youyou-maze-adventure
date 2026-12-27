import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DETECTIVE_CASES,
  DETECTIVE_CHAPTERS,
  DETECTIVE_DIFFICULTY_LABELS,
  DETECTIVE_STORAGE_KEY
} from '../src/detective/detectiveConfig.js';
import { DetectiveEngine, getDetectiveRank } from '../src/detective/detectiveEngine.js';
import { DetectiveController } from '../src/detective/detectiveController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

function resolvePublicAsset(relUrl) {
  const clean = relUrl.replace(/^\.\//, '');
  return path.join(PUBLIC_DIR, clean);
}

test('all 42 detective cases, 7 chapters, and 211 asset files are valid, progressive, and balanced', () => {
  assert.equal(DETECTIVE_CASES.length, 42);
  assert.equal(DETECTIVE_CHAPTERS.length, 7);

  const mascotPath = resolvePublicAsset('./assets/detective/mascot-youyou.jpg');
  assert.ok(fs.existsSync(mascotPath), 'Missing mascot-youyou.jpg');
  assert.ok(fs.statSync(mascotPath).size > 1000);

  const ids = new Set();
  const culpritCounts = [0, 0, 0, 0];
  const expectedDiffByChapter = {
    home: 1,
    outdoor: 2,
    town: 2,
    master: 3,
    science: 2,
    fantasy: 3,
    world: 3
  };

  for (let i = 0; i < DETECTIVE_CASES.length; i++) {
    const c = DETECTIVE_CASES[i];
    assert.equal(c.caseNumber, i + 1);
    assert.ok(!ids.has(c.id), `Duplicate case id ${c.id}`);
    ids.add(c.id);

    assert.ok(DETECTIVE_CHAPTERS.some((ch) => ch.id === c.chapterId), `Invalid chapter on ${c.id}`);
    assert.equal(c.difficulty, expectedDiffByChapter[c.chapterId], `Unexpected difficulty on ${c.id}`);
    assert.ok(DETECTIVE_DIFFICULTY_LABELS[c.difficulty]);
    assert.ok(Array.isArray(c.questionParts) && c.questionParts.length > 0);
    assert.ok(c.questionSpeech.length > 5);
    assert.ok(!c.questionSpeech.includes('线索'), `Case ${c.id} questionSpeech should not spoil clues`);
    assert.ok(c.revealSummary.length > 5);

    const sceneFile = resolvePublicAsset(c.sceneImage);
    assert.ok(fs.existsSync(sceneFile), `Missing scene image ${sceneFile}`);
    assert.ok(fs.statSync(sceneFile).size > 5000);

    assert.equal(c.suspects.length, 4);
    const culprits = c.suspects.filter((s) => s.isCulprit);
    assert.equal(culprits.length, 1, `Case ${c.id} must have exactly 1 culprit`);

    c.suspects.forEach((s, idx) => {
      const portraitFile = resolvePublicAsset(s.image);
      assert.ok(fs.existsSync(portraitFile), `Missing suspect portrait ${portraitFile}`);
      assert.ok(fs.statSync(portraitFile).size > 2000);
      if (s.isCulprit) {
        culpritCounts[idx] += 1;
        assert.ok(s.confessSpeech.length > 5, `Culprit ${s.id} missing confessSpeech`);
        assert.ok(s.testimonySpeech && s.testimonySpeech.length > 5, `Culprit ${s.id} missing testimonySpeech`);
      } else {
        assert.ok(s.alibiSpeech.length > 5, `Distractor ${s.id} missing alibiSpeech`);
      }
    });
  }

  // Ensure culprit is evenly spread across all 4 positions (10 or 11 each across 42 cases)
  assert.equal(culpritCounts.reduce((a, b) => a + b, 0), 42);
  assert.ok(Math.max(...culpritCounts) - Math.min(...culpritCounts) <= 1, `Unbalanced culpritCounts: ${culpritCounts}`);
});

test('DetectiveEngine pure observation flow: direct distractor hints, elimination, stars, and rank', () => {
  const engine = new DetectiveEngine(DETECTIVE_CASES);
  assert.equal(typeof engine.inspectPoint, 'undefined');

  const snap0 = engine.loadCase(0);
  assert.equal(snap0.currentCase.id, 'c01');
  assert.equal('discoveredClueIds' in snap0, false);

  // Hint directly eliminates one innocent suspect (no clue hints)
  const hint1 = engine.requestHint();
  assert.equal(hint1.kind, 'eliminate');
  assert.equal(hint1.suspect.isCulprit, false);
  assert.ok(engine.getSnapshot().eliminatedSuspectIds.includes(hint1.suspect.id));

  // Manual wrong suspect increments wrongAttempts -> 2 stars max on solve
  const anotherWrong = snap0.currentCase.suspects.find(
    (s) => !s.isCulprit && s.id !== hint1.suspect.id
  );
  const wrongRes = engine.chooseSuspect(anotherWrong.id);
  assert.equal(wrongRes.correct, false);
  assert.equal(wrongRes.wrongAttempts, 1);

  // Exhaust remaining innocent suspect via hint, then hint nudges
  const hint2 = engine.requestHint();
  assert.equal(hint2.kind, 'eliminate');
  const hint3 = engine.requestHint();
  assert.equal(hint3.kind, 'nudge');

  // Picking culprit solves case with 2 stars
  const culprit = snap0.currentCase.suspects.find((s) => s.isCulprit);
  const winRes = engine.chooseSuspect(culprit.id);
  assert.equal(winRes.correct, true);
  assert.equal(winRes.stars, 2);
  assert.equal(engine.getSnapshot().solved, true);

  // Fresh solve on Case 24 with 0 wrong attempts awards 3 stars
  engine.loadCase(23);
  const c24Culprit = engine.getSnapshot().currentCase.suspects.find((s) => s.isCulprit);
  const win3 = engine.chooseSuspect(c24Culprit.id);
  assert.equal(win3.stars, 3);

  // Questioning suspects on Case 34 & Case 42 never penalizes stars or eliminates anyone
  for (const idx of [29, 33, 41]) {
    engine.loadCase(idx);
    const snap = engine.getSnapshot();
    const innocent = snap.currentCase.suspects.find((s) => !s.isCulprit);
    const culprit = snap.currentCase.suspects.find((s) => s.isCulprit);
    const q1 = engine.questionSuspect(innocent.id);
    const q2 = engine.questionSuspect(culprit.id);
    assert.equal(q1.testimonySpeech, innocent.alibiSpeech);
    assert.equal(q2.testimonySpeech, culprit.testimonySpeech);
    assert.equal(engine.getSnapshot().wrongAttempts, 0);
    assert.equal(engine.getSnapshot().eliminatedSuspectIds.length, 0);
    assert.equal(engine.getSnapshot().solved, false);
    assert.equal(engine.chooseSuspect(culprit.id).stars, 3);
  }

  // Rank progression across 42 cases
  assert.equal(getDetectiveRank(0).current.title, '见习小侦探');
  assert.equal(getDetectiveRank(6).current.title, '放大镜达人');
  assert.equal(getDetectiveRank(12).current.title, '观察小能手');
  assert.equal(getDetectiveRank(18).current.title, '小镇智多星');
  assert.equal(getDetectiveRank(24).current.title, '超级大神探');
  assert.equal(getDetectiveRank(30).current.title, '传奇名侦探');
  assert.equal(getDetectiveRank(36).current.title, '奇幻大侦探');
  assert.equal(getDetectiveRank(42).current.title, '宇宙级神探');
});

function createMockElement(tagName = 'div', id = '') {
  const listeners = new Map();
  const classSet = new Set();
  const el = {
    tagName: tagName.toUpperCase(),
    id,
    children: [],
    parentNode: null,
    dataset: {},
    style: {},
    textContent: '',
    src: '',
    alt: '',
    decoding: '',
    draggable: false,
    offsetWidth: 110,
    _innerHTML: '',
    classList: {
      add(...cls) {
        cls.forEach((c) => c && classSet.add(c));
      },
      remove(...cls) {
        cls.forEach((c) => classSet.delete(c));
      },
      toggle(c, force) {
        if (force === undefined) {
          if (classSet.has(c)) classSet.delete(c);
          else classSet.add(c);
        } else if (force) {
          classSet.add(c);
        } else {
          classSet.delete(c);
        }
      },
      contains(c) {
        return classSet.has(c);
      }
    },
    get className() {
      return [...classSet].join(' ');
    },
    set className(val) {
      classSet.clear();
      String(val || '')
        .split(/\s+/)
        .filter(Boolean)
        .forEach((c) => classSet.add(c));
    },
    get innerHTML() {
      return this._innerHTML;
    },
    set innerHTML(val) {
      this._innerHTML = String(val || '');
      if (this._innerHTML === '') {
        this.children.forEach((c) => {
          c.parentNode = null;
        });
        this.children = [];
      }
    },
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.children.indexOf(this);
      if (idx >= 0) this.parentNode.children.splice(idx, 1);
      this.parentNode = null;
    },
    setAttribute(name, val) {
      this._attrs = this._attrs || {};
      this._attrs[name] = String(val);
    },
    getAttribute(name) {
      return this._attrs?.[name] ?? null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, evt = {}) {
      for (const fn of listeners.get(type) || []) {
        fn(evt);
      }
    },
    setPointerCapture() {},
    getBoundingClientRect() {
      return { left: 100, top: 50, width: 640, height: 360 };
    },
    querySelector() {
      return null;
    }
  };
  return el;
}

test('DetectiveController supports pure rAF loupe, no clue pins, difficulty badge, and autoReadQuestion toggle', () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevLocalStorage = globalThis.localStorage;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCaf = globalThis.cancelAnimationFrame;
  const prevImage = globalThis.Image;

  const elements = new Map();
  const ids = [
    'detective-scene-box',
    'detective-scene-img',
    'detective-loupe',
    'detective-loupe-tip',
    'detective-suspects-grid',
    'detective-solved-stamp',
    'detective-hud-level',
    'detective-hud-diff',
    'detective-question-text',
    'detective-voice-caption',
    'btn-detective-voice-toggle',
    'btn-detective-repeat',
    'toggle-detective-auto-read',
    'screen-detective-home',
    'screen-detective-game'
  ];
  for (const id of ids) {
    elements.set(id, createMockElement('div', id));
  }
  const sceneImg = elements.get('detective-scene-img');
  let rectCalls = 0;
  sceneImg.getBoundingClientRect = () => {
    rectCalls += 1;
    return { left: 100, top: 50, width: 640, height: 360 };
  };

  const rafQueue = [];
  const createdImages = [];
  const storageMap = new Map();

  globalThis.window = {
    addEventListener() {}
  };
  globalThis.document = {
    getElementById: (id) => elements.get(id) || null,
    querySelectorAll: () => [],
    createElement: (tag) => createMockElement(tag)
  };
  globalThis.localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v))
  };
  globalThis.requestAnimationFrame = (cb) => {
    rafQueue.push(cb);
    return rafQueue.length;
  };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.Image = class MockImage {
    constructor() {
      this.decoding = '';
      this.src = '';
      createdImages.push(this);
    }
  };

  try {
    const ctrl = new DetectiveController();
    const spokenTexts = [];
    let stopCalls = 0;
    ctrl.audio.speak = (text) => spokenTexts.push(text);
    ctrl.audio.stopVoice = () => {
      stopCalls += 1;
    };

    ctrl.activate();
    ctrl.startCase(0);

    // Default autoReadQuestion is ON -> speaks questionSpeech on startCase
    assert.equal(elements.get('btn-detective-voice-toggle').textContent, '🗣️ 读题开');
    assert.equal(elements.get('detective-hud-diff').textContent, '⭐ 入门');
    assert.equal(spokenTexts.length, 1);
    assert.equal(spokenTexts[0], DETECTIVE_CASES[0].questionSpeech);

    assert.equal(sceneImg.decoding, 'async');
    assert.ok(createdImages.some((im) => im.src === DETECTIVE_CASES[1].sceneImage));

    const grid = elements.get('detective-suspects-grid');
    assert.equal(grid.children.length, 4);
    const initialPortraitImgs = grid.children.map((card) => card.children[0].children[0]);

    // Trigger pointerdown + rapid pointermoves on stage (pure optical zoom, no clue audio/pins)
    const stage = elements.get('detective-scene-box');
    const loupe = elements.get('detective-loupe');

    stage.dispatch('pointerdown', {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 100 + 640 * 0.05,
      clientY: 50 + 360 * 0.05
    });
    assert.equal(rectCalls, 1);
    assert.equal(loupe.style.left, undefined);
    assert.equal(loupe.style.top, undefined);
    assert.match(loupe.style.transform, /^translate3d\(/);

    stage.dispatch('pointermove', {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 100 + 640 * 0.4,
      clientY: 50 + 360 * 0.76
    });
    stage.dispatch('pointermove', {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 100 + 640 * 0.74,
      clientY: 50 + 360 * 0.73
    });
    assert.equal(rafQueue.length, 1);

    rafQueue.shift()();
    assert.equal(rectCalls, 1);
    // Still only 1 spoken item (initial question) -> dragging loupe triggers zero clue narration
    assert.equal(spokenTexts.length, 1);

    const afterDragImgs = grid.children.map((card) => card.children[0].children[0]);
    for (let i = 0; i < 4; i += 1) {
      assert.equal(afterDragImgs[i], initialPortraitImgs[i]);
    }

    // Clicking the testimony button speaks without eliminating the suspect or replacing portrait <img>
    const culpritIdx = DETECTIVE_CASES[0].suspects.findIndex((s) => s.isCulprit);
    const culpritCard = grid.children[culpritIdx];
    const askBtn = culpritCard.children.find((c) => c.classList.contains('detective-ask-btn'));
    assert.ok(askBtn, 'Missing testimony ask button');
    const spokenBeforeAsk = spokenTexts.length;
    let stoppedProp = false;
    askBtn.dispatch('click', { stopPropagation() { stoppedProp = true; } });
    assert.equal(stoppedProp, true);
    assert.equal(spokenTexts.length, spokenBeforeAsk + 1);
    assert.equal(spokenTexts[spokenTexts.length - 1], DETECTIVE_CASES[0].suspects[culpritIdx].testimonySpeech);
    assert.equal(ctrl.engine.getSnapshot().solved, false);
    assert.equal(ctrl.engine.getSnapshot().wrongAttempts, 0);
    assert.ok(
      culpritCard.children.some((c) => c.classList.contains('detective-speech-bubble--testimony')),
      'Missing testimony bubble class'
    );

    // Wrong suspect click adds speech bubble & badge in place without replacing portrait <img>
    const wrongSuspect = DETECTIVE_CASES[0].suspects.find((s) => !s.isCulprit);
    ctrl._handleSuspectClick(wrongSuspect.id);
    const wrongIdx = DETECTIVE_CASES[0].suspects.findIndex((s) => s.id === wrongSuspect.id);
    assert.equal(grid.children[wrongIdx].children[0].children[0], initialPortraitImgs[wrongIdx]);
    assert.ok(grid.children[wrongIdx].classList.contains('detective-suspect--eliminated'));
    assert.ok(grid.children[wrongIdx].children.some((c) => c.classList.contains('detective-speech-bubble')));

    // Toggle autoReadQuestion OFF via topbar button
    const prevStopCalls = stopCalls;
    elements.get('btn-detective-voice-toggle').dispatch('click');
    assert.equal(ctrl.saveData.autoReadQuestion, false);
    assert.equal(elements.get('btn-detective-voice-toggle').textContent, '🗣️ 读题关');
    assert.equal(elements.get('toggle-detective-auto-read').checked, false);
    assert.ok(stopCalls > prevStopCalls);
    const persisted = JSON.parse(storageMap.get(DETECTIVE_STORAGE_KEY));
    assert.equal(persisted.autoReadQuestion, false);

    // Next harder case (Case 24) does NOT auto-speak when toggle is OFF
    const spokenBeforeC24 = spokenTexts.length;
    ctrl.startCase(23);
    assert.equal(elements.get('detective-hud-diff').textContent, '⭐⭐⭐ 烧脑');
    assert.equal(spokenTexts.length, spokenBeforeC24);

    // Manual repeat button STILL speaks on demand even when auto-read is OFF
    elements.get('btn-detective-repeat').dispatch('click');
    assert.equal(spokenTexts.length, spokenBeforeC24 + 1);
    assert.equal(spokenTexts[spokenTexts.length - 1], DETECTIVE_CASES[23].questionSpeech);

    // Home checkbox turns autoReadQuestion back ON
    elements.get('toggle-detective-auto-read').dispatch('change', { target: { checked: true } });
    assert.equal(ctrl.saveData.autoReadQuestion, true);
    assert.equal(elements.get('btn-detective-voice-toggle').textContent, '🗣️ 读题开');
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.localStorage = prevLocalStorage;
    globalThis.requestAnimationFrame = prevRaf;
    globalThis.cancelAnimationFrame = prevCaf;
    globalThis.Image = prevImage;
  }
});
