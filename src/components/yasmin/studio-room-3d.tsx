"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Job } from "@/lib/jobs/types";
import { withBasePath } from "@/lib/base-path";

export type RoomFormation = "arc" | "row" | "ring";

export type StudioRoom3DProps = {
  jobs: Job[];
  loading: boolean;
  formation: RoomFormation;
  onFormationChange: (formation: RoomFormation) => void;
  highlightedJobId: string | null;
  onHoverJob: (id: string | null) => void;
  onSelectJob: (job: Job) => void;
  celebrateNonce?: number;
};

type TipState = {
  job: Job;
  x: number;
  y: number;
  isSpotlight: boolean;
};

type SeatTarget = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  color: string;
  scale: number;
};

const MAX_CHAIRS = 12;
const LIVE_COLORS = ["#b8437e", "#ec9dbb", "#ff9a66"] as const;
const SPOTLIGHT_COLOR = "#dcf25a";
const DRAFT_COLOR = "#5e183c";
const HER_WHITE = "#f6f1ec";
const PODIUM_APRICOT = "#ffb48a";

const FORMATIONS: Array<{ id: RoomFormation; label: string }> = [
  { id: "arc", label: "Arc" },
  { id: "row", label: "Row" },
  { id: "ring", label: "Ring" },
];

function computeStageAnchor(formation: RoomFormation): { x: number; z: number; yaw: number } {
  if (formation === "arc") return { x: -2.45, z: -1.35, yaw: 0.92 };
  if (formation === "row") return { x: 0, z: -2.55, yaw: 0 };
  return { x: 0, z: -2.45, yaw: 0 };
}

function computeCameraTarget(formation: RoomFormation, wide: boolean): {
  from: [number, number, number];
  at: [number, number, number];
} {
  if (formation === "ring") {
    return wide
      ? { from: [0.4, 7.6, 8.2], at: [0.25, 0.2, -0.15] }
      : { from: [0.2, 9.4, 9.6], at: [0.1, 0.1, -0.15] };
  }
  if (formation === "row") {
    return wide
      ? { from: [1.6, 5.4, 9.0], at: [0, 0.35, 0.25] }
      : { from: [0.8, 6.4, 11.2], at: [0, 0.3, 0.2] };
  }
  return wide
    ? { from: [0.9, 4.9, 9.5], at: [-0.05, 0.35, -0.1] }
    : { from: [0.3, 5.8, 11.6], at: [-0.1, 0.25, 0.05] };
}

function computeSlot(
  formation: RoomFormation,
  index: number,
  activeCount: number,
  isDraft: boolean,
  draftIndex: number,
  draftTotal: number,
  isSpotlight: boolean,
): SeatTarget {
  const stage = computeStageAnchor(formation);

  if (isDraft) {
    const cols = Math.max(1, Math.min(draftTotal, 4));
    const col = draftIndex % cols;
    const row = Math.floor(draftIndex / cols);
    const spacing = 1.45;
    if (formation === "arc") {
      // Dedicated quiet alcove cleanly behind the lit arc with zero overlap.
      const x = -0.15 + (col - (cols - 1) / 2) * spacing;
      const z = -4.45 - row * 1.3;
      return { x, y: 0, z, yaw: 0.25, color: DRAFT_COLOR, scale: 0.86 };
    }
    if (formation === "ring") {
      // Place backstage drafts off to the right behind Yasmin's podium so they stay visible.
      const x = 2.65 + col * 1.35;
      const z = -3.15 - row * 1.25;
      return { x, y: 0, z, yaw: -0.35, color: DRAFT_COLOR, scale: 0.84 };
    }
    const x = (col - (cols - 1) / 2) * spacing;
    const z = 3.15 + row * 1.3;
    return { x, y: 0, z, yaw: Math.PI + 0.14, color: DRAFT_COLOR, scale: 0.86 };
  }

  const color = isSpotlight
    ? SPOTLIGHT_COLOR
    : LIVE_COLORS[(index - 1) % LIVE_COLORS.length]!;
  const scale = isSpotlight ? 1.08 : 0.96;

  if (formation === "arc") {
    const count = Math.max(1, activeCount);
    const t = count === 1 ? 0.5 : index / (count - 1);
    const angle = -0.25 + t * Math.PI * 0.68;
    const radius = count > 6 ? 3.25 + (index % 2) * 0.9 : 3.0;
    const cx = -0.65;
    const cz = -0.85;
    const x = cx + Math.sin(angle + 0.65) * radius;
    const z = cz + Math.cos(angle + 0.65) * radius;
    const yaw = Math.atan2(stage.x - x, stage.z - z);
    return { x, y: 0, z, yaw, color, scale };
  }

  if (formation === "row") {
    const perRow = activeCount <= 4 ? Math.max(1, activeCount) : Math.ceil(activeCount / 2);
    const row = Math.floor(index / perRow);
    const col = index % perRow;
    const inThisRow = row === Math.floor((activeCount - 1) / perRow)
      ? activeCount - row * perRow
      : perRow;
    const spacing = 1.48;
    const x = (col - (inThisRow - 1) / 2) * spacing + (row % 2 === 1 ? 0.18 : 0);
    const z = 0.25 + row * 1.65;
    const yaw = Math.atan2(stage.x - x, stage.z - z);
    return { x, y: 0, z, yaw, color, scale };
  }

  // Ring formation includes Yasmin's chair at angle 0 (back center).
  const total = Math.max(2, activeCount + 1);
  const angle = ((index + 1) / total) * Math.PI * 2;
  const radius = total > 8 ? 3.1 : 2.55;
  const x = Math.sin(angle) * radius;
  const z = -Math.cos(angle) * radius;
  const yaw = Math.atan2(-x, -z);
  return { x, y: 0, z, yaw, color, scale };
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function StudioRoom3D({
  jobs,
  loading,
  formation,
  onFormationChange,
  highlightedJobId,
  onHoverJob,
  onSelectJob,
  celebrateNonce = 0,
}: StudioRoom3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglState, setWebglState] = useState<"loading" | "ready" | "fallback">("loading");
  const [tip, setTip] = useState<TipState | null>(null);

  const ordered = useMemo(() => {
    const active = jobs.filter((job) => job.isActive !== false);
    const drafts = jobs.filter((job) => job.isActive === false);
    return {
      active,
      drafts,
      visible: [...active, ...drafts].slice(0, MAX_CHAIRS),
    };
  }, [jobs]);

  const propsRef = useRef({
    jobs: ordered.visible,
    activeCount: ordered.active.length,
    formation,
    highlightedJobId,
    onHoverJob,
    onSelectJob,
    celebrateNonce,
  });

  useEffect(() => {
    propsRef.current = {
      jobs: ordered.visible,
      activeCount: ordered.active.length,
      formation,
      highlightedJobId,
      onHoverJob,
      onSelectJob,
      celebrateNonce,
    };
  }, [ordered, formation, highlightedJobId, onHoverJob, onSelectJob, celebrateNonce]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!stageEl || !canvas) return;

    let disposed = false;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let cleanupEvents: (() => void) | null = null;
    let cleanupThree: (() => void) | null = null;

    // Quick capability check before importing Three.js (avoids noisy console errors in JSDOM).
    try {
      const probe = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!probe) {
        queueMicrotask(() => {
          if (!disposed) setWebglState("fallback");
        });
        return () => {
          disposed = true;
        };
      }
    } catch {
      queueMicrotask(() => {
        if (!disposed) setWebglState("fallback");
      });
      return () => {
        disposed = true;
      };
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    Promise.all([
      import("three"),
      import("@/components/site/room/armchair"),
      import("@/components/site/room/shadows"),
    ])
      .then(([THREE, { armchair, wool }, { comparesDepth }]) => {
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = comparesDepth()
          ? THREE.PCFShadowMap
          : THREE.BasicShadowMap;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 16 / 10, 0.1, 60);

        const hemi = new THREE.HemisphereLight("#ffffff", "#c98fa8", 2.15);
        scene.add(hemi);

        const sun = new THREE.DirectionalLight("#fff3e6", 2.65);
        sun.position.set(-5.5, 10, 5.5);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.radius = 4;
        sun.shadow.normalBias = 0.03;
        Object.assign(sun.shadow.camera, {
          left: -9,
          right: 9,
          top: 9,
          bottom: -9,
          near: 1,
          far: 26,
        });
        scene.add(sun);

        const floorGeo = new THREE.PlaneGeometry(36, 36).rotateX(-Math.PI / 2);
        const floorMat = new THREE.ShadowMaterial({ color: "#23000f", opacity: 0.36 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.receiveShadow = true;
        scene.add(floor);

        const chairGeo = armchair();
        const bumpTex = wool();
        const makeChairMat = (hex: string) =>
          new THREE.MeshStandardMaterial({
            color: hex,
            roughness: 1,
            bumpMap: bumpTex,
            bumpScale: 1.5,
          });

        // Yasmin's white armchair on the matte apricot stage riser.
        const stageGroup = new THREE.Group();
        const podiumGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.24, 64);
        const podiumMat = new THREE.MeshStandardMaterial({
          color: PODIUM_APRICOT,
          roughness: 1,
        });
        const podium = new THREE.Mesh(podiumGeo, podiumMat);
        podium.position.y = 0.12;
        podium.receiveShadow = true;
        podium.castShadow = true;

        const herMat = makeChairMat(HER_WHITE);
        const herChair = new THREE.Mesh(chairGeo, herMat);
        herChair.position.y = 0.24;
        herChair.scale.setScalar(1.06);
        herChair.castShadow = true;
        herChair.receiveShadow = true;

        stageGroup.add(podium, herChair);
        const initialStage = computeStageAnchor(propsRef.current.formation);
        stageGroup.position.set(initialStage.x, 0, initialStage.z);
        stageGroup.rotation.y = initialStage.yaw;
        scene.add(stageGroup);

        // Quiet placeholder citron chair shown when zero active roles exist.
        const quietMat = makeChairMat(SPOTLIGHT_COLOR);
        const quietChair = new THREE.Mesh(chairGeo, quietMat);
        quietChair.castShadow = true;
        quietChair.receiveShadow = true;
        quietChair.visible = false;
        scene.add(quietChair);

        // Pool of up to MAX_CHAIRS individual armchair meshes for raycasting + smooth motion.
        type ChairNode = {
          mesh: import("three").Mesh;
          mat: import("three").MeshStandardMaterial;
          jobId: string | null;
          dropOffset: number;
          dropVel: number;
          yawOffset: number;
          targetColor: import("three").Color;
        };

        const pool: ChairNode[] = Array.from({ length: MAX_CHAIRS }, () => {
          const mat = makeChairMat(LIVE_COLORS[0]);
          const mesh = new THREE.Mesh(chairGeo, mat);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.visible = false;
          scene.add(mesh);
          return {
            mesh,
            mat,
            jobId: null,
            dropOffset: 0,
            dropVel: 0,
            yawOffset: 0,
            targetColor: new THREE.Color(LIVE_COLORS[0]),
          };
        });

        const pointerNdc = new THREE.Vector2(-10, -10);
        const raycaster = new THREE.Raycaster();
        const pointerParallax = { x: 0, y: 0 };
        const camFrom = new THREE.Vector3();
        const camAt = new THREE.Vector3();
        const projected = new THREE.Vector3();

        let width = Math.max(1, stageEl.clientWidth);
        let height = Math.max(1, stageEl.clientHeight);
        let hoveredId: string | null = null;
        let lastCelebrate = propsRef.current.celebrateNonce;
        let lastTipKey = "";
        let lastTime = performance.now();

        const initCam = computeCameraTarget(propsRef.current.formation, width >= 540);
        camera.aspect = width / height;
        camera.position.set(...initCam.from);
        camera.lookAt(...initCam.at);
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        camAt.set(...initCam.at);

        const resize = () => {
          width = Math.max(1, stageEl.clientWidth);
          height = Math.max(1, stageEl.clientHeight);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
        };

        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(stageEl);

        const updatePointer = (event: PointerEvent) => {
          const rect = canvas.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          pointerParallax.x = pointerNdc.x * 0.42;
          pointerParallax.y = pointerNdc.y * 0.16;
        };

        const handlePointerLeave = () => {
          pointerNdc.set(-10, -10);
          pointerParallax.x = 0;
          pointerParallax.y = 0;
          if (hoveredId !== null) {
            hoveredId = null;
            canvas.style.cursor = "default";
            propsRef.current.onHoverJob(null);
          }
          if (lastTipKey) {
            lastTipKey = "";
            setTip(null);
          }
        };

        const handleClick = () => {
          if (!hoveredId) return;
          const job = propsRef.current.jobs.find((item) => item.id === hoveredId);
          if (job) propsRef.current.onSelectJob(job);
        };

        canvas.addEventListener("pointermove", updatePointer);
        canvas.addEventListener("pointerleave", handlePointerLeave);
        canvas.addEventListener("click", handleClick);

        cleanupEvents = () => {
          canvas.removeEventListener("pointermove", updatePointer);
          canvas.removeEventListener("pointerleave", handlePointerLeave);
          canvas.removeEventListener("click", handleClick);
        };

        cleanupThree = () => {
          floorGeo.dispose();
          floorMat.dispose();
          podiumGeo.dispose();
          podiumMat.dispose();
          chairGeo.dispose();
          bumpTex.dispose();
          herMat.dispose();
          quietMat.dispose();
          for (const node of pool) node.mat.dispose();
          renderer.dispose();
        };

        const animate = (now: number) => {
          if (disposed) return;
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;

          const {
            jobs: visibleJobs,
            activeCount,
            formation: currentFormation,
            highlightedJobId: extHighlight,
            celebrateNonce: currentCelebrate,
          } = propsRef.current;

          const alpha = prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt);
          const camAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-4 * dt);

          // Trigger a drop-in bounce on celebration.
          if (currentCelebrate !== lastCelebrate) {
            lastCelebrate = currentCelebrate;
            if (!prefersReducedMotion) {
              for (let i = 0; i < visibleJobs.length; i++) {
                const node = pool[i]!;
                if (i === 0 && activeCount > 0) {
                  node.dropOffset = 2.6;
                  node.dropVel = 0;
                  node.yawOffset = -0.5;
                } else {
                  node.yawOffset = (i % 2 === 0 ? 1 : -1) * 0.22;
                }
              }
            }
          }

          // Stage anchor (Yasmin's white chair + apricot podium).
          const stageAnchor = computeStageAnchor(currentFormation);
          stageGroup.position.x += (stageAnchor.x - stageGroup.position.x) * alpha;
          stageGroup.position.z += (stageAnchor.z - stageGroup.position.z) * alpha;
          stageGroup.rotation.y = lerpAngle(stageGroup.rotation.y, stageAnchor.yaw, alpha);

          // Camera positioning with subtle parallax.
          const camTarget = computeCameraTarget(currentFormation, width >= 540);
          const swayX = prefersReducedMotion ? 0 : Math.sin(now * 0.00045) * 0.14;
          camFrom.set(
            camTarget.from[0] + pointerParallax.x + swayX,
            camTarget.from[1] + pointerParallax.y,
            camTarget.from[2],
          );
          camera.position.lerp(camFrom, camAlpha);
          camAt.lerp(
            new THREE.Vector3(camTarget.at[0], camTarget.at[1], camTarget.at[2]),
            camAlpha,
          );
          camera.lookAt(camAt);

          // Raycast against visible job chairs.
          const activeMeshes: import("three").Object3D[] = [];
          for (let i = 0; i < visibleJobs.length; i++) {
            activeMeshes.push(pool[i]!.mesh);
          }

          let nextHoveredId: string | null = null;
          if (pointerNdc.x > -2 && activeMeshes.length > 0) {
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(activeMeshes, false);
            if (hits.length > 0) {
              const hitMesh = hits[0]!.object;
              const node = pool.find((item) => item.mesh === hitMesh);
              if (node?.jobId) nextHoveredId = node.jobId;
            }
          }

          if (nextHoveredId !== hoveredId) {
            hoveredId = nextHoveredId;
            canvas.style.cursor = hoveredId ? "pointer" : "default";
            propsRef.current.onHoverJob(hoveredId);
          }

          // Quiet placeholder citron chair when zero active roles exist.
          const showQuiet = activeCount === 0;
          if (showQuiet) {
            const quietPos =
              currentFormation === "arc"
                ? { x: 1.55, z: 0.75, yaw: Math.atan2(stageAnchor.x - 1.55, stageAnchor.z - 0.75) }
                : currentFormation === "row"
                  ? { x: 0, z: 1.15, yaw: Math.PI }
                  : { x: 0, z: 1.85, yaw: Math.PI };
            quietChair.visible = true;
            quietChair.position.x += (quietPos.x - quietChair.position.x) * alpha;
            quietChair.position.z += (quietPos.z - quietChair.position.z) * alpha;
            quietChair.rotation.y = lerpAngle(quietChair.rotation.y, quietPos.yaw, alpha);
          } else {
            quietChair.visible = false;
          }

          const draftTotal = Math.max(0, visibleJobs.length - activeCount);
          const hotId = hoveredId || extHighlight;
          let hotJob: Job | null = null;
          let hotMesh: import("three").Mesh | null = null;
          let hotIsSpotlight = false;

          for (let i = 0; i < MAX_CHAIRS; i++) {
            const node = pool[i]!;
            const job = visibleJobs[i];
            if (!job) {
              node.mesh.visible = false;
              node.jobId = null;
              continue;
            }

            const isNew = !node.mesh.visible || node.jobId !== job.id;
            node.jobId = job.id;
            node.mesh.visible = true;

            const isDraft = job.isActive === false;
            const isSpotlight = !isDraft && i === 0;
            const draftIndex = isDraft ? i - activeCount : 0;
            const slot = computeSlot(
              currentFormation,
              i,
              activeCount,
              isDraft,
              draftIndex,
              draftTotal,
              isSpotlight,
            );

            // Spring-like drop decay after celebration trigger.
            if (node.dropOffset > 0.005 || Math.abs(node.dropVel) > 0.01) {
              const k = 120;
              const damp = 11;
              const accel = -k * node.dropOffset - damp * node.dropVel;
              node.dropVel += accel * dt;
              node.dropOffset += node.dropVel * dt;
              if (node.dropOffset < 0) {
                node.dropOffset = 0;
                node.dropVel = Math.abs(node.dropVel) * 0.25;
              }
            } else {
              node.dropOffset = 0;
              node.dropVel = 0;
            }

            node.yawOffset *= Math.exp(-5 * dt);

            const isHot = hotId === job.id;
            const liftY = isHot ? 0.42 : 0;
            const targetScale = isHot ? slot.scale * 1.09 : slot.scale;
            const targetYaw = slot.yaw + node.yawOffset + (isHot ? 0.2 : 0);

            if (isNew) {
              node.mesh.position.set(slot.x, prefersReducedMotion ? slot.y : 0.45, slot.z);
              node.mesh.rotation.y = slot.yaw;
              node.mesh.scale.setScalar(slot.scale);
              node.mat.color.set(slot.color);
            } else {
              node.mesh.position.x += (slot.x - node.mesh.position.x) * alpha;
              node.mesh.position.y +=
                (slot.y + liftY + node.dropOffset - node.mesh.position.y) *
                (node.dropOffset > 0 ? 1 : alpha);
              node.mesh.position.z += (slot.z - node.mesh.position.z) * alpha;
              node.mesh.rotation.y = lerpAngle(node.mesh.rotation.y, targetYaw, alpha);
              const nextScale = node.mesh.scale.x + (targetScale - node.mesh.scale.x) * alpha;
              node.mesh.scale.setScalar(nextScale);
              node.targetColor.set(slot.color);
              node.mat.color.lerp(node.targetColor, alpha);
            }

            if (isHot) {
              hotJob = job;
              hotMesh = node.mesh;
              hotIsSpotlight = isSpotlight;
            }
          }

          renderer.render(scene, camera);

          if (hotJob && hotMesh) {
            projected.set(
              hotMesh.position.x,
              hotMesh.position.y + 1.05,
              hotMesh.position.z,
            );
            projected.project(camera);
            const rawX = (projected.x * 0.5 + 0.5) * width;
            const rawY = (-projected.y * 0.5 + 0.5) * height;
            const clampedX = Math.max(96, Math.min(width - 96, rawX));
            const clampedY = Math.max(58, Math.min(height - 46, rawY));
            const key = `${hotJob.id}:${Math.round(clampedX)}:${Math.round(clampedY)}`;
            if (key !== lastTipKey) {
              lastTipKey = key;
              setTip({
                job: hotJob,
                x: clampedX,
                y: clampedY,
                isSpotlight: hotIsSpotlight,
              });
            }
          } else if (lastTipKey) {
            lastTipKey = "";
            setTip(null);
          }

          rafId = window.requestAnimationFrame(animate);
        };

        setWebglState("ready");
        rafId = window.requestAnimationFrame(animate);
      })
      .catch(() => {
        if (!disposed) setWebglState("fallback");
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      cleanupEvents?.();
      cleanupThree?.();
    };
  }, []);

  const showFallback = webglState === "fallback";

  return (
    <div
      ref={stageRef}
      className="ys-room-stage"
      data-webgl-state={webglState}
      aria-label="Interactive 3D seating room"
    >
      <canvas ref={canvasRef} className="ys-room-canvas" />

      {/* Clean non-WebGL fallback using Yasmin's real armchair imagery */}
      {showFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-5 py-8 text-center">
          <div className="flex items-end justify-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withBasePath("/assets/yasmin/seats/hers.webp")}
              alt="Yasmin's white armchair"
              width={900}
              height={520}
              className="h-auto w-36 object-contain sm:w-44"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withBasePath(
                ordered.active.length > 0
                  ? "/assets/yasmin/chair.webp"
                  : "/assets/yasmin/seats/taken.webp",
              )}
              alt=""
              width={732}
              height={495}
              className="h-auto w-28 object-contain sm:w-36"
            />
          </div>

          {ordered.visible.length > 0 ? (
            <div className="flex max-w-lg flex-wrap justify-center gap-2">
              {ordered.visible.map((job, idx) => {
                const isDraft = job.isActive === false;
                const isSpotlight = !isDraft && idx === 0;
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => onSelectJob(job)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSpotlight
                        ? "bg-[#dcf25a] text-[#3d0a26]"
                        : isDraft
                          ? "border border-[#fffafb]/25 bg-transparent text-[#f6dbe4]"
                          : "bg-[#8c2458] text-[#fffafb] hover:bg-[#fffafb] hover:text-[#3d0a26]"
                    }`}
                  >
                    {job.title || "Untitled"}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#f6dbe4]">
              Every seat is taken. The room is quiet.
            </p>
          )}
        </div>
      ) : null}

      {/* Floating tooltip anchored to hovered or highlighted 3D chair */}
      {tip && !showFallback ? (
        <div
          className="ys-room-tip"
          style={{ left: `${tip.x}px`, top: `${tip.y}px` }}
          role="tooltip"
        >
          <p className="truncate text-xs font-semibold text-[#3d0a26]">
            {tip.job.title || "Untitled"}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#6d4359]">
            {[
              tip.job.location?.trim() || null,
              tip.job.isActive === false
                ? "Backstage"
                : tip.isSpotlight
                  ? "Spotlight"
                  : "In the room",
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      ) : null}

      {/* Quiet bottom bar: caption left, formation switcher right */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
        <p className="text-xs font-medium text-[#f6dbe4]">
          {loading && jobs.length === 0
            ? "Setting out the room..."
            : ordered.visible.length > 0
              ? "Click any chair to edit"
              : "Your chair faces the open floor"}
        </p>

        <div
          className="ys-formation-track pointer-events-auto"
          role="group"
          aria-label="Room arrangement"
        >
          {FORMATIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={formation === item.id}
              onClick={() => onFormationChange(item.id)}
              className="ys-formation-btn"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StudioRoom3D;
