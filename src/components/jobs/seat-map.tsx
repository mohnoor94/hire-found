"use client";

export type LocationSeat = {
  location: string;
  count: number;
};

const SEAT_TONES = ["apricot", "blush", "berry", "paper"] as const;

type SeatMapProps = {
  locations: LocationSeat[];
  totalCount: number;
  activeLocation: string;
  highlightedLocation: string | null;
  onSelectLocation: (location: string) => void;
};

function shortCity(location: string): string {
  const clean = location.trim();
  if (!clean) return "Area";
  const city = clean.split(",")[0]?.trim() || clean;
  return city.length > 8 ? city.slice(0, 7) : city;
}

/**
 * Compact interactive area/location filter chairs.
 * Each unique location with open roles gets one sculpted chair showing its
 * city on the backrest and opening count on the cushion.
 */
export function SeatMap({
  locations,
  totalCount,
  activeLocation,
  highlightedLocation,
  onSelectLocation,
}: SeatMapProps) {
  const activeEntry =
    activeLocation === "all"
      ? null
      : locations.find((entry) => entry.location === activeLocation) ?? null;

  return (
    <div
      className="seat-map"
      role="group"
      aria-label="Filter by location"
    >
      <div className="seat-map-row">
        <button
          type="button"
          className="seat-chair"
          data-seat-tone="all"
          aria-pressed={activeLocation === "all"}
          aria-label={`All locations, ${totalCount} ${totalCount === 1 ? "open seat" : "open seats"}`}
          onClick={() => onSelectLocation("all")}
        >
          <svg viewBox="0 0 180 210" aria-hidden="true">
            <rect className="seat-back" x="18" y="6" width="144" height="190" rx="44" />
            <text className="seat-city" x="90" y="72">
              All
            </text>
            <rect className="seat-front" x="36" y="138" width="108" height="68" />
            <rect className="seat-cushion" x="44" y="114" width="92" height="50" rx="16" />
            <text className="seat-count" x="90" y="149">
              {totalCount}
            </text>
            <rect className="seat-arm" x="0" y="86" width="46" height="122" rx="23" />
            <rect className="seat-arm" x="134" y="86" width="46" height="122" rx="23" />
          </svg>
          <span className="seat-label" aria-hidden="true">
            Anywhere
          </span>
        </button>

        {locations.map(({ location, count }, idx) => {
          const tone = SEAT_TONES[idx % SEAT_TONES.length];
          const isSelected = activeLocation === location;
          const isDim = activeLocation !== "all" && !isSelected;
          const isHot = highlightedLocation === location;
          const city = shortCity(location);

          return (
            <button
              key={location}
              type="button"
              className="seat-chair"
              data-seat-tone={tone}
              data-hot={isHot || undefined}
              data-dim={isDim || undefined}
              aria-pressed={isSelected}
              aria-label={`${location}, ${count} ${count === 1 ? "open seat" : "open seats"}`}
              onClick={() => onSelectLocation(isSelected ? "all" : location)}
            >
              <svg viewBox="0 0 180 210" aria-hidden="true">
                <rect className="seat-back" x="18" y="6" width="144" height="190" rx="44" />
                <text className="seat-city" x="90" y="72">
                  {city}
                </text>
                <rect className="seat-front" x="36" y="138" width="108" height="68" />
                <rect className="seat-cushion" x="44" y="114" width="92" height="50" rx="16" />
                <text className="seat-count" x="90" y="149">
                  {count}
                </text>
                <rect className="seat-arm" x="0" y="86" width="46" height="122" rx="23" />
                <rect className="seat-arm" x="134" y="86" width="46" height="122" rx="23" />
              </svg>
              <span className="seat-label" aria-hidden="true">
                {count === 1 ? "1 seat" : `${count} seats`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="seat-map-caption" aria-live="polite">
        {activeEntry ? (
          <p className="seat-map-active">
            <span>
              Showing {activeEntry.count}{" "}
              {activeEntry.count === 1 ? "seat" : "seats"} in{" "}
              <span className="seat-map-title">{activeEntry.location}</span>
            </span>
            <button
              type="button"
              className="seat-map-reset"
              onClick={() => onSelectLocation("all")}
            >
              Show all
            </button>
          </p>
        ) : (
          <p className="seat-map-idle">Pick a chair to filter by area.</p>
        )}
      </div>
    </div>
  );
}
