/**
 * Virtual 4-way joystick input resolver with deadzone, circular knob clamping,
 * and diagonal hysteresis to prevent axis chatter on touchscreens.
 */
export function resolveVirtualJoystick(dx, dy, maxRadius, currentDir = null, opts = {}) {
  const safeMax = Math.max(1, maxRadius || 1);
  const deadzone = opts.deadzone ?? 10;
  const hysteresis = opts.hysteresis ?? 1.18;

  const dist = Math.hypot(dx, dy);
  const clampScale = dist > safeMax ? safeMax / dist : 1;
  const knobX = dx * clampScale;
  const knobY = dy * clampScale;
  const ratio = Math.min(1, dist / safeMax);

  if (dist < deadzone) {
    return { dir: null, knobX, knobY, ratio };
  }

  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  let dir;

  if (currentDir === 'left' || currentDir === 'right') {
    if (ay > ax * hysteresis) {
      dir = dy > 0 ? 'down' : 'up';
    } else {
      dir = dx >= 0 ? 'right' : 'left';
    }
  } else if (currentDir === 'up' || currentDir === 'down') {
    if (ax > ay * hysteresis) {
      dir = dx > 0 ? 'right' : 'left';
    } else {
      dir = dy >= 0 ? 'down' : 'up';
    }
  } else if (ax >= ay) {
    dir = dx >= 0 ? 'right' : 'left';
  } else {
    dir = dy >= 0 ? 'down' : 'up';
  }

  return { dir, knobX, knobY, ratio };
}

/**
 * Returns fixed visual offset for keyboard or swipe feedback on the virtual knob.
 */
export function getDirectionKnobOffset(dir, radius = 22) {
  switch (dir) {
    case 'up':
      return { x: 0, y: -radius };
    case 'down':
      return { x: 0, y: radius };
    case 'left':
      return { x: -radius, y: 0 };
    case 'right':
      return { x: radius, y: 0 };
    default:
      return { x: 0, y: 0 };
  }
}
