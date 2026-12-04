import { shellCounts } from "@/lib/chemistry/first-twenty";
export default function ShellDiagram({
  symbol,
  electrons,
}: {
  symbol: string;
  electrons: number;
}) {
  const counts = shellCounts(electrons);
  return (
    <svg
      role="img"
      aria-label={`${symbol}; occupied shells contain ${counts.join(", ") || "zero"} electrons. Rings mark energy levels.`}
      viewBox="0 0 300 270"
      className="shell-diagram"
    >
      <title>Electron shell count</title>
      {[31, 56, 83, 110].map((radius, level) => (
        <g key={radius}>
          <circle
            cx="150"
            cy="135"
            r={radius}
            fill="none"
            stroke={counts[level] ? "#5e928b" : "#b2c2bd"}
            strokeDasharray={counts[level] ? undefined : "3 5"}
          />
          <text x={155 + radius} y="132" fontSize="11" fill="#3c5651">
            {"KLMN"[level]}
          </text>
          {Array.from({ length: counts[level] ?? 0 }, (_, i) => {
            const angle =
              (2 * Math.PI * i) / counts[level] - Math.PI / 2 + level * 0.19;
            return (
              <circle
                key={angle}
                cx={150 + radius * Math.cos(angle)}
                cy={135 + radius * Math.sin(angle)}
                r="5"
                fill="#0e6b6b"
                stroke="white"
                strokeWidth="1.2"
              />
            );
          })}
        </g>
      ))}
      <circle cx="150" cy="135" r="22" fill="#e9c38d" />
      <text
        x="150"
        y="142"
        textAnchor="middle"
        fontSize="19"
        fontWeight="700"
        fill="#172724"
      >
        {symbol}
      </text>
    </svg>
  );
}
