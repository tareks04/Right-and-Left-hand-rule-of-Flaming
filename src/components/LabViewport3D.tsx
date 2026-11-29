import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  VECTOR_COLORS,
  computeCorkscrewPhysics,
  computeFieldsLorentzPhysics,
  computeFlemingLeftPhysics,
  computeFlemingRightPhysics,
} from '../physics/electromagnetism';
import {
  createArticulatedHand,
  createCorkscrewRig,
  createElectricLorentzRig,
  createMagnetRailsRig,
  createWorkbench,
  orientArticulatedHand,
  updateVectorArrow,
} from '../three/models';
import type { CameraPreset, SimulationState } from '../types/simulation';

interface LabViewport3DProps {
  simState: SimulationState;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  hideTargetSymbol: 'B' | 'I' | 'F' | null;
  onUpdateConductorOffset: (offset: number) => void;
  onUpdateVelocityAngles: (azimuthDeg: number, elevationDeg: number) => void;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  isometric: { pos: [5.4, 3.8, 6.2], target: [0, 0.1, 0] },
  top: { pos: [0.01, 8.2, 0.25], target: [0, 0.1, 0] },
  front: { pos: [0, 1.3, 8.0], target: [0, 0.1, 0] },
  side: { pos: [8.0, 1.8, 0.01], target: [0, 0.1, 0] },
};

// Reusable scratch math objects (zero GC in render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _vecD = new THREE.Vector3();
const _vecE = new THREE.Vector3();
const _origin = new THREE.Vector3();
const _handPos = new THREE.Vector3();
const _dragPlane = new THREE.Plane();
const _rayPoint = new THREE.Vector3();
const _pointer = new THREE.Vector2();

export function LabViewport3D({
  simState,
  cameraPreset,
  cameraTrigger,
  hideTargetSymbol,
  onUpdateConductorOffset,
  onUpdateVelocityAngles,
}: LabViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef(simState);
  stateRef.current = simState;

  const hideTargetRef = useRef(hideTargetSymbol);
  hideTargetRef.current = hideTargetSymbol;

  const callbacksRef = useRef({ onUpdateConductorOffset, onUpdateVelocityAngles });
  callbacksRef.current = { onUpdateConductorOffset, onUpdateVelocityAngles };

  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.isometric.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.isometric.target),
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    cameraGoalRef.current.pos.set(...preset.pos);
    cameraGoalRef.current.target.set(...preset.target);
    cameraGoalRef.current.active = true;
  }, [cameraPreset, cameraTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e1729);
    scene.fog = new THREE.FogExp2(0x0e1729, 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.isometric.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'em-lab-canvas');

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Studio IBL environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-Point Studio Lighting with warm/cool contrast
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.68);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.85);
    keyLight.position.set(6, 9, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-6, 4, -6);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Build all laboratory rigs once
    const workbench = createWorkbench(maxAnisotropy);
    scene.add(workbench);

    const corkscrewRig = createCorkscrewRig(maxAnisotropy);
    scene.add(corkscrewRig.group);

    const magnetRig = createMagnetRailsRig(maxAnisotropy);
    scene.add(magnetRig.group);

    const electricRig = createElectricLorentzRig(maxAnisotropy);
    scene.add(electricRig.group);

    const rightHand = createArticulatedHand('right');
    const leftHand = createArticulatedHand('left');
    scene.add(rightHand.group, leftHand.group);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3.6;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.1, 0);
    controls.addEventListener('start', () => {
      cameraGoalRef.current.active = false;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster for 3D dragging of conducting rod & velocity handle
    const raycaster = new THREE.Raycaster();
    let draggingKind: 'conductor' | 'velocity' | null = null;
    const draggables: THREE.Object3D[] = [magnetRig.rodDragProxy, electricRig.velocityHandle];

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      updatePointer(ev);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(draggables, false);
      const activeHit = hits.find((h) => {
        const obj = h.object;
        let cur: THREE.Object3D | null = obj;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return true;
      });
      if (!activeHit) return;

      const kind = activeHit.object.userData.draggable as 'conductor' | 'velocity' | undefined;
      if (!kind) return;

      draggingKind = kind;
      controls.enabled = false;
      cameraGoalRef.current.active = false;
      renderer.domElement.style.cursor = 'grabbing';

      if (kind === 'conductor') {
        _vecA.copy(camera.position).sub(magnetRig.rodGroup.position).normalize();
        _dragPlane.setFromNormalAndCoplanarPoint(_vecA, magnetRig.rodGroup.position);
      } else {
        _vecA.copy(camera.position).sub(electricRig.particleGroup.position).normalize();
        _dragPlane.setFromNormalAndCoplanarPoint(_vecA, electricRig.particleGroup.position);
      }
      renderer.domElement.setPointerCapture(ev.pointerId);
    };

    const onPointerMove = (ev: PointerEvent) => {
      updatePointer(ev);
      raycaster.setFromCamera(_pointer, camera);

      if (draggingKind) {
        if (raycaster.ray.intersectPlane(_dragPlane, _rayPoint)) {
          const st = stateRef.current;
          if (draggingKind === 'conductor') {
            if (st.module === 'fleming-right') {
              const axisIsZ = st.genMotionDir === 'out' || st.genMotionDir === 'in';
              const val = axisIsZ ? _rayPoint.z : _rayPoint.y - 0.25;
              callbacksRef.current.onUpdateConductorOffset(THREE.MathUtils.clamp(val, -1.1, 1.1));
            } else if (st.module === 'fleming-left') {
              const val = _rayPoint.y - 0.25;
              callbacksRef.current.onUpdateConductorOffset(THREE.MathUtils.clamp(val, -1.1, 1.1));
            }
          } else if (draggingKind === 'velocity') {
            _vecB.copy(_rayPoint).sub(electricRig.particleGroup.position);
            if (_vecB.lengthSq() > 0.04) {
              _vecB.normalize();
              const elDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(_vecB.y, -0.98, 0.98)));
              const azDeg = THREE.MathUtils.radToDeg(Math.atan2(_vecB.x, _vecB.z));
              callbacksRef.current.onUpdateVelocityAngles(Math.round(azDeg), Math.round(elDeg));
            }
          }
        }
        return;
      }

      // Hover cursor affordance
      const hits = raycaster.intersectObjects(draggables, false);
      const hasVisibleHit = hits.some((h) => {
        let cur: THREE.Object3D | null = h.object;
        while (cur) {
          if (!cur.visible) return false;
          cur = cur.parent;
        }
        return true;
      });
      renderer.domElement.style.cursor = hasVisibleHit ? 'grab' : 'default';
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (!draggingKind) return;
      draggingKind = null;
      controls.enabled = true;
      renderer.domElement.style.cursor = 'default';
      if (renderer.domElement.hasPointerCapture(ev.pointerId)) {
        renderer.domElement.releasePointerCapture(ev.pointerId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for crisp layout transitions when panel collapses/expands
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation state accumulators
    let simTime = 0;
    let screwPhase = 0;
    let rodAnimOffset = 0;
    let particlePhase = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const updateScene = (dt: number) => {
      const st = stateRef.current;
      const hiddenSym = hideTargetRef.current;
      if (st.playing) {
        simTime += dt;
      }

      // Smoothly damp camera preset transitions
      if (cameraGoalRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraGoalRef.current.pos.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraGoalRef.current.pos.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraGoalRef.current.pos.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, cameraGoalRef.current.target.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, cameraGoalRef.current.target.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, cameraGoalRef.current.target.z, 7, dt);
        if (camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03) {
          cameraGoalRef.current.active = false;
        }
      }
      controls.update();

      // Toggle rig visibility cleanly by module
      corkscrewRig.group.visible = st.module === 'corkscrew';
      magnetRig.group.visible =
        st.module === 'fleming-right' ||
        st.module === 'fleming-left' ||
        (st.module === 'fields-lorentz' && st.fieldSubMode === 'magnetic');
      magnetRig.railsGroup.visible =
        st.module === 'fleming-right' || st.module === 'fleming-left';
      electricRig.group.visible = st.module === 'fields-lorentz';

      rightHand.group.visible = false;
      leftHand.group.visible = false;

      // ---- MODULE A: MAXWELL'S CORKSCREW ----
      if (st.module === 'corkscrew') {
        const phys = computeCorkscrewPhysics(st.wireCurrentDir, st.wireCurrentMag);
        const speedScale = 0.6 + st.wireCurrentMag * 0.16;

        // Current arrow beside the wire
        _origin.set(0.45, st.wireCurrentDir > 0 ? -0.75 : 1.15, 0);
        _vecA.set(0, st.wireCurrentDir, 0);
        updateVectorArrow(corkscrewRig.currentArrow, _origin, _vecA, 1.45 + st.wireCurrentMag * 0.05);

        // Animated charge beads along wire
        corkscrewRig.currentBeads.forEach((bead, i) => {
          const frac = ((i / corkscrewRig.currentBeads.length) + simTime * 0.38 * st.wireCurrentDir * speedScale + 10) % 1;
          bead.position.set(0, -1.45 + frac * 3.3, 0);
          bead.scale.setScalar(0.85 + st.wireCurrentMag * 0.035);
        });

        // Corkscrew rotation & axial advance along I
        if (st.playing && hiddenSym !== 'B') {
          screwPhase += dt * speedScale * 0.45;
        }
        const cycle = (screwPhase % 1) - 0.5; // -0.5 to +0.5
        corkscrewRig.corkscrewGroup.position.y = 0.15 + cycle * 0.9 * st.wireCurrentDir;
        // Orient screw tip along current direction (+Y or -Y) and spin right-handedly
        corkscrewRig.corkscrewGroup.rotation.order = 'YXZ';
        if (st.wireCurrentDir > 0) {
          corkscrewRig.corkscrewGroup.rotation.x = 0;
          corkscrewRig.corkscrewGroup.rotation.y = screwPhase * Math.PI * 2;
        } else {
          // Flip corkscrew upside down first (R_x(PI)), then rotate clockwise from top (-phi) around world Y
          corkscrewRig.corkscrewGroup.rotation.x = Math.PI;
          corkscrewRig.corkscrewGroup.rotation.y = -screwPhase * Math.PI * 2;
        }

        // Circular B-field rings & tangent arrows
        const bHidden = hiddenSym === 'B';
        corkscrewRig.bBadge.material = bHidden
          ? corkscrewRig.bBadgeHidden
          : corkscrewRig.bBadgeNormal;

        corkscrewRig.ringArrows.forEach((item) => {
          const angle = item.phase + (bHidden ? 0 : simTime * 0.9 * phys.angularSign * speedScale);
          item.holder.rotation.y = angle;
          // At angle=0, arrow is at +X.
          // When angularSign=+1 (+Y current), B at +X points -Z (which cone rotation.x=-PI/2 gives!).
          // When angularSign=-1 (-Y current), B at +X points +Z (flip arrow.rotation.y = PI).
          item.arrow.rotation.y = phys.angularSign > 0 ? 0 : Math.PI;
          item.arrow.visible = !bHidden;
        });
      }

      // ---- MAGNET POLES UPDATE (shared by B, C, and D-magnetic) ----
      if (magnetRig.group.visible) {
        const nLeft = st.poleConfig === 'N-left';
        magnetRig.leftPoleMesh.material = nLeft ? magnetRig.nMat : magnetRig.sMat;
        magnetRig.rightPoleMesh.material = nLeft ? magnetRig.sMat : magnetRig.nMat;
        (magnetRig.leftFace.material as THREE.MeshStandardMaterial).map = nLeft
          ? magnetRig.nTex
          : magnetRig.sTex;
        (magnetRig.rightFace.material as THREE.MeshStandardMaterial).map = nLeft
          ? magnetRig.sTex
          : magnetRig.nTex;
        (magnetRig.leftFace.material as THREE.MeshStandardMaterial).needsUpdate = true;
        (magnetRig.rightFace.material as THREE.MeshStandardMaterial).needsUpdate = true;

        const bDirX = nLeft ? 1 : -1;
        magnetRig.bFieldArrows.forEach((arr) => {
          const off = arr.group.userData.offset as THREE.Vector3;
          _origin.set(nLeft ? -1.75 : 1.75, off.y, off.z);
          _vecA.set(bDirX, 0, 0);
          updateVectorArrow(arr, _origin, _vecA, 3.5, { headLength: 0.22 });
        });
      }

      // ---- MODULE B: FLEMING'S RIGHT-HAND RULE (GENERATOR) ----
      if (st.module === 'fleming-right') {
        magnetRig.rodGroup.visible = true;
        const phys = computeFlemingRightPhysics(st.poleConfig, st.genMotionDir);

        // Oscillate or reflect user-dragged conductor offset
        const motionWave =
          draggingKind === 'conductor' || !st.playing
            ? st.conductorOffset
            : st.conductorOffset * 0.35 + Math.sin(simTime * 1.9) * 0.55;

        const isZMotion = st.genMotionDir === 'out' || st.genMotionDir === 'in';
        if (isZMotion) {
          magnetRig.rodGroup.position.set(0, 0.25, motionWave);
        } else {
          magnetRig.rodGroup.position.set(0, 0.25 + motionWave, 0);
        }
        magnetRig.rodGroup.rotation.set(0, 0, 0);

        const rodPos = magnetRig.rodGroup.position;
        _vecA.set(phys.v.x, phys.v.y, phys.v.z);
        _vecB.set(phys.B.x, phys.B.y, phys.B.z);
        _vecC.set(phys.I.x, phys.I.y, phys.I.z);

        updateVectorArrow(magnetRig.arrowV, rodPos, _vecA, 1.45);
        _origin.set(rodPos.x - phys.B.x * 0.8, rodPos.y + 0.15, rodPos.z);
        updateVectorArrow(magnetRig.arrowB, _origin, _vecB, 1.6);
        updateVectorArrow(magnetRig.arrowI, rodPos, _vecC, 1.55, {
          hidden: hideTargetRef.current === 'I',
        });
        magnetRig.arrowF.group.visible = false;

        // Induced current beads moving along rod (Z-axis)
        magnetRig.rodBeads.forEach((b, idx) => {
          const showBeads = hideTargetRef.current !== 'I' && Math.abs(phys.I.z) > 0.1;
          b.visible = showBeads;
          if (showBeads) {
            const sign = Math.sign(phys.I.z);
            const frac = ((idx / magnetRig.rodBeads.length) + simTime * 0.5 * sign + 10) % 1;
            b.position.set(0, 0, -1.3 + frac * 2.6);
          }
        });

        // Articulated 3D Right Hand aligned with (v, B, I)
        if (st.showHandGuide && hideTargetRef.current === null) {
          _handPos.set(0, 1.65, -2.05);
          orientArticulatedHand(rightHand, _handPos, _vecA, _vecB, _vecC, {
            thumb: VECTOR_COLORS.v,
            fore: VECTOR_COLORS.B,
            middle: VECTOR_COLORS.I,
          });
        }
      }

      // ---- MODULE C: FLEMING'S LEFT-HAND RULE (MOTOR) ----
      if (st.module === 'fleming-left') {
        magnetRig.rodGroup.visible = true;
        const phys = computeFlemingLeftPhysics(
          st.poleConfig,
          st.motorCurrentDir,
          st.conductorCurrentMag
        );

        // Rotate rod if current is vertical vs along Z
        const currentAlongY = st.motorCurrentDir === '+y' || st.motorCurrentDir === '-y';
        magnetRig.rodGroup.rotation.set(currentAlongY ? Math.PI / 2 : 0, 0, 0);

        // Animate rod moving in predicted force direction F!
        if (draggingKind === 'conductor') {
          rodAnimOffset = st.conductorOffset;
        } else if (st.playing && hideTargetRef.current !== 'F') {
          const speed = 0.45 + st.conductorCurrentMag * 0.12;
          rodAnimOffset = ((simTime * speed) % 1.8) - 0.9;
        } else {
          rodAnimOffset = st.conductorOffset;
        }

        magnetRig.rodGroup.position.set(
          phys.F.x * rodAnimOffset * 0.85,
          0.25 + phys.F.y * rodAnimOffset * 0.85,
          phys.F.z * rodAnimOffset * 0.85
        );

        const rodPos = magnetRig.rodGroup.position;
        _vecA.set(phys.F.x, phys.F.y, phys.F.z);
        _vecB.set(phys.B.x, phys.B.y, phys.B.z);
        _vecC.set(phys.I.x, phys.I.y, phys.I.z);

        updateVectorArrow(magnetRig.arrowF, rodPos, _vecA, 1.3 + st.conductorCurrentMag * 0.06, {
          hidden: hideTargetRef.current === 'F',
        });
        _origin.set(rodPos.x - phys.B.x * 0.8, rodPos.y + 0.15, rodPos.z);
        updateVectorArrow(magnetRig.arrowB, _origin, _vecB, 1.6);
        updateVectorArrow(magnetRig.arrowI, rodPos, _vecC, 1.45);
        magnetRig.arrowV.group.visible = false;

        // Current beads flowing through the rod along local Z (which maps to Y when rod rotated)
        const dirSign =
          st.motorCurrentDir === '+z' || st.motorCurrentDir === '-y' ? 1 : -1;
        magnetRig.rodBeads.forEach((b, idx) => {
          b.visible = true;
          const speed = 0.35 + st.conductorCurrentMag * 0.08;
          const frac = ((idx / magnetRig.rodBeads.length) + simTime * speed * dirSign + 10) % 1;
          b.position.set(0, 0, -1.3 + frac * 2.6);
        });

        // Articulated 3D Left Hand aligned with (F, B, I)
        if (st.showHandGuide && hideTargetRef.current === null) {
          _handPos.set(0, 1.65, -2.05);
          orientArticulatedHand(leftHand, _handPos, _vecA, _vecB, _vecC, {
            thumb: VECTOR_COLORS.F,
            fore: VECTOR_COLORS.B,
            middle: VECTOR_COLORS.I,
          });
        }
      }

      // ---- MODULE D: ELECTRIC FIELD (F=qE) & MAGNETIC LORENTZ FORCE (F=q(v x B)) ----
      if (st.module === 'fields-lorentz') {
        const phys = computeFieldsLorentzPhysics({
          subMode: st.fieldSubMode,
          platePolarity: st.platePolarity,
          poleConfig: st.poleConfig,
          chargeSign: st.chargeSign,
          fieldStrength: st.fieldStrength,
          velocityAzimuthDeg: st.velocityAzimuthDeg,
          velocityElevationDeg: st.velocityElevationDeg,
          particleSpeed: st.particleSpeed,
        });

        // Update particle sphere appearance (+q rose vs -q sky-blue)
        const pMat = electricRig.particleSphere.material as THREE.MeshStandardMaterial;
        if (st.chargeSign > 0) {
          pMat.color.set(0xf43f5e);
          pMat.emissive.set(0xe11d48);
          electricRig.particleBadge.material.map = electricRig.posParticleTex;
        } else {
          pMat.color.set(0x3b82f6);
          pMat.emissive.set(0x2563eb);
          electricRig.particleBadge.material.map = electricRig.negParticleTex;
        }
        electricRig.particleBadge.material.needsUpdate = true;

        if (st.fieldSubMode === 'electric') {
          electricRig.platesGroup.visible = true;
          electricRig.velocityHandle.visible = false;
          electricRig.arrowV.group.visible = false;
          electricRig.arrowB.group.visible = false;
          electricRig.trailLine.visible = false;
          magnetRig.rodGroup.visible = false;

          const posLeft = st.platePolarity === 'pos-left';
          electricRig.leftPlate.material = posLeft ? electricRig.posPlateMat : electricRig.negPlateMat;
          electricRig.rightPlate.material = posLeft ? electricRig.negPlateMat : electricRig.posPlateMat;
          (electricRig.leftPlateBadge.material as THREE.MeshStandardMaterial).map = posLeft
            ? electricRig.posTex
            : electricRig.negTex;
          (electricRig.rightPlateBadge.material as THREE.MeshStandardMaterial).map = posLeft
            ? electricRig.negTex
            : electricRig.posTex;
          (electricRig.leftPlateBadge.material as THREE.MeshStandardMaterial).needsUpdate = true;
          (electricRig.rightPlateBadge.material as THREE.MeshStandardMaterial).needsUpdate = true;

          // Uniform E-field arrows from + to -
          _vecA.set(phys.E.x, phys.E.y, phys.E.z);
          electricRig.eFieldArrows.forEach((arr) => {
            const off = arr.group.userData.offset as THREE.Vector3;
            _origin.set(posLeft ? -2.25 : 2.25, off.y, off.z);
            updateVectorArrow(arr, _origin, _vecA, 4.5, { headLength: 0.24 });
          });

          // Particle accelerates cleanly along F_E = qE
          if (st.playing && hideTargetRef.current !== 'F') {
            particlePhase = (particlePhase + dt * (0.28 + st.fieldStrength * 0.05)) % 1;
          } else if (hideTargetRef.current === 'F') {
            particlePhase = 0.5;
          }
          const travel = (particlePhase - 0.5) * 3.0; // -1.5 to +1.5
          electricRig.particleGroup.position.set(phys.F.x * travel, 0.25, 0);

          const pPos = electricRig.particleGroup.position;
          _vecB.set(phys.F.x, phys.F.y, phys.F.z);
          _origin.set(pPos.x, pPos.y + 0.42, pPos.z);
          updateVectorArrow(electricRig.arrowE, _origin, _vecA, 1.25);
          _origin.set(pPos.x, pPos.y - 0.06, pPos.z);
          updateVectorArrow(electricRig.arrowF, _origin, _vecB, 1.35 + st.fieldStrength * 0.06, {
            hidden: hideTargetRef.current === 'F',
          });
        } else {
          // Magnetic Lorentz Force: F_B = q(v x B)
          electricRig.platesGroup.visible = false;
          electricRig.arrowE.group.visible = false;
          magnetRig.rodGroup.visible = false;
          electricRig.arrowV.group.visible = false;
          magnetRig.arrowV.group.visible = false;
          magnetRig.arrowI.group.visible = false;
          magnetRig.arrowF.group.visible = false;
          magnetRig.arrowB.group.visible = false;

          electricRig.particleGroup.position.set(0, 0.25, 0);
          const pPos = electricRig.particleGroup.position;

          _vecA.set(phys.v.x, phys.v.y, phys.v.z);
          _vecB.set(phys.B.x, phys.B.y, phys.B.z);
          _vecC.set(phys.F.x, phys.F.y, phys.F.z);

          const vLen = 1.3 + st.particleSpeed * 0.05;
          updateVectorArrow(electricRig.arrowV, pPos, _vecA, vLen);
          updateVectorArrow(electricRig.arrowB, _origin.set(-phys.B.x * 0.85, 0.25, 0), _vecB, 1.7);
          updateVectorArrow(electricRig.arrowF, pPos, _vecC, 1.5, {
            hidden: hideTargetRef.current === 'F',
          });

          // Draggable green velocity handle at tip of v arrow
          electricRig.velocityHandle.visible = true;
          electricRig.velocityHandle.position.copy(pPos).addScaledVector(_vecA, vLen + 0.08);

          // Curved Lorentz deflection trajectory preview
          const trailAttr = electricRig.trailLine.geometry.getAttribute('position') as THREE.BufferAttribute;
          const curveGain = _vecC.length() > 0.1 && hideTargetRef.current !== 'F' ? 0.55 : 0;
          for (let i = 0; i < trailAttr.count; i++) {
            const s = (i / (trailAttr.count - 1)) * 1.45;
            _vecD
              .copy(pPos)
              .addScaledVector(_vecA, s)
              .addScaledVector(_vecC, 0.5 * curveGain * s * s);
            trailAttr.setXYZ(i, _vecD.x, _vecD.y, _vecD.z);
          }
          trailAttr.needsUpdate = true;
          electricRig.trailLine.visible = true;

          // Show right-hand cross-product helper for v x B (pointing along v x B, noting flip for -q)
          if (st.showHandGuide && hideTargetRef.current === null && phys.vCrossB && Math.hypot(phys.vCrossB.x, phys.vCrossB.y, phys.vCrossB.z) > 0.15) {
            _vecD.copy(_vecB).cross(_vecA); // B x v = -(v x B)
            const vPerp = _vecD.cross(_vecB).normalize(); // component of v perpendicular to B
            if (vPerp.lengthSq() > 0.1) {
              _vecE.set(phys.vCrossB.x, phys.vCrossB.y, phys.vCrossB.z).normalize();
              _handPos.set(0, 1.75, -2.05);
              orientArticulatedHand(rightHand, _handPos, vPerp, _vecB, _vecE, {
                thumb: VECTOR_COLORS.v,
                fore: VECTOR_COLORS.B,
                middle: VECTOR_COLORS.F,
              });
            }
          }
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      updateScene(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#0e1729] overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-slate-100 p-6 text-center">
          <div className="max-w-sm space-y-2">
            <p className="text-base font-semibold">WebGL Context Paused</p>
            <p className="text-sm text-slate-300">
              Your browser temporarily paused the 3D viewport. Reload or switch tabs to resume.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
