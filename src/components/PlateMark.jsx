import "./PlateMark.css";

// Three overlapping ink plates. A side missing from `lanes` is left empty.
const DIRECTIONS = {
  liberal: [-0.87, -0.5],
  conservative: [0.87, -0.5],
  neutral: [0, 1],
};
const RADIUS = 13;
const SPREAD = 6;

export default function PlateMark({
  lanes = Object.keys(DIRECTIONS),
  size = 40,
}) {
  return (
    <svg
      className="plate-mark"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
    >
      {Object.entries(DIRECTIONS).map(([lane, [x, y]]) => (
        <circle
          key={lane}
          data-lane={lane}
          data-missing={!lanes.includes(lane) || undefined}
          cx={24 + x * SPREAD}
          cy={24 + y * SPREAD}
          r={RADIUS}
        />
      ))}
    </svg>
  );
}
