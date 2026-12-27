import { describe, expect, it } from "vitest";
import { arrive, between, CHAIRS, HERS, ROOMS, seat, YOURS } from "./layouts";

const all = Array.from({ length: CHAIRS }, (_, i) => i);
const inRoom = (room: (typeof ROOMS)[number]) =>
  all.filter((chair) => seat(room, chair).size > 0);

describe("the room", () => {
  it("uses every chair for a talk, a ring for a workshop, two for hiring, then one", () => {
    expect(ROOMS.map((room) => inRoom(room).length)).toEqual([CHAIRS, CHAIRS, 14, 2, 1]);
  });

  it("keeps the visitor's chair in every room", () => {
    for (const room of ROOMS) expect(inRoom(room)).toContain(YOURS);
    expect(seat("rows", YOURS, true).size).toBe(1);
  });

  it("sits Yasmin across from the visitor", () => {
    expect(inRoom("pair").sort()).toEqual([YOURS, HERS].sort());
  });

  it("never puts one chair on top of another", () => {
    for (const room of ROOMS) {
      const seats = inRoom(room).map((chair) => seat(room, chair));
      seats.forEach((a, i) =>
        seats.slice(i + 1).forEach((b) => {
          expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(1.1);
        }),
      );
    }
  });

  it("keeps everyone seated while the lights go down for the talk", () => {
    for (const chair of all) {
      const from = seat("rows", chair);
      const at = between(from, seat("talk", chair), 0.5, chair);
      expect(at).toMatchObject({ x: from.x, z: from.z, yaw: from.yaw, lift: 0 });
    }
  });

  it("starts and ends each move exactly in place", () => {
    for (const chair of all) {
      const from = seat("rows", chair);
      const to = seat("ring", chair);
      expect(between(from, to, 0, chair)).toMatchObject({ x: from.x, z: from.z });
      const end = between(from, to, 1, chair);
      expect(end.x).toBeCloseTo(to.x);
      expect(end.z).toBeCloseTo(to.z);
      expect(end.lift).toBeCloseTo(0);
    }
  });

  it("keeps every chair clear of her face as the page opens", () => {
    // The camera on a wide and on a tall screen, and her face on the stage.
    const face = { z: -3.7, half: 0.75, low: 2.9 };
    for (const eye of [{ y: 3.1, z: 13.2 }, { y: 4.2, z: 17.5 }]) {
      for (let chair = 0; chair < CHAIRS; chair++) {
        const at = seat("rows", chair);
        for (let k = 0; k <= 1; k += 0.01) {
          const { x, up } = arrive(at, k);
          // The chair's nearest edge and top, carried on to where she sits.
          const reach = (eye.z - face.z) / (eye.z - at.z);
          const edge = (Math.abs(x) - 0.75) * reach;
          const top = eye.y + (up + 1.05 - eye.y) * reach;
          expect(edge > face.half || top < face.low, `chair ${chair} at ${k}`).toBe(true);
        }
        expect(arrive(at, 1)).toEqual({ x: at.x, up: 0, landed: 1 });
      }
    }
  });
});
