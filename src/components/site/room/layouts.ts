/**
 * Everything Yasmin does is an arrangement of chairs: rows for a talk, a ring
 * for a workshop, two for an interview. Pure maths, so it can be tested.
 */
export const ROOMS = ["rows", "talk", "ring", "pair", "one"] as const;
export type Room = (typeof ROOMS)[number];

const ROWS = 6;
const COLS = 13;
export const CHAIRS = ROWS * COLS;

/** The visitor's chair. It is the bright one, and it is in every room. */
export const YOURS = 3 * COLS + 6;

const RING = 14;
const RING_RADIUS = 4.7;

export type Seat = { x: number; z: number; yaw: number; size: number };

/** Chairs in the order they are kept: yours first, then its neighbours. */
const kept: number[] = (() => {
  const row = Math.floor(YOURS / COLS);
  const col = YOURS % COLS;
  return Array.from({ length: CHAIRS }, (_, i) => i).sort((a, b) => {
    const far = (i: number) =>
      Math.hypot(Math.floor(i / COLS) - row, (i % COLS) - col);
    return far(a) - far(b) || a - b;
  });
})();
const rank: number[] = [];
kept.forEach((chair, place) => {
  rank[chair] = place;
});

/** The chair across from yours when it is just the two of you. It is white, like hers on stage. */
export const HERS = kept[1];

function rows(chair: number): Seat {
  const row = Math.floor(chair / COLS);
  const col = (chair % COLS) - (COLS - 1) / 2;
  const x = col * 1.34 + (row % 2 ? 0.3 : -0.3);
  const z = -2.4 + row * 1.62 - Math.abs(col) ** 1.7 * 0.055;
  // Everyone faces the stage.
  return { x, z, yaw: Math.PI + Math.atan2(x, z + 13) * 0.8, size: 1 };
}

/** A chair this room does not need slides out of it. */
function away(chair: number): Seat {
  const from = rows(chair);
  const angle = Math.atan2(from.z - 1.5, from.x + 0.01);
  return {
    x: Math.cos(angle) * 17,
    z: Math.sin(angle) * 17,
    yaw: from.yaw + 2,
    size: 0,
  };
}

/** `small` keeps only the middle of the rows, to sit beside the last words. */
export function seat(room: Room, chair: number, small = false): Seat {
  const place = rank[chair];
  if (room === "rows") {
    const aside = Math.abs((chair % COLS) - (COLS - 1) / 2) > 2;
    return small && aside ? away(chair) : rows(chair);
  }
  // Nobody moves for the talk. The lights do.
  if (room === "talk") return rows(chair);
  if (room === "ring" && place < RING) {
    const angle = (place / RING) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * RING_RADIUS;
    const z = Math.sin(angle) * RING_RADIUS * 0.94;
    return { x, z, yaw: Math.atan2(-x, -z), size: 1 };
  }
  if (room === "pair" && place < 2) {
    const side = place === 0 ? 1 : -1;
    return { x: side * 1.3, z: 0, yaw: side * -0.95, size: 1 };
  }
  if (room === "one" && place === 0) return { x: 0, z: 0, yaw: -0.42, size: 1 };
  return away(chair);
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const ease = (n: number) => {
  const t = clamp(n);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** How far from the middle a chair has to be before it may come down. */
const ASIDE = 3.6;

/**
 * The opening: where a chair is on its way down to its place, at `k` from 0 to 1.
 * She sits in the middle, so the chairs in front of her come down on either
 * side and slide in once they are below her.
 */
export function arrive(at: Seat, k: number) {
  const fall = ease(k / 0.72);
  const slide = ease((k - 0.3) / 0.7);
  const side = at.x < 0 ? -1 : 1;
  const out = Math.max(0, ASIDE - Math.abs(at.x));
  return { x: at.x + side * out * (1 - slide), up: (1 - fall) * 9, landed: fall };
}

/** Chairs leave one after another, so the room rearranges like a wave. */
export function between(from: Seat, to: Seat, progress: number, chair: number) {
  const wait = (rank[chair] / CHAIRS) * 0.4;
  const t = ease((progress - wait) / 0.6);
  const mix = (a: number, b: number) => a + (b - a) * t;
  // Turn the short way round.
  const turn = Math.atan2(Math.sin(to.yaw - from.yaw), Math.cos(to.yaw - from.yaw));
  return {
    x: mix(from.x, to.x),
    z: mix(from.z, to.z),
    yaw: from.yaw + turn * t,
    size: mix(from.size, to.size),
    // Only a chair that is going somewhere leaves the floor.
    lift: from.x === to.x && from.z === to.z ? 0 : Math.sin(t * Math.PI) * 0.5,
  };
}
