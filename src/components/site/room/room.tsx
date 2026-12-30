"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/base-path";
import type { Room as RoomName } from "./layouts";
import type { RoomScene } from "./scene";

const ASK = "room:ask";

const FILM = "room:film";

/** Turn the lights down further while her film plays. */
export function hushRoom(on: boolean) {
  document.dispatchEvent(new CustomEvent<boolean>(FILM, { detail: on }));
}

/** Set out the chairs for what the visitor picked. */
export function askRoom(room: RoomName) {
  document.dispatchEvent(new CustomEvent<RoomName>(ASK, { detail: room }));
}

/**
 * One fixed room behind the page, seen through every section marked
 * `data-act`. Without WebGL the page still works: her photo stands in.
 */
export function Room() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let scene: RoomScene | undefined;
    let gone = false;
    const onAsk = (event: Event) =>
      scene?.ask((event as CustomEvent<RoomName>).detail);
    const onFilm = (event: Event) =>
      scene?.hush((event as CustomEvent<boolean>).detail);
    document.addEventListener(ASK, onAsk);
    document.addEventListener(FILM, onFilm);

    import("./scene")
      .then(({ createRoom }) => {
        if (gone || !canvas.current || !ground.current) return;
        scene = createRoom({
          canvas: canvas.current,
          ground: ground.current,
          acts: [...document.querySelectorAll<HTMLElement>("[data-act]")],
          photo: withBasePath("/assets/yasmin/armchair.webp"),
          logo: withBasePath("/assets/hirefound-signature.svg"),
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => ground.current?.setAttribute("data-ready", ""),
        });
      })
      .catch(() => {
        // No WebGL: her photo stays, and each section paints its own ground.
        document.documentElement.setAttribute("data-flat", "");
      });

    return () => {
      gone = true;
      document.documentElement.removeAttribute("data-flat");
      document.removeEventListener(ASK, onAsk);
      document.removeEventListener(FILM, onFilm);
      scene?.dispose();
    };
  }, []);

  return (
    <div ref={ground} className="room" aria-hidden="true">
      <img
        src={withBasePath("/assets/yasmin/armchair.webp")}
        alt=""
        width={1500}
        height={1377}
        fetchPriority="high"
      />
      <canvas ref={canvas} />
    </div>
  );
}
