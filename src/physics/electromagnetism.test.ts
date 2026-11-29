import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyAxisDirection,
  computeCorkscrewPhysics,
  computeFieldsLorentzPhysics,
  computeFlemingLeftPhysics,
  computeFlemingRightPhysics,
  crossVec3,
} from './electromagnetism';

test('crossVec3 follows right-handed Three.js basis', () => {
  const x = { x: 1, y: 0, z: 0 };
  const y = { x: 0, y: 1, z: 0 };
  const z = { x: 0, y: 0, z: 1 };

  assert.deepEqual(crossVec3(x, y), { x: 0, y: 0, z: 1 });
  assert.deepEqual(crossVec3(y, z), { x: 1, y: 0, z: 0 });
  assert.deepEqual(crossVec3(z, x), { x: 0, y: 1, z: 0 });
});

test('Maxwell corkscrew rule reverses B when current reverses', () => {
  const up = computeCorkscrewPhysics(1, 5);
  assert.equal(up.bDirectionId, 'CCW_TOP');
  assert.equal(up.angularSign, 1);
  // At +X, I(+Y) x (+X) = -Z
  assert.equal(classifyAxisDirection(up.bAtPlusX), '-Z');

  const down = computeCorkscrewPhysics(-1, 5);
  assert.equal(down.bDirectionId, 'CW_TOP');
  assert.equal(down.angularSign, -1);
  // At +X, I(-Y) x (+X) = +Z
  assert.equal(classifyAxisDirection(down.bAtPlusX), '+Z');
});

test('Fleming right-hand rule (Generator): induced current follows v x B', () => {
  // B = +X (N-left), v = +Y (up) => v x B = (+Y) x (+X) = -Z (into screen)
  const r1 = computeFlemingRightPhysics('N-left', 'up');
  assert.equal(r1.inducedDirId, '-Z');

  // B = +X (N-left), v = -Y (down) => (-Y) x (+X) = +Z (out of screen)
  const r2 = computeFlemingRightPhysics('N-left', 'down');
  assert.equal(r2.inducedDirId, '+Z');

  // Flip poles: B = -X (N-right), v = +Y (up) => (+Y) x (-X) = +Z (out of screen)
  const r3 = computeFlemingRightPhysics('N-right', 'up');
  assert.equal(r3.inducedDirId, '+Z');
});

test('Fleming left-hand rule (Motor): magnetic force follows I x B', () => {
  // B = +X (N-left), I = +Z (out) => (+Z) x (+X) = +Y (up)
  const l1 = computeFlemingLeftPhysics('N-left', '+z', 6);
  assert.equal(l1.forceDirId, '+Y');

  // B = +X (N-left), I = -Z (into screen) => (-Z) x (+X) = -Y (down)
  const l2 = computeFlemingLeftPhysics('N-left', '-z', 6);
  assert.equal(l2.forceDirId, '-Y');

  // Flip poles: B = -X (N-right), I = +Z (out) => (+Z) x (-X) = -Y (down)
  const l3 = computeFlemingLeftPhysics('N-right', '+z', 6);
  assert.equal(l3.forceDirId, '-Y');
});

test('Electric force F = qE aligns with E for +q and opposes E for -q', () => {
  const posCharge = computeFieldsLorentzPhysics({
    subMode: 'electric',
    platePolarity: 'pos-left',
    poleConfig: 'N-left',
    chargeSign: 1,
    fieldStrength: 5,
    velocityAzimuthDeg: 0,
    velocityElevationDeg: 0,
    particleSpeed: 5,
  });
  assert.equal(classifyAxisDirection(posCharge.E), '+X');
  assert.equal(posCharge.forceDirId, '+X');

  const negCharge = computeFieldsLorentzPhysics({
    subMode: 'electric',
    platePolarity: 'pos-left',
    poleConfig: 'N-left',
    chargeSign: -1,
    fieldStrength: 5,
    velocityAzimuthDeg: 0,
    velocityElevationDeg: 0,
    particleSpeed: 5,
  });
  assert.equal(negCharge.forceDirId, '-X');
});

test('Magnetic Lorentz force F = q(v x B) flips for negative charge and vanishes when parallel', () => {
  // v = +Z (az=0, el=0), B = +X (N-left) => v x B = +Y
  const pos = computeFieldsLorentzPhysics({
    subMode: 'magnetic',
    platePolarity: 'pos-left',
    poleConfig: 'N-left',
    chargeSign: 1,
    fieldStrength: 5,
    velocityAzimuthDeg: 0,
    velocityElevationDeg: 0,
    particleSpeed: 5,
  });
  assert.equal(pos.forceDirId, '+Y');

  const neg = computeFieldsLorentzPhysics({
    subMode: 'magnetic',
    platePolarity: 'pos-left',
    poleConfig: 'N-left',
    chargeSign: -1,
    fieldStrength: 5,
    velocityAzimuthDeg: 0,
    velocityElevationDeg: 0,
    particleSpeed: 5,
  });
  assert.equal(neg.forceDirId, '-Y');

  // Parallel velocity: az=90 => v = +X, B = +X => v x B = 0
  const parallel = computeFieldsLorentzPhysics({
    subMode: 'magnetic',
    platePolarity: 'pos-left',
    poleConfig: 'N-left',
    chargeSign: 1,
    fieldStrength: 5,
    velocityAzimuthDeg: 90,
    velocityElevationDeg: 0,
    particleSpeed: 5,
  });
  assert.equal(parallel.forceDirId, 'ZERO');
});
