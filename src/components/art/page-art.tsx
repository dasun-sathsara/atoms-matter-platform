// Pictures for the course tool pages.
import { colors, ink, Particle } from "./parts";

export function GlossaryArt() {
  const tile = (x: number, y: number, symbol: string, fill: string) => (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={72}
        height={80}
        rx={10}
        fill={fill}
        stroke={ink}
        strokeWidth={4}
      />
      <text
        x={36}
        y={52}
        textAnchor="middle"
        fontSize={30}
        fontWeight={800}
        fill={ink}
      >
        {symbol}
      </text>
    </g>
  );
  return (
    <svg className="head-art" viewBox="0 0 260 130" aria-hidden="true">
      {tile(6, 28, "Na", colors.sodium)}
      {tile(94, 6, "O", colors.oxygen)}
      {tile(182, 34, "Cl", colors.chloride)}
    </svg>
  );
}

export function ForumArt() {
  return (
    <svg className="head-art" viewBox="0 0 260 130" aria-hidden="true">
      <g stroke={ink} strokeWidth={4} strokeLinejoin="round">
        <path
          d="M20 12H140Q156 12 156 28V66Q156 82 140 82H68L36 108V82Q20 80 20 66V28Q20 12 20 12Z"
          fill="#fff"
        />
        <path
          d="M118 46H228Q244 46 244 62V94Q244 108 228 108H222V126L196 108H134Q118 108 118 94Z"
          fill="#ffc933"
        />
      </g>
      <Particle x={58} y={46} r={16} fill={colors.sodium} />
      <Particle x={112} y={46} r={16} fill={colors.chloride} />
      <g fill={ink}>
        {[156, 181, 206].map((x) => (
          <circle key={x} cx={x} cy={78} r={6} />
        ))}
      </g>
    </svg>
  );
}

export function JournalArt() {
  return (
    <svg className="head-art" viewBox="0 0 260 130" aria-hidden="true">
      <g stroke={ink} strokeWidth={4} strokeLinejoin="round">
        <path d="M130 24Q80 6 22 20V114Q80 100 130 118Z" fill="#fff" />
        <path d="M130 24Q180 6 238 20V114Q180 100 130 118Z" fill="#fff" />
      </g>
      <g stroke="#b4b8e4" strokeWidth={4} strokeLinecap="round">
        <path d="M40 44Q76 38 112 48M40 64Q76 58 112 68M40 84Q76 78 100 86" />
      </g>
      <g fill="none" stroke={ink} strokeWidth={2.5}>
        <circle cx={184} cy={66} r={30} />
      </g>
      <Particle x={184} y={66} r={13} fill={colors.oxygen} />
      <Particle x={184} y={36} r={7} fill={colors.electron} />
      <Particle x={210} y={81} r={7} fill={colors.electron} />
      <Particle x={158} y={81} r={7} fill={colors.electron} />
    </svg>
  );
}

// A conical flask whose liquid height shows submitted mastery.
export function Flask({ level }: { level: number }) {
  const outline =
    "M78 14H142M88 14V86L30 196Q20 218 46 218H174Q200 218 190 196L132 86V14";
  const top = 214 - (Math.min(100, Math.max(0, level)) / 100) * 150;
  return (
    <svg className="flask" viewBox="0 0 220 232" aria-hidden="true">
      <defs>
        <clipPath id="flask-inside">
          <path d="M88 14H132V86L190 196Q200 218 174 218H46Q20 218 30 196L88 86Z" />
        </clipPath>
      </defs>
      <path
        d="M88 14H132V86L190 196Q200 218 174 218H46Q20 218 30 196L88 86Z"
        fill="#ffffff"
      />
      {level > 0 && (
        <g clipPath="url(#flask-inside)">
          <path
            d={`M0 ${top}Q55 ${top - 9} 110 ${top}T220 ${top}V232H0Z`}
            fill="#2fd9a4"
          />
          {[
            [70, 204],
            [122, 190],
            [150, 208],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={6} fill="#fff" opacity={0.7} />
          ))}
        </g>
      )}
      <path
        d={outline}
        fill="none"
        stroke={ink}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Beaker({ step }: { step: number }) {
  const top = 92 - step * 22;
  return (
    <svg className="beaker" viewBox="0 0 100 100" aria-hidden="true">
      <rect x={22} y={top} width={56} height={92 - top} fill="#5fd0fa" />
      <path
        d="M14 14Q22 14 22 24V84Q22 92 30 92H70Q78 92 78 84V24Q78 14 86 14"
        fill="none"
        stroke={ink}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </svg>
  );
}
