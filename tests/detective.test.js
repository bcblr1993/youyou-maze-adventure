import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DETECTIVE_CASES,
  DETECTIVE_CHAPTERS
} from '../src/detective/detectiveConfig.js';
import { DetectiveEngine, getDetectiveRank } from '../src/detective/detectiveEngine.js';
import { DetectiveController } from '../src/detective/detectiveController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

function resolvePublicAsset(relUrl) {
  const clean = relUrl.replace(/^\.\//, '');
  return path.join(PUBLIC_DIR, clean);
}

test('all 17 detective cases and 86 asset files are valid, complete, and balanced', () => {
  assert.equal(DETECTIVE_CASES.length, 17);
  assert.equal(DETECTIVE_CHAPTERS.length, 3);

  const mascotPath = resolvePublicAsset('./assets/detective/mascot-youyou.jpg');
  assert.ok(fs.existsSync(mascotPath), 'Missing mascot-youyou.jpg');
  assert.ok(fs.statSync(mascotPath).size > 1000);

  const ids = new Set();
  const culpritSlots = new Set();

  for (let i = 0; i < DETECTIVE_CASES.length; i++) {
    const c = DETECTIVE_CASES[i];
    assert.equal(c.caseNumber, i + 1);
    assert.ok(!ids.has(c.id), `Duplicate case id ${c.id}`);
    ids.add(c.id);

    assert.ok(DETECTIVE_CHAPTERS.some((ch) => ch.id === c.chapterId), `Invalid chapter on ${c.id}`);
    assert.ok(Array.isArray(c.questionParts) && c.questionParts.length > 0);
    assert.ok(c.questionSpeech.length > 5);
    assert.ok(c.revealSummary.length > 5);

    const sceneFile = resolvePublicAsset(c.sceneImage);
    assert.ok(fs.existsSync(sceneFile), `Missing scene image ${sceneFile}`);
    assert.ok(fs.statSync(sceneFile).size > 5000);

    assert.ok(Array.isArray(c.clues) && c.clues.length >= 1);
    for (const clue of c.clues) {
      assert.ok(clue.x >= 0 && clue.x <= 1, `Invalid clue.x on ${clue.id}`);
      assert.ok(clue.y >= 0 && clue.y <= 1, `Invalid clue.y on ${clue.id}`);
      assert.ok(clue.r > 0 && clue.r <= 0.3, `Invalid clue.r on ${clue.id}`);
      assert.ok(clue.discoverySpeech.length > 5);
    }

    assert.equal(c.suspects.length, 4);
    const culprits = c.suspects.filter((s) => s.isCulprit);
    assert.equal(culprits.length, 1, `Case ${c.id} must have exactly 1 culprit`);

    c.suspects.forEach((s, idx) => {
      const portraitFile = resolvePublicAsset(s.image);
      assert.ok(fs.existsSync(portraitFile), `Missing suspect portrait ${portraitFile}`);
      assert.ok(fs.statSync(portraitFile).size > 2000);
      if (s.isCulprit) {
        culpritSlots.add(idx);
        assert.ok(s.confessSpeech.length > 5, `Culprit ${s.id} missing confessSpeech`);
      } else {
        assert.ok(s.alibiSpeech.length > 5, `Distractor ${s.id} missing alibiSpeech`);
      }
    });
  }

  // Ensure culprit is spread across all 4 positions (0, 1, 2, 3)
  assert.equal(culpritSlots.size, 4);
});

test('DetectiveEngine handles clue discovery, hint escalation, elimination, victory stars, and rank', () => {
  const engine = new DetectiveEngine(DETECTIVE_CASES);
  const snap0 = engine.loadCase(0);
  assert.equal(snap0.currentCase.id, 'c01');
  assert.equal(snap0.discoveredClueIds.length, 0);

  // Miss inspection
  const miss = engine.inspectPoint(0.05, 0.05);
  assert.equal(miss.hit, false);

  // Hit first clue
  const firstClue = snap0.currentCase.clues[0];
  const hit1 = engine.inspectPoint(firstClue.x, firstClue.y);
  assert.equal(hit1.hit, true);
  assert.equal(hit1.newlyFound, true);
  assert.equal(hit1.clue.id, firstClue.id);

  // Duplicate inspection of same clue does not re-trigger newlyFound
  const dup = engine.inspectPoint(firstClue.x, firstClue.y);
  assert.equal(dup.hit, true);
  assert.equal(dup.newlyFound, false);

  // Hint targets remaining undiscovered clue first
  const hint1 = engine.requestHint();
  assert.equal(hint1.kind, 'clue');
  assert.equal(hint1.clue.id, snap0.currentCase.clues[1].id);

  // Inspect remaining clue
  const hit2 = engine.inspectPoint(hint1.clue.x, hint1.clue.y);
  assert.equal(hit2.newlyFound, true);

  // Hint after all clues found eliminates one distractor
  const hint2 = engine.requestHint();
  assert.equal(hint2.kind, 'eliminate');
  assert.equal(hint2.suspect.isCulprit, false);
  assert.ok(engine.getSnapshot().eliminatedSuspectIds.includes(hint2.suspect.id));

  // Manual wrong suspect increments wrongAttempts -> 2 stars max on solve
  const anotherWrong = snap0.currentCase.suspects.find(
    (s) => !s.isCulprit && s.id !== hint2.suspect.id
  );
  const wrongRes = engine.chooseSuspect(anotherWrong.id);
  assert.equal(wrongRes.correct, false);
  assert.equal(wrongRes.wrongAttempts, 1);

  // Picking culprit solves case with 2 stars
  const culprit = snap0.currentCase.suspects.find((s) => s.isCulprit);
  const winRes = engine.chooseSuspect(culprit.id);
  assert.equal(winRes.correct, true);
  assert.equal(winRes.stars, 2);
  assert.equal(engine.getSnapshot().solved, true);

  // Fresh solve with 0 wrong attempts awards 3 stars
  engine.loadCase(3);
  const c4Culprit = engine.getSnapshot().currentCase.suspects.find((s) => s.isCulprit);
  const win3 = engine.chooseSuspect(c4Culprit.id);
  assert.equal(win3.stars, 3);

  // Rank progression
  assert.equal(getDetectiveRank(0).current.title, '见习小侦探');
  assert.equal(getDetectiveRank(8).current.title, '观察小能手');
  assert.equal(getDetectiveRank(12).current.title, '小镇智多星');
  assert.equal(getDetectiveRank(17).current.title, '超级大侦探');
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

test('DetectiveController coalesces loupe moves with rAF, uses translate3d, preloads next case, and updates pins/suspects in place', () => {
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
    'detective-clue-pins',
    'detective-clue-strip',
    'detective-suspects-grid',
    'detective-solved-stamp',
    'detective-hud-level',
    'detective-question-text',
    'detective-voice-caption',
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

  globalThis.window = {
    addEventListener() {}
  };
  globalThis.document = {
    getElementById: (id) => elements.get(id) || null,
    querySelectorAll: () => [],
    createElement: (tag) => createMockElement(tag)
  };
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {}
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
    ctrl.activate();
    ctrl.startCase(0);

    assert.equal(sceneImg.decoding, 'async');
    assert.ok(createdImages.some((im) => im.src === DETECTIVE_CASES[1].sceneImage));

    const grid = elements.get('detective-suspects-grid');
    assert.equal(grid.children.length, 4);
    const initialPortraitImgs = grid.children.map((card) => card.children[0].children[0]);

    // Trigger pointerdown + rapid pointermoves on stage
    const stage = elements.get('detective-scene-box');
    const loupe = elements.get('detective-loupe');
    const clue0 = DETECTIVE_CASES[0].clues[0];
    const clue1 = DETECTIVE_CASES[0].clues[1];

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

    // Two rapid pointermoves queue only ONE rAF callback
    stage.dispatch('pointermove', {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 100 + 640 * 0.2,
      clientY: 50 + 360 * 0.2
    });
    stage.dispatch('pointermove', {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 100 + 640 * clue0.x,
      clientY: 50 + 360 * clue0.y
    });
    assert.equal(rafQueue.length, 1);

    // Flush rAF -> hits clue0 without extra getBoundingClientRect()
    ctrl.lastInspectAt = -100;
    rafQueue.shift()();
    assert.equal(rectCalls, 1);

    const pinsLayer = elements.get('detective-clue-pins');
    assert.equal(pinsLayer.children.length, 1);
    const firstPinNode = pinsLayer.children[0];

    // Discover second clue directly -> firstPinNode and suspect <img> nodes are preserved in place
    ctrl.lastInspectAt = -100;
    stage.dispatch('pointermove', {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 100 + 640 * clue1.x,
      clientY: 50 + 360 * clue1.y
    });
    rafQueue.shift()();

    assert.equal(pinsLayer.children.length, 2);
    assert.equal(pinsLayer.children[0], firstPinNode);

    const afterClueImgs = grid.children.map((card) => card.children[0].children[0]);
    for (let i = 0; i < 4; i += 1) {
      assert.equal(afterClueImgs[i], initialPortraitImgs[i]);
    }

    // Wrong suspect click adds speech bubble & badge in place without replacing portrait <img>
    const wrongSuspect = DETECTIVE_CASES[0].suspects.find((s) => !s.isCulprit);
    ctrl._handleSuspectClick(wrongSuspect.id);
    const wrongIdx = DETECTIVE_CASES[0].suspects.findIndex((s) => s.id === wrongSuspect.id);
    assert.equal(grid.children[wrongIdx].children[0].children[0], initialPortraitImgs[wrongIdx]);
    assert.ok(grid.children[wrongIdx].classList.contains('detective-suspect--eliminated'));
    assert.ok(grid.children[wrongIdx].children.some((c) => c.classList.contains('detective-speech-bubble')));
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.localStorage = prevLocalStorage;
    globalThis.requestAnimationFrame = prevRaf;
    globalThis.cancelAnimationFrame = prevCaf;
    globalThis.Image = prevImage;
  }
});
