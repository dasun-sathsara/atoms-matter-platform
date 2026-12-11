import { Bulb, colors, ink, Particle, Water } from "./parts";

// One opening picture per lesson. Motion is CSS only (see theme.css) and stops
// under the reduced-motion setting.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const caption = (x: number, text: string) => (
  <text x={x} y={226} textAnchor="middle" className="scene-caption">
    {text}
  </text>
);

const gas = [
  [604, 66],
  [668, 58],
  [730, 80],
  [630, 112],
  [700, 126],
  [598, 156],
  [662, 164],
  [734, 158],
  [722, 46],
];

function States() {
  const box = (x: number) => (
    <rect x={x} y={20} width={214} height={176} rx={16} className="scene-box" />
  );
  return (
    <>
      {box(30)}
      {box(293)}
      {box(556)}
      {range(20).map((i) => (
        <g
          key={i}
          transform={`translate(${77 + (i % 5) * 30} ${97 + Math.floor(i / 5) * 28})`}
        >
          <g className="a-shake" style={{ animationDelay: `${-i * 0.07}s` }}>
            <Particle r={14} fill={colors.water} />
          </g>
        </g>
      ))}
      {range(20).map((i) => (
        <g
          key={i}
          transform={`translate(${324 + (i % 7) * 26 + (i % 2) * 8} ${178 - Math.floor(i / 7) * 27})`}
        >
          <g className="a-drift" style={{ animationDelay: `${-i * 0.43}s` }}>
            <Particle r={14} fill={colors.water} />
          </g>
        </g>
      ))}
      {gas.map(([x, y], i) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
          <g className="a-roam" style={{ animationDelay: `${-i * 0.71}s` }}>
            <Particle r={14} fill={colors.water} />
          </g>
        </g>
      ))}
      {caption(137, "Solid")}
      {caption(400, "Liquid")}
      {caption(663, "Gas")}
    </>
  );
}

function Separation() {
  return (
    <>
      <path
        d="M270 24H530L430 118V180H370V118Z"
        fill="#fff"
        opacity=".14"
        stroke={ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d="M300 62H500"
        stroke="#fff"
        strokeWidth={5}
        strokeDasharray="10 9"
      />
      {range(7).map((i) => (
        <Particle
          key={i}
          x={322 + i * 26}
          y={46 - (i % 2) * 5}
          r={13}
          fill={colors.sodium}
        />
      ))}
      {range(5).map((i) => (
        <g key={i} transform={`translate(${386 + (i % 3) * 14} 70)`}>
          <g className="a-fall" style={{ animationDelay: `${-i * 0.5}s` }}>
            <Particle r={7} fill={colors.water} />
          </g>
        </g>
      ))}
      <path
        d="M336 150V196Q336 210 350 210H450Q464 210 464 196V150"
        fill="none"
        stroke={ink}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <rect x={340} y={180} width={120} height={27} fill={colors.water} />
      <g className="scene-caption">
        <text x={252} y={56} textAnchor="end">
          Residue stays
        </text>
        <text x={252} y={196} textAnchor="end">
          Filtrate passes
        </text>
        <path d="M262 50H306M268 190H330" stroke="#fff" strokeWidth={3} />
      </g>
    </>
  );
}

function Atom({
  x,
  neutrons,
  name,
}: {
  x: number;
  neutrons: number;
  name: string;
}) {
  const nucleons = range(6 + neutrons);
  return (
    <>
      <g transform={`translate(${x} 104)`}>
        {[52, 88].map((r) => (
          <circle key={r} r={r} className="scene-ring" />
        ))}
        {nucleons.map((i) => {
          const angle = i * 2.4;
          const radius = Math.sqrt(i) * 7.5;
          return (
            <Particle
              key={i}
              x={Math.round(Math.cos(angle) * radius)}
              y={Math.round(Math.sin(angle) * radius)}
              r={9}
              fill={i % 2 === 0 && i < 12 ? colors.proton : colors.neutron}
            />
          );
        })}
        <g className="a-orbit">
          <Particle x={52} r={9} fill={colors.electron} />
          <Particle x={-52} r={9} fill={colors.electron} />
        </g>
        <g className="a-orbit-slow">
          {range(4).map((i) => (
            <Particle
              key={i}
              x={Math.round(Math.cos((i * Math.PI) / 2) * 88)}
              y={Math.round(Math.sin((i * Math.PI) / 2) * 88)}
              r={9}
              fill={colors.electron}
            />
          ))}
        </g>
      </g>
      {caption(x, name)}
    </>
  );
}

function Shells() {
  const counts = [2, 8, 8, 2];
  return (
    <>
      <g transform="translate(400 112)">
        {counts.map((count, level) => {
          const r = 34 + level * 24;
          return (
            <g key={r}>
              <circle r={r} className="scene-ring" />
              <g className={level % 2 ? "a-orbit-slow" : "a-orbit"}>
                {range(count).map((i) => {
                  const angle = (i / count) * Math.PI * 2 + level * 0.4;
                  return (
                    <Particle
                      key={i}
                      x={Math.round(Math.cos(angle) * r)}
                      y={Math.round(Math.sin(angle) * r)}
                      r={7.5}
                      fill={colors.electron}
                    />
                  );
                })}
              </g>
            </g>
          );
        })}
        <Particle r={20} fill={colors.proton} label="Ca" />
      </g>
      <text x={120} y={118} textAnchor="middle" className="scene-formula">
        2,8,8,2
      </text>
      <text x={680} y={118} textAnchor="middle" className="scene-caption">
        Calcium, 20
      </text>
    </>
  );
}

const first20 = [
  "H1,1 He1,8",
  "Li2,1 Be2,2 B2,3 C2,4 N2,5 O2,6 F2,7 Ne2,8",
  "Na3,1 Mg3,2 Al3,3 Si3,4 P3,5 S3,6 Cl3,7 Ar3,8",
  "K4,1 Ca4,2",
]
  .join(" ")
  .split(" ")
  .map((entry) => {
    const [, symbol, period, group] = /^([A-Za-z]+)(\d),(\d)$/.exec(
      entry,
    ) as RegExpExecArray;
    return { symbol, period: Number(period), group: Number(group) };
  });
const groupFill = [
  "#ffc933",
  "#ffa94d",
  "#fff",
  "#fff",
  "#fff",
  "#fff",
  "#7ee2bd",
  "#c9a6ff",
];

function Periodic() {
  return (
    <>
      {first20.map(({ symbol, period, group }, i) => (
        <g
          key={symbol}
          transform={`translate(${180 + (group - 1) * 56} ${12 + (period - 1) * 54})`}
        >
          <g className="a-pop" style={{ animationDelay: `${i * 0.12}s` }}>
            <rect
              width={50}
              height={48}
              rx={7}
              fill={groupFill[group - 1]}
              stroke={ink}
              strokeWidth={3}
            />
            <text
              x={25}
              y={32}
              textAnchor="middle"
              fontSize={20}
              fontWeight={700}
              fill={ink}
            >
              {symbol}
            </text>
          </g>
        </g>
      ))}
    </>
  );
}

function Valency() {
  return (
    <>
      <g className="a-join-left">
        <Particle x={290} y={104} r={46} fill={colors.chloride} label="Cl⁻" />
      </g>
      <Particle x={400} y={104} r={60} fill={colors.sodium} label="Mg²⁺" />
      <g className="a-join-right">
        <Particle x={510} y={104} r={46} fill={colors.chloride} label="Cl⁻" />
      </g>
      <text x={400} y={222} textAnchor="middle" className="scene-formula">
        MgCl₂
      </text>
    </>
  );
}

function Transfer() {
  const shell = (x: number, count: number) =>
    range(count).map((i) => {
      const angle = (i / 8) * Math.PI * 2 + (x < 400 ? 0 : Math.PI + 0.785);
      return (
        <Particle
          key={i}
          x={x + Math.round(Math.cos(angle) * 78)}
          y={104 + Math.round(Math.sin(angle) * 78)}
          r={8}
          fill={colors.electron}
        />
      );
    });
  return (
    <>
      <circle cx={270} cy={104} r={78} className="scene-ring" />
      <circle cx={530} cy={104} r={78} className="scene-ring" />
      <Particle x={270} y={104} r={44} fill={colors.sodium} label="Na" />
      <Particle x={530} y={104} r={44} fill={colors.chloride} label="Cl" />
      {shell(530, 7)}
      <g className="a-transfer">
        <Particle x={348} y={104} r={9} fill="#fff" />
      </g>
      {caption(270, "Gives one electron")}
      {caption(530, "Takes it")}
    </>
  );
}

function Conductivity() {
  return (
    <>
      <path
        d="M240 120V30H370M430 30H560V120"
        fill="none"
        stroke={ink}
        strokeWidth={7}
      />
      <g transform="translate(400 48) scale(.42)">
        <Bulb x={0} y={-40} lit />
      </g>
      <rect
        x={190}
        y={96}
        width={420}
        height={126}
        rx={18}
        fill={colors.water}
      />
      {range(14).map((i) => (
        <g key={i} opacity={0.7}>
          <Water
            x={212 + ((i * 89) % 372)}
            y={112 + ((i * 43) % 92)}
            turn={i * 31}
          />
        </g>
      ))}
      <rect x={228} y={76} width={24} height={132} rx={7} fill="#ff7b7b" />
      <rect x={548} y={76} width={24} height={132} rx={7} fill="#8d95cf" />
      {range(4).map((i) => (
        <g key={i} className="a-to-positive">
          <g style={{ transform: `translateY(${i * 26}px)` }}>
            <Particle
              x={290 + (i % 2) * 60}
              y={122}
              r={15}
              fill={colors.chloride}
              label="−"
            />
          </g>
        </g>
      ))}
      {range(4).map((i) => (
        <g key={i} className="a-to-negative">
          <g style={{ transform: `translateY(${i * 26}px)` }}>
            <Particle
              x={510 - (i % 2) * 60}
              y={126}
              r={13}
              fill={colors.sodium}
              label="+"
            />
          </g>
        </g>
      ))}
      <text x={166} y={110} textAnchor="middle" className="scene-formula">
        +
      </text>
      <text x={634} y={110} textAnchor="middle" className="scene-formula">
        −
      </text>
    </>
  );
}

const scenes: Record<string, [() => React.ReactNode, string]> = {
  "1.1": [
    States,
    "Particles in a solid vibrate in rows, in a liquid they slide past each other, and in a gas they move apart.",
  ],
  "1.2": [
    Separation,
    "A filter holds back large solid particles while water passes into the beaker.",
  ],
  "2.1": [
    () => (
      <>
        <Atom x={250} neutrons={6} name="Carbon-12: 6 neutrons" />
        <Atom x={550} neutrons={8} name="Carbon-14: 8 neutrons" />
      </>
    ),
    "Two carbon isotopes. Both have six protons and six electrons; they differ in neutrons.",
  ],
  "2.2": [
    Shells,
    "A calcium atom with 2, 8, 8 and 2 electrons in its four shells.",
  ],
  "3.1": [
    Periodic,
    "The first twenty elements arranged in four periods and eight groups.",
  ],
  "3.2": [
    Valency,
    "One magnesium ion joins two chloride ions to give magnesium chloride.",
  ],
  "4.1": [
    Transfer,
    "A sodium atom transfers its one outer electron to a chlorine atom.",
  ],
  "4.2": [
    Conductivity,
    "In salt solution, negative ions drift to the positive electrode and positive ions to the negative one, and the bulb lights.",
  ],
};

export function LessonScene({ lesson }: { lesson: string }) {
  const scene = scenes[lesson];
  if (!scene) return null;
  const [Art, label] = scene;
  return (
    <svg
      className="lesson-scene"
      viewBox="0 0 800 240"
      role="img"
      aria-label={label}
    >
      <Art />
    </svg>
  );
}
