export function LatticeDiagram({
  ions = ["Na⁺", "Cl⁻"],
}: {
  ions?: readonly [string, string];
}) {
  return (
    <svg
      className="bond-svg"
      role="img"
      aria-label={`Two-dimensional slice of a repeating lattice of alternating ${ions.join(" and ")} ions`}
      viewBox="0 0 420 220"
    >
      <title>Alternating ions in a lattice slice</title>
      {Array.from({ length: 24 }, (_, i) => {
        const x = 68 + (i % 6) * 57,
          y = 37 + Math.floor(i / 6) * 47,
          kind = (i + Math.floor(i / 6)) % 2;
        return (
          <g key={`${x}-${y}`}>
            <circle
              cx={x}
              cy={y}
              r="19"
              fill={kind ? "#b3dfd6" : "#f2d8ae"}
              stroke={kind ? "#33736b" : "#8b631f"}
            />
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fill="#172724"
              fontSize="14"
            >
              {ions[kind]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
