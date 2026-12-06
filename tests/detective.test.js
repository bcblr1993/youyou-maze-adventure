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
