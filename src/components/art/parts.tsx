// Shared vector parts for the illustrations. Flat fills, one outline weight,
// charges and symbols written on the particle.
export const ink = "#16143d";
export const colors = {
  sodium: "#ffae2b",
  chloride: "#2fcf98",
  oxygen: "#ff5d73",
  hydrogen: "#ffffff",
  proton: "#ff5d73",
  neutron: "#aeb6e8",
  electron: "#ffd23f",
  water: "#5fd0fa",
  wire: ink,
};

export function Particle({
  x = 0,
  y = 0,
  r,
  fill,
  label,
}: {
  x?: number;
  y?: number;
  r: number;
  fill: string;
  label?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={fill} stroke={ink} strokeWidth={3} />
      <ellipse
        cx={-r * 0.32}
        cy={-r * 0.42}
        rx={r * 0.3}
        ry={r * 0.18}
        fill="#fff"
        opacity={0.55}
      />
      {label && (
        <text
          y={r * 0.34}
          textAnchor="middle"
          fontSize={r * (label.length > 2 ? 0.72 : 0.92)}
          fontWeight={700}
          fill={ink}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export function Water({ x = 0, y = 0, turn = 0 }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${turn})`}
      stroke={ink}
      strokeWidth={2}
    >
      <circle cx={-10} cy={9} r={7.5} fill={colors.hydrogen} />
      <circle cx={10} cy={9} r={7.5} fill={colors.hydrogen} />
      <circle r={12} fill={colors.oxygen} />
    </g>
  );
}

export function Bulb({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {lit && (
        <g stroke="#ffe37a" strokeWidth={9} strokeLinecap="round">
          <path d="M-80-6H-108M80-6H108M-58-62L-80-84M58-62L80-84M0-82V-106" />
        </g>
      )}
      <path
        d="M-52-4C-52-36-30-58 0-58S52-36 52-4C52 22 28 34 26 58H-26C-28 34-52 22-52-4Z"
        fill={lit ? "#ffdf4d" : "#cfd5fb"}
        stroke={ink}
        strokeWidth={7}
      />
      <path
        d="M-16 40L-14 0Q-7-14 0 0T14 0L16 40"
        fill="none"
        stroke={ink}
        strokeWidth={4}
      />
      <rect
        x={-28}
        y={58}
        width={56}
        height={28}
        rx={7}
        fill="#8d95cf"
        stroke={ink}
        strokeWidth={7}
      />
    </g>
  );
}

const emblemColors = ["#ffc933", "#2fd9a4", "#6ea8ff", "#ff7a7a"];

export function UnitEmblem({ week }: { week: number }) {
  const index = (week - 1) % 4;
  return (
    <svg className="emblem" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r={96} fill={emblemColors[index]} stroke={ink} strokeWidth={5} />
      {index === 0 && (
        <>
          <Particle x={-32} y={24} r={30} fill="#fff" />
          <Particle x={32} y={28} r={26} fill={colors.oxygen} />
          <Particle x={4} y={-30} r={34} fill="#4a7dff" />
        </>
      )}
      {index === 1 && (
        <>
          {[44, 72].map((r) => (
            <circle key={r} r={r} fill="none" stroke={ink} strokeWidth={3} />
          ))}
          <Particle r={24} fill={colors.sodium} />
          <Particle x={44} r={9} fill="#fff" />
          <Particle x={-44} r={9} fill="#fff" />
          {[0, 1, 2, 3, 4].map((n) => (
            <Particle
              key={n}
              x={Math.round(Math.cos(n * 1.257) * 72)}
              y={Math.round(Math.sin(n * 1.257) * 72)}
              r={9}
              fill="#fff"
            />
          ))}
        </>
      )}
      {index === 2 &&
        [0, 1, 2, 3].flatMap((row) =>
          [0, 1, 2, 3, 4]
            .filter((col) => row > 0 || col === 0 || col === 4)
            .map((col) => (
              <rect
                key={`${row}${col}`}
                x={-66 + col * 27}
                y={-52 + row * 27}
                width={23}
                height={23}
                rx={4}
                fill={col === 0 ? "#ffc933" : col === 4 ? "#7a2ccf" : "#ffffff"}
                stroke={ink}
                strokeWidth={3}
              />
            )),
        )}
      {index === 3 && (
        <>
          <Particle x={-26} r={44} fill="#ffc933" />
          <Particle x={36} r={38} fill={colors.chloride} />
          <Particle x={6} y={-33} r={9} fill="#fff" />
          <Particle x={6} y={33} r={9} fill="#fff" />
        </>
      )}
    </svg>
  );
}
