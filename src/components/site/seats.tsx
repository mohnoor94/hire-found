import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";

/** The size of each picture, so the page does not move as they load. */
const SCENES = {
  recruitment: [900, 420],
  search: [900, 520],
  assessment: [900, 400],
  advice: [900, 440],
  workshop: [900, 640],
  lecture: [900, 420],
  taken: [1200, 340],
  hers: [900, 520],
} as const;
export type Scene = keyof typeof SCENES;

/**
 * A small scene of chairs that shows what a card is about. The visitor's chair
 * drops into its place once the card is in view. Made by generate-chair.mjs.
 */
export function Seats({ scene, className }: { scene: Scene; className?: string }) {
  const [width, height] = SCENES[scene];
  const picture = (name: string, part?: string) => (
    <img
      src={withBasePath(`/assets/yasmin/seats/${name}.webp`)}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={part}
    />
  );
  return (
    <div className={cn("seats", className)} aria-hidden="true">
      {picture(scene)}
      {scene === "taken" || scene === "hers" ? null : picture(`${scene}-yours`, "seats-yours")}
    </div>
  );
}
