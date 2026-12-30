import * as THREE from "three";
import { armchair, wool } from "./armchair";
import { arrive, between, CHAIRS, ease, HERS, ROOMS, seat, YOURS, type Room, type Seat } from "./layouts";
import { comparesDepth } from "./shadows";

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
/** The room with the lights down. */
const DARK = "#1c0311";
const CITRON = "#dcf25a";
const WHITE = "#f6f1ec";

const WIDE: Record<Room, View> = {
  rows: { from: [0, 3.1, 13.2], at: [0, 1.75, -4], shift: [0, 0.01], ground: PLUM, chair: "#8c2458" },
  talk: { from: [0, 3.4, 12], at: [0, 2.8, -4], shift: [0, 0], ground: PLUM, chair: "#8c2458" },
  ring: { from: [0, 15.6, 7.6], at: [0, 0, 0.1], shift: [0, -0.03], ground: "#ffb48a", chair: "#ff9a66" },
  pair: { from: [0, 2.2, 6.7], at: [0, 0.9, 0], shift: [0, -0.22], ground: "#f6dbe4", chair: "#ec9dbb" },
  one: { from: [0, 2.1, 6.6], at: [0, 0.6, 0], shift: [0.24, 0], ground: PLUM, chair: "#8c2458" },
};

const TALL: Record<Room, View> = {
  rows: { ...WIDE.rows, from: [0, 4.2, 17.5], at: [0, 1.4, -4], shift: [0, -0.16] },
  talk: { ...WIDE.talk, from: [0, 4.2, 12], at: [0, 1.15, -4] },
  ring: { ...WIDE.ring, from: [0, 34, 19.3], shift: [0, -0.21] },
  pair: { ...WIDE.pair, from: [0, 4, 15.8], shift: [0, -0.2] },
  one: { ...WIDE.one, from: [0, 2.8, 10.5], shift: [0, -0.27] },
};

/** Close enough to hear her, with room for one line beside her. */
const NEAR: Record<"wide" | "tall", View> = {
  wide: { ...WIDE.rows, from: [0, 2.9, 3.1], at: [0, 2.85, -4], shift: [0.17, 0] },
  tall: { ...WIDE.rows, from: [0, 3.2, 10.4], at: [0, 2.3, -4], shift: [0, -0.13] },
};
const UP = new THREE.Vector3(0, 1, 0);

/** The last scene shows whichever room the visitor asks for, beside the words. */
const ASIDE: Partial<Record<Room, Pick<View, "from" | "at">>> = {
  rows: { from: [2.6, 6.2, 11.5], at: [0.2, 0, 1.2] },
  ring: { from: [0, 11, 13.5], at: [0, 0, 0] },
  pair: { from: [0, 2.6, 10.5], at: [0, 0.7, 0] },
};

export type RoomOptions = {
  canvas: HTMLCanvasElement;
  /** Painted with the room's colour, so the page and the scene always match. */
  ground: HTMLElement;
  /** The transparent sections the room is seen through, in order. */
  acts: HTMLElement[];
  photo: string;
  /** The HireFound mark, sewn on the visitor's chair. */
  logo: string;
  still: boolean;
  /** Whether the room can be shown. Until she is in it, her photo stands in. */
  onShow: (on: boolean) => void;
};

export function createRoom({ canvas, ground, acts, photo, logo, still, onShow }: RoomOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = comparesDepth() ? THREE.PCFShadowMap : THREE.BasicShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(PLUM);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

  const sky = new THREE.HemisphereLight("#ffffff", "#c98fa8", 2.1);
  scene.add(sky);
  const sun = new THREE.DirectionalLight("#fff3e6", 2.6);
  sun.position.set(-6, 11, 5);
  sun.castShadow = true;
  const shadowSize = canvas.clientWidth < 800 ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 34 });
  scene.add(sun);
  // The film is part of the page, so this is only the light it throws.
  const screen = new THREE.PointLight("#ffd2c2", 0, 0, 2);
  screen.position.set(0, 4.4, -5.5);
  scene.add(screen);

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

  let disposed = false;

  // Sewn high on the back of the visitor's chair, above the row behind it.
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32 * (480 / 728), 0.32).rotateY(Math.PI).translate(0, 0.67, -0.489),
    new THREE.MeshStandardMaterial({ transparent: true, roughness: 1, bumpMap: cloth.bumpMap }),
  );
  mark.receiveShadow = true;
  mark.matrixAutoUpdate = false;
  mark.visible = false;
  scene.add(mark);
  new THREE.TextureLoader().load(logo, (texture) => {
    if (disposed) {
      texture.dispose();
      return;
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    mark.material.map = texture;
    mark.material.needsUpdate = true;
    mark.visible = true;
    if (still) frame(performance.now());
  });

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

  /**
   * Safari can hand the graphics chip a photo with nothing in it. So the photo
   * is painted on a plain canvas first, and the room is sent that instead.
   */
  let paint: (() => void) | undefined;
  new THREE.ImageLoader().load(photo, (image) => {
    const show = () => {
      if (disposed) return;
      const sheet = document.createElement("canvas");
      sheet.width = image.naturalWidth;
      sheet.height = image.naturalHeight;
      const brush = sheet.getContext("2d", { willReadFrequently: true });
      if (!brush) return;
      const texture = new THREE.CanvasTexture(sheet);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      portrait.material.map = texture;
      portrait.material.needsUpdate = true;
      paint = () => {
        brush.clearRect(0, 0, sheet.width, sheet.height);
        brush.drawImage(image, 0, 0);
        texture.needsUpdate = true;
      };
      paint();
      if (still) frame(performance.now());
    };
    image.decode().then(show, show);
  });

  /**
   * Safari has been seen to open the room without her in it. So look for her
   * face in the picture just drawn, and paint her again if it is not there.
   * No chair in the opening room has more red than green and more green than
   * blue, as skin does, so a chair passing by is never taken for her.
   */
  let found = false;
  let misses = 0;
  let lookAgain = 0;
  const face = new THREE.Vector3();
  const dot = new Uint8Array(4);
  function findHer(now: number) {
    if (!paint || now < lookAgain) return;
    face.set(-0.03, 0.28, 0);
    portrait.localToWorld(face).project(camera);
    const gl = renderer.getContext();
    // Reading from a lost picture leaves the last answer in place.
    dot.fill(0);
    gl.readPixels(
      ((face.x + 1) / 2) * gl.drawingBufferWidth,
      ((face.y + 1) / 2) * gl.drawingBufferHeight,
      1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot,
    );
    const [red, green, blue, alpha] = dot;
    if (alpha > 200 && red > green && green > blue) {
      found = true;
      misses = 0;
      // A phone short of memory can still drop her later.
      lookAgain = now + 1000;
      return;
    }
    misses++;
    // One bad look is not enough to take the room away once she was in it.
    if (misses > 2) found = false;
    // Try at once a few times, then without slowing the page down.
    lookAgain = misses < 8 ? 0 : now + 500;
    paint();
  }

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const wallNow = new THREE.Color();
  const night = new THREE.Color(DARK);
  const chairNow = new THREE.Color();
  const herWhite = new THREE.Color(WHITE);
  const citron = new THREE.Color(CITRON);
  const white = new THREE.Color("#ffffff");
  const looking = new Float32Array(CHAIRS);
  const glow = new Float32Array(CHAIRS);
  const eye = new THREE.Vector3();

  const mouse = new THREE.Vector2();
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const ground3 = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);
  const spot = new THREE.Vector3(0, 0, -50);
  let mouseIn = false;
  const drift = new THREE.Vector2();

  // The chairs start scattered and find their rows as the page opens.
  const opened = performance.now();
  let asked: Room | null = null;
  let playing = false;
  let hush = 0;
  let waiting = 0;
  let across = 0;
  /** Where every chair is now, so any change starts from there without a jump. */
  const placed: Seat[] = [];
  let held: Seat[] | null = null;
  let turned = -Infinity;
  let width = 0;
  let height = 0;
  let shown = false;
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
   * Where the page is. `t` is 0 at the first room, 1 at the second, and between
   * while chairs move. `lean` is how far the camera has come up to her on the
   * first screen. `stay` is how long the visitor has been in each room.
   * `on` is the room being shown. It changes while the page covers the canvas,
   * so its colour is already there when it comes into view.
   */
  function scrolled() {
    let t = 0;
    let on = 0;
    const share = (n: number, of: number) => Math.min(1, Math.max(0, n / of));
    const stay = acts.map((act, i) => {
      const box = act.getBoundingClientRect();
      const spare = box.height - height;
      if (i === 0) return spare > 40 ? share(-box.top, spare) : 0;
      // The talk follows straight on, so without motion it waits for half a screen.
      const line = still && i === 1 ? height * 0.5 : height;
      if (box.top < line) on = i;
      t += still ? Number(box.top < line) : share(height * (ROOMS[i] === "talk" ? 0.7 : 0.85) - box.top, height * 0.95);
      return still ? 0 : share(-box.top - height * 0.25, spare + height * 0.5);
    });
    return { t, on, stay };
  }

  // The scene follows the page a moment behind, so a wheel click never shows.
  let calm = scrolled();
  let fresh = true;
  function follow(dt: number) {
    const page = scrolled();
    if (still || fresh) calm = page;
    else {
      const k = 1 - Math.exp(-dt * 6.5);
      calm = {
        on: page.on,
        t: calm.t + (page.t - calm.t) * k,
        stay: page.stay.map((n, i) => calm.stay[i] + (n - calm.stay[i]) * k),
      };
    }
    fresh = false;
    acts.forEach((act, i) => {
      // The words come as the chairs find their places. The film has none to wait for.
      if (i === 0) return;
      act.toggleAttribute("data-set", page.t > i - (ROOMS[i] === "talk" ? 0.4 : 0.32));
    });
    acts[0].style.setProperty("--lean", calm.stay[0].toFixed(3));
    acts[0].toggleAttribute("data-near", calm.stay[0] > 0.55);
    return calm;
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

  type Pose = { eye: THREE.Vector3; aim: THREE.Vector3; shift: THREE.Vector2 };
  const pose = (view: View): Pose => ({
    eye: new THREE.Vector3(...view.from),
    aim: new THREE.Vector3(...view.at),
    shift: new THREE.Vector2(...view.shift),
  });
  const glide = (from: Pose, to: Pose, k: number): Pose => ({
    eye: from.eye.lerp(to.eye, k),
    aim: from.aim.lerp(to.aim, k),
    shift: from.shift.lerp(to.shift, k),
  });

  /** A room is never quite still: the camera keeps moving while you are in it. */
  function inside(room: Room, stay: number[]): Pose {
    const at = pose(viewOf(room, room === "one"));
    const time = stay[ROOMS.indexOf(room)];
    if (room === "rows") {
      return glide(at, pose(width / height < 0.85 ? NEAR.tall : NEAR.wide), ease(time));
    }
    if (room === "talk") at.eye.lerp(at.aim, time * 0.07);
    if (room === "ring") at.eye.applyAxisAngle(UP, time * 0.55);
    if (room === "pair") at.eye.lerp(at.aim, time * 0.13);
    if (room === "one") at.eye.applyAxisAngle(UP, time * 0.3);
    return at;
  }

  let current = pose(WIDE.rows);
  let heldPose = current;
  function release(room: Room | null) {
    held = placed.map((at) => ({ ...at }));
    heldPose = current;
    turned = performance.now();
    asked = room;
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { t, on, stay } = follow(dt);
    const index = Math.min(ROOMS.length - 2, Math.floor(t));
    const from: Room = ROOMS[index];
    const to: Room = ROOMS[index + 1];
    const progress = t - index;
    const end = t > ROOMS.length - 1.02;
    if (!end && asked !== null) release(null);
    const choosing = asked !== null;

    let view = choosing
      ? pose(viewOf(asked!, true))
      : glide(inside(from, stay), inside(to, stay), ease(progress));
    const mixing = still ? 1 : Math.min(1, (now - turned) / 1500);
    if (mixing < 1 && held) {
      view = glide(
        { eye: heldPose.eye.clone(), aim: heldPose.aim.clone(), shift: heldPose.shift.clone() },
        view,
        ease(mixing),
      );
    }
    current = view;
    eye.copy(view.eye);

    if (!still) {
      drift.lerp(mouse, 1 - Math.exp(-dt * 3));
      eye.x += drift.x * 0.7;
      eye.y += drift.y * 0.25;
    }
    camera.position.copy(eye);
    camera.lookAt(view.aim);
    camera.aspect = width / height;
    camera.setViewOffset(
      width,
      height,
      -view.shift.x * width,
      view.shift.y * height,
      width,
      height,
    );

    const { ground: wall, chair: fabric } = WIDE[ROOMS[on]];
    wallNow.set(wall);
    // The lights go down for the talk, and further once the film plays.
    const dark = on > 1 ? 0 : ease(Math.min(1, t * 1.15));
    hush += (Number(playing) - hush) * (still ? 1 : 1 - Math.exp(-dt * 2));
    wallNow.lerp(night, dark);
    sky.intensity = 2.1 - dark * (1.2 + hush * 0.4);
    sun.intensity = 2.6 - dark * (2 + hush * 0.4);
    const flicker = still ? 0 : hush * (Math.sin(now / 310) * 0.1 + Math.sin(now / 127) * 0.05);
    screen.intensity = dark * (85 + hush * 35) * (1 + flicker);
    fog.color.copy(wallNow);
    fog.near = eye.distanceTo(view.aim) + 4;
    fog.far = fog.near + 17;
    ground.style.backgroundColor = `#${wallNow.getHexString()}`;
    chairNow.set(fabric);
    floorPaint.opacity = 0.42 - 0.2 * (wallNow.r > 0.3 ? 1 : 0);

    // She makes way for the film, and the platform stays under it.
    stage.visible = on <= 1;
    // The light leaves her first, so she never looks see-through.
    portrait.material.color.setScalar(1 - ease(t * 2.6) * 0.97);
    portrait.material.opacity = 1 - ease((t - 0.3) * 6);
    portrait.visible = portrait.material.opacity > 0.01;

    const soften = still ? 1 : 1 - Math.exp(-dt * 4);
    waiting += (Number(asked === "rows") - waiting) * soften;
    front.visible = waiting > 0.001;
    front.scale.setScalar(Math.max(0.001, waiting));
    hers.rotation.y = still ? 0 : Math.sin(now / 1300) * 0.1;
    // Her chair is white from the moment that room is shown.
    if (choosing) across += (Number(asked === "pair") - across) * soften;
    else across = Number(on >= ROOMS.indexOf("pair"));

    if (mouseIn && !still) {
      // At the very end the canvas scrolls away, so the pointer is lower down on it.
      const gone = Math.max(0, height - acts[acts.length - 1].getBoundingClientRect().bottom);
      pointer.set(mouse.x, mouse.y - (gone / height) * 2);
      ray.setFromCamera(pointer, camera);
      ray.ray.intersectPlane(ground3, spot);
    }

    // Without a pointer, one chair at a time glances back at the visitor.
    const beat = now / 2400;
    const glancing = (Math.floor(beat) * 29 + 11) % CHAIRS;
    const glance = still || mouseIn ? 0 : Math.sin((beat % 1) * Math.PI) ** 2;

    const intro = still ? 1 : Math.min(1, (now - opened) / 1900);
    for (let i = 0; i < CHAIRS; i++) {
      let at = choosing
        ? { ...seat(asked!, i, true), lift: 0 }
        : between(seat(from, i), seat(to, i), progress, i);
      if (mixing < 1 && held) at = between(held[i], at, mixing, i);
      placed[i] = at;
      const far = Math.hypot(spot.x - at.x, spot.z - at.z);
      const near = mouseIn && !still ? Math.exp(-(far * far) / 9) : 0;

      // A chair near the pointer turns to look at it.
      const wants = Math.atan2(spot.x - at.x, spot.z - at.z) - at.yaw;
      const turn = Math.atan2(Math.sin(wants), Math.cos(wants)) * near * 0.85 + (i === glancing ? glance * 0.9 : 0);
      looking[i] += (turn - looking[i]) * (1 - Math.exp(-dt * 7));
      glow[i] += (near - glow[i]) * (1 - Math.exp(-dt * 8));

      const { x, up, landed } = arrive(at, (intro - (((i * 37) % CHAIRS) / CHAIRS) * 0.45) / 0.55);
      const breathe = i === YOURS && !still ? Math.sin(now / 900) * 0.12 : 0;
      dummy.position.set(x, at.lift + up + glow[i] * 0.1, at.z);
      dummy.rotation.set((1 - landed) * 0.8, at.yaw + looking[i] + breathe + (1 - landed) * 4, 0);
      dummy.scale.setScalar(Math.max(0.0001, at.size));
      dummy.updateMatrix();
      chairs.setMatrixAt(i, dummy.matrix);
      if (i === YOURS) {
        mark.matrix.copy(dummy.matrix);
        mark.matrixWorldNeedsUpdate = true;
      }
      if (i === YOURS) tint.copy(citron).multiplyScalar(1 + dark * 0.7);
      else if (i === HERS) tint.copy(chairNow).lerp(herWhite, across);
      else tint.copy(chairNow).lerp(white, glow[i] * 0.22);
      chairs.setColorAt(i, tint);
    }
    chairs.instanceMatrix.needsUpdate = true;
    if (chairs.instanceColor) chairs.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
    // Once the visitor has scrolled on, she is not in the picture to be found.
    if (t < 0.05 && calm.stay[0] < 0.05) {
      findHer(now);
      if (!found && still) requestAnimationFrame(frame);
    }
    // Without her, the room waits until the page has moved past her.
    const show = found || !portrait.visible;
    if (show !== shown) {
      shown = show;
      onShow(show);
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
    else fresh = true;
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
      release(room);
      if (still) frame(performance.now());
    },
    /** The room goes quiet while her film plays. */
    hush(on: boolean) {
      playing = on;
      if (still) frame(performance.now());
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      mark.geometry.dispose();
      mark.material.map?.dispose();
      mark.material.dispose();
      floor.geometry.dispose();
      floorPaint.dispose();
      podium.geometry.dispose();
      podium.material.dispose();
      portrait.geometry.dispose();
      portrait.material.map?.dispose();
      portrait.material.dispose();
      riser.geometry.dispose();
      hers.material.dispose();
      cloth.bumpMap?.dispose();
      cloth.dispose();
      chairs.geometry.dispose();
      renderer.dispose();
    },
  };
}

export type RoomScene = ReturnType<typeof createRoom>;
