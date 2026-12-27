import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { between, CHAIRS, HERS, ROOMS, seat, YOURS, type Room } from "./layouts";

type View = {
  /** Camera position and what it looks at. */
  from: [number, number, number];
  at: [number, number, number];
  /** Moves the picture inside the frame, as a share of the screen. */
  shift: [number, number];
  ground: string;
  chair: string;
};

const PLUM = "#3d0a26";
const CITRON = "#dcf25a";
const WHITE = "#f6f1ec";

const WIDE: Record<Room, View> = {
  rows: { from: [0, 3.1, 13.2], at: [0, 1.75, -4], shift: [0, 0.01], ground: PLUM, chair: "#8c2458" },
  ring: { from: [0, 15.6, 7.6], at: [0, 0, 0.1], shift: [0, -0.03], ground: "#ffb48a", chair: "#ff9a66" },
  pair: { from: [0, 2.2, 6.7], at: [0, 0.9, 0], shift: [0, -0.22], ground: "#f6dbe4", chair: "#ec9dbb" },
  one: { from: [0, 2.1, 6.6], at: [0, 0.6, 0], shift: [0.24, 0], ground: PLUM, chair: "#8c2458" },
};

const TALL: Record<Room, View> = {
  rows: { ...WIDE.rows, from: [0, 4.2, 17.5], at: [0, 1.4, -4], shift: [0, -0.16] },
  ring: { ...WIDE.ring, from: [0, 34, 19.3], shift: [0, -0.15] },
  pair: { ...WIDE.pair, from: [0, 4, 15.8], shift: [0, -0.15] },
  one: { ...WIDE.one, from: [0, 2.8, 10.5], shift: [0, -0.27] },
};

/** The last scene shows whichever room the visitor asks for, beside the words. */
const ASIDE: Partial<Record<Room, Pick<View, "from" | "at">>> = {
  rows: { from: [2.6, 6.2, 11.5], at: [0.2, 0, 1.2] },
  ring: { from: [0, 11, 13.5], at: [0, 0, 0] },
  pair: { from: [0, 2.6, 10.5], at: [0, 0.7, 0] },
};

/** A low, blocky, soft armchair, like the one she sits in on stage. */
function armchair() {
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0.1) =>
    new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
  return mergeGeometries([
    box(0.7, 0.3, 0.74, 0, 0.21, 0.06),
    box(0.64, 0.17, 0.66, 0, 0.42, 0.09, 0.08),
    box(0.23, 0.62, 0.86, -0.42, 0.35, 0.02),
    box(0.23, 0.62, 0.86, 0.42, 0.35, 0.02),
    box(1.06, 0.84, 0.25, 0, 0.46, -0.36, 0.11),
  ])!;
}

/** Small loops of wool, drawn once. */
function wool() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ink = canvas.getContext("2d")!;
  ink.fillStyle = "#777";
  ink.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const shade = 90 + Math.random() * 165;
    ink.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ink.lineWidth = 2;
    ink.beginPath();
    ink.arc(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 3, 0, 5);
    ink.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

export type RoomOptions = {
  canvas: HTMLCanvasElement;
  /** Painted with the room's colour, so the page and the scene always match. */
  ground: HTMLElement;
  /** The transparent sections the room is seen through, in order. */
  acts: HTMLElement[];
  photo: string;
  still: boolean;
  onReady: () => void;
};

export function createRoom({ canvas, ground, acts, photo, still, onReady }: RoomOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(PLUM);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

  scene.add(new THREE.HemisphereLight("#ffffff", "#c98fa8", 2.1));
  const sun = new THREE.DirectionalLight("#fff3e6", 2.6);
  sun.position.set(-6, 11, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 34 });
  scene.add(sun);

  const floorPaint = new THREE.ShadowMaterial({ color: "#23000f", opacity: 0.34 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), floorPaint);
  floor.receiveShadow = true;
  scene.add(floor);

  const shape = armchair();
  const cloth = new THREE.MeshStandardMaterial({ roughness: 1, bumpMap: wool(), bumpScale: 1.6 });
  const chairs = new THREE.InstancedMesh(
    shape,
    cloth,
    CHAIRS,
  );
  chairs.castShadow = chairs.receiveShadow = true;
  chairs.frustumCulled = false;
  scene.add(chairs);

  // The stage: a round platform, with her on it.
  const stage = new THREE.Group();
  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(4.1, 4.1, 0.36, 72),
    new THREE.MeshStandardMaterial({ color: "#ff9a66", roughness: 1 }),
  );
  podium.position.y = 0.18;
  podium.receiveShadow = true;
  const portrait = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, fog: false }),
  );
  portrait.scale.set(5.15, 5.15 * (1377 / 1500), 1);
  // Sunk a little, so the platform and the front row hide where the photo ends.
  portrait.position.set(0, portrait.scale.y / 2 - 0.05, 2.9);
  stage.add(podium, portrait);
  stage.position.z = -6.6;
  scene.add(stage);

  // When the visitor asks for a speaker, her chair waits at the front.
  const front = new THREE.Group();
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.22, 56), podium.material);
  riser.position.y = 0.11;
  const hers = new THREE.Mesh(shape, cloth.clone());
  hers.material.color.set(WHITE);
  hers.position.y = 0.22;
  hers.scale.setScalar(1.15);
  for (const part of [riser, hers]) part.castShadow = part.receiveShadow = true;
  front.add(riser, hers);
  front.position.set(0, 0, -5.1);
  scene.add(front);

  let loaded = false;
  new THREE.TextureLoader().load(photo, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    portrait.material.map = texture;
    portrait.material.needsUpdate = true;
    loaded = true;
    if (still) frame(performance.now());
  });

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const wallNow = new THREE.Color();
  const chairNow = new THREE.Color();
  const herWhite = new THREE.Color(WHITE);
  const citron = new THREE.Color(CITRON);
  const white = new THREE.Color("#ffffff");
  const looking = new Float32Array(CHAIRS);
  const glow = new Float32Array(CHAIRS);
  const eye = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const swap = new THREE.Vector3();

  const mouse = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const ground3 = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);
  const spot = new THREE.Vector3(0, 0, -50);
  let mouseIn = false;
  const drift = new THREE.Vector2();

  // The chairs start scattered and find their rows as the page opens.
  const opened = performance.now();
  let asked: Room | null = null;
  let askedFrom: Room = "one";
  let askedAt = 0;
  let width = 0;
  let height = 0;
  let ready = false;
  let frameId = 0;
  let last = opened;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 800 ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    if (still) frame(performance.now());
  }

  /**
   * `t` is 0 at the first room, 1 at the second, and between while chairs move.
   * `on` is the room being shown. It changes while the page covers the canvas,
   * so its colour is already there when it comes into view.
   */
  function scrolled() {
    let t = 0;
    let on = 0;
    acts.forEach((act, i) => {
      if (i === 0) return;
      const { top } = act.getBoundingClientRect();
      const moved = still
        ? Number(top < height)
        : Math.min(1, Math.max(0, (height * 0.7 - top) / (height * 0.95)));
      if (top < height) on = i;
      t += moved;
      // The words wait until the chairs have settled.
      act.toggleAttribute("data-set", moved > 0.78);
    });
    return { t, on };
  }

  function viewOf(room: Room, last: boolean): View {
    const tall = width / height < 0.85;
    const view = (tall ? TALL : WIDE)[room];
    if (!last) return view;
    const one = (tall ? TALL : WIDE).one;
    const aside = ASIDE[room];
    if (!aside) return one;
    const back = !tall ? 1.3 : room === "pair" ? 1.6 : 2.15;
    return {
      ...one,
      from: aside.from.map((n, axis) =>
        // Straight on in a narrow frame, so both ends of the rows fit.
        tall && axis === 0 ? 0 : n * back,
      ) as [number, number, number],
      // On a phone the words are above, so the stage has to sit lower.
      at: tall && room === "rows" ? [0, 0, -2.6] : aside.at,
    };
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { t, on } = scrolled();
    const index = Math.min(ROOMS.length - 2, Math.floor(t));
    let from: Room = ROOMS[index];
    let to: Room = ROOMS[index + 1];
    let progress = t - index;
    const end = t >= ROOMS.length - 1;
    const choosing = end && asked !== null;
    if (choosing) {
      from = askedFrom;
      to = asked!;
      progress = still ? 1 : Math.min(1, (now - askedAt) / 1500);
    }

    const start = viewOf(from, choosing);
    const stop = viewOf(to, choosing || (to === "one" && end));
    const pan = THREE.MathUtils.smootherstep(progress, 0, 1);
    eye.fromArray(start.from).lerp(swap.fromArray(stop.from), pan);
    aim.fromArray(start.at).lerp(swap.fromArray(stop.at), pan);

    if (!still) {
      drift.lerp(mouse, 1 - Math.exp(-dt * 3));
      eye.x += drift.x * 0.7;
      eye.y += drift.y * 0.25;
    }
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.aspect = width / height;
    camera.setViewOffset(
      width,
      height,
      -(start.shift[0] + (stop.shift[0] - start.shift[0]) * pan) * width,
      (start.shift[1] + (stop.shift[1] - start.shift[1]) * pan) * height,
      width,
      height,
    );

    const { ground: wall, chair: fabric } = WIDE[ROOMS[on]];
    wallNow.set(wall);
    fog.color.copy(wallNow);
    fog.near = eye.distanceTo(aim) + 4;
    fog.far = fog.near + 17;
    ground.style.backgroundColor = `#${wallNow.getHexString()}`;
    chairNow.set(fabric);
    floorPaint.opacity = 0.42 - 0.2 * (wallNow.r > 0.3 ? 1 : 0);

    // She is on stage for the talk, then the room is about you.
    stage.visible = on === 0;

    const share = (room: Room) =>
      (from === room ? 1 - pan : 0) + (to === room ? pan : 0);
    const waiting = choosing ? share("rows") : 0;
    front.visible = waiting > 0.001;
    front.scale.setScalar(Math.max(0.001, waiting));
    hers.rotation.y = still ? 0 : Math.sin(now / 1300) * 0.1;
    // Her chair is white from the moment that room is shown.
    const across = choosing ? share("pair") : Number(on >= 2);

    if (mouseIn && !still) {
      ray.setFromCamera(mouse, camera);
      ray.ray.intersectPlane(ground3, spot);
    }

    // Without a pointer, one chair at a time glances back at the visitor.
    const beat = now / 2400;
    const glancing = (Math.floor(beat) * 29 + 11) % CHAIRS;
    const glance = still || mouseIn ? 0 : Math.sin((beat % 1) * Math.PI) ** 2;

    const intro = still ? 1 : Math.min(1, (now - opened) / 1900);
    for (let i = 0; i < CHAIRS; i++) {
      const at = between(seat(from, i, choosing), seat(to, i, choosing), progress, i);
      const far = Math.hypot(spot.x - at.x, spot.z - at.z);
      const near = mouseIn && !still ? Math.exp(-(far * far) / 9) : 0;

      // A chair near the pointer turns to look at it.
      const wants = Math.atan2(spot.x - at.x, spot.z - at.z) - at.yaw;
      const turn = Math.atan2(Math.sin(wants), Math.cos(wants)) * near * 0.85 + (i === glancing ? glance * 0.9 : 0);
      looking[i] += (turn - looking[i]) * (1 - Math.exp(-dt * 7));
      glow[i] += (near - glow[i]) * (1 - Math.exp(-dt * 8));

      const landed = THREE.MathUtils.smootherstep((intro - ((i * 37) % CHAIRS) / CHAIRS * 0.45) / 0.55, 0, 1);
      const breathe = i === YOURS && !still ? Math.sin(now / 900) * 0.12 : 0;
      dummy.position.set(at.x, at.lift + (1 - landed) * 9 + glow[i] * 0.1, at.z);
      dummy.rotation.set((1 - landed) * 0.8, at.yaw + looking[i] + breathe + (1 - landed) * 4, 0);
      dummy.scale.setScalar(Math.max(0.0001, at.size));
      dummy.updateMatrix();
      chairs.setMatrixAt(i, dummy.matrix);
      if (i === YOURS) tint.copy(citron);
      else if (i === HERS) tint.copy(chairNow).lerp(herWhite, across);
      else tint.copy(chairNow).lerp(white, glow[i] * 0.22);
      chairs.setColorAt(i, tint);
    }
    chairs.instanceMatrix.needsUpdate = true;
    if (chairs.instanceColor) chairs.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
    if (!ready && loaded) {
      ready = true;
      onReady();
    }
  }

  const seen = () =>
    !document.hidden &&
    acts.some((act) => {
      const box = act.getBoundingClientRect();
      return box.bottom > 0 && box.top < height;
    });

  function loop(now: number) {
    frameId = requestAnimationFrame(loop);
    if (seen()) frame(now);
  }

  const onMove = (event: PointerEvent) => {
    mouse.set((event.clientX / width) * 2 - 1, 1 - (event.clientY / height) * 2);
    mouseIn = true;
  };
  const onLeave = () => {
    mouseIn = false;
    mouse.set(0, 0);
  };
  const onScroll = () => seen() && frame(performance.now());

  window.addEventListener("resize", resize);
  if (still) {
    window.addEventListener("scroll", onScroll, { passive: true });
  } else {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }
  resize();
  if (!still) frameId = requestAnimationFrame(loop);

  return {
    /** Set out the chairs for what the visitor needs. */
    ask(room: Room) {
      askedFrom = asked ?? "one";
      asked = room;
      askedAt = performance.now();
      if (still) frame(askedAt);
    },
    dispose() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      chairs.geometry.dispose();
      renderer.dispose();
    },
  };
}

export type RoomScene = ReturnType<typeof createRoom>;
