import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOBAL_AUDIO_STORAGE_KEY,
  GlobalAudioSettings,
  globalAudioSettings
} from '../src/core/audioSettings.js';
import { SoundFX } from '../src/audio/soundFx.js';
import { BgmPlayer } from '../src/audio/bgmPlayer.js';
import { VoiceGuide } from '../src/audio/voiceGuide.js';
import { ThunderAudio } from '../src/thunder/thunderAudio.js';
import { SketchAudio } from '../src/sketch/sketchAudio.js';
import { SlingshotAudio } from '../src/slingshot/slingshotAudio.js';
import { RopeAudio } from '../src/rope/ropeAudio.js';
import { BubbleAudio } from '../src/bubble/bubbleAudio.js';
import { BrickAudio } from '../src/brick/brickAudio.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); }
  };
}

test('GlobalAudioSettings persists state, supports presets, and notifies subscribers', () => {
  const storage = createMemoryStorage();
  const settings = new GlobalAudioSettings({ storage });
  assert.deepEqual(settings.getState(), {
    soundEnabled: true,
    musicEnabled: true,
    allMuted: false,
    musicEffective: true
  });

  const events = [];
  const unsub = settings.subscribe((snap) => events.push(snap));

  settings.sfxOnly();
  assert.equal(settings.isSoundAllowed(), true);
  assert.equal(settings.isMusicAllowed(), false);

  settings.muteAll();
  assert.equal(settings.isSoundAllowed(), false);
  assert.equal(settings.isMusicAllowed(), false);

  settings.setMusicEnabled(true);
  // Master sound is still off, so effective music must stay false
  assert.equal(settings.isSoundAllowed(), false);
  assert.equal(settings.isMusicAllowed(), false);

  settings.setSoundEnabled(true);
  assert.equal(settings.isSoundAllowed(), true);
  assert.equal(settings.isMusicAllowed(), true);

  assert.equal(events.length, 4);
  const raw = JSON.parse(storage.getItem(GLOBAL_AUDIO_STORAGE_KEY));
  assert.deepEqual(raw, { soundEnabled: true, musicEnabled: true });

  unsub();
  settings.muteAll();
  assert.equal(events.length, 4);

  // Reloading from storage restores muted state
  const reloaded = new GlobalAudioSettings({ storage });
  assert.equal(reloaded.isSoundAllowed(), false);
  assert.equal(reloaded.isMusicAllowed(), false);
});

test('all audio engines strictly respect globalAudioSettings master sound and music switches', () => {
  const sfx = new SoundFX();
  const bgm = new BgmPlayer(sfx);
  const voice = new VoiceGuide();
  const thunder = new ThunderAudio();
  const sketch = new SketchAudio();
  const sling = new SlingshotAudio();
  const rope = new RopeAudio();
  const bubble = new BubbleAudio();
  const brick = new BrickAudio();

  try {
    globalAudioSettings.enableAll();
    assert.equal(sfx._isMuted(), false);
    assert.equal(bgm._canPlay(), true);
    assert.equal(voice._isMuted(), false);
    assert.equal(thunder._isMuted(), false);
    assert.equal(thunder._canPlayBgm(), true);
    assert.equal(sketch._isMuted(), false);
    assert.equal(sling._isMuted(), false);
    assert.equal(sling._canPlayBgm(), true);
    assert.equal(rope._isMuted(), false);
    assert.equal(rope._canPlayBgm(), true);
    assert.equal(bubble._isMuted(), false);
    assert.equal(bubble._canPlayBgm(), true);
    assert.equal(brick._isMuted(), false);
    assert.equal(brick._canPlayBgm(), true);

    globalAudioSettings.sfxOnly();
    assert.equal(sfx._isMuted(), false);
    assert.equal(bgm._canPlay(), false);
    assert.equal(voice._isMuted(), false);
    assert.equal(thunder._isMuted(), false);
    assert.equal(thunder._canPlayBgm(), false);
    assert.equal(sketch._isMuted(), false);
    assert.equal(sling._isMuted(), false);
    assert.equal(sling._canPlayBgm(), false);
    assert.equal(rope._isMuted(), false);
    assert.equal(rope._canPlayBgm(), false);
    assert.equal(bubble._isMuted(), false);
    assert.equal(bubble._canPlayBgm(), false);
    assert.equal(brick._isMuted(), false);
    assert.equal(brick._canPlayBgm(), false);

    globalAudioSettings.muteAll();
    assert.equal(sfx._isMuted(), true);
    assert.equal(bgm._canPlay(), false);
    assert.equal(voice._isMuted(), true);
    assert.equal(thunder._isMuted(), true);
    assert.equal(thunder._canPlayBgm(), false);
    assert.equal(sketch._isMuted(), true);
    assert.equal(sling._isMuted(), true);
    assert.equal(sling._canPlayBgm(), false);
    assert.equal(rope._isMuted(), true);
    assert.equal(rope._canPlayBgm(), false);
    assert.equal(bubble._isMuted(), true);
    assert.equal(bubble._canPlayBgm(), false);
    assert.equal(brick._isMuted(), true);
    assert.equal(brick._canPlayBgm(), false);
  } finally {
    globalAudioSettings.enableAll();
  }
});
