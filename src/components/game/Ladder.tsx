// Ladder SVG element - renders inside a parent <svg viewBox="0 0 100 100">
// x1,y1 = center of "from" square, x2,y2 = center of "to" square
export default function LadderPath({ x1, y1, x2, y2, color = '#92400E' }: {
    x1: number, y1: number, x2: number, y2: number, color?: string
}) {
    // Direction vector
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);

    // Perpendicular (normal) vector for rail spacing
    const nx = -dy / len;
    const ny = dx / len;
    const railGap = 1.2; // Half-width between rails

    // Left rail
    const lx1 = x1 + nx * railGap;
    const ly1 = y1 + ny * railGap;
    const lx2 = x2 + nx * railGap;
    const ly2 = y2 + ny * railGap;

    // Right rail
    const rx1 = x1 - nx * railGap;
    const ry1 = y1 - ny * railGap;
    const rx2 = x2 - nx * railGap;
    const ry2 = y2 - ny * railGap;

    // Rungs
    const rungCount = Math.max(2, Math.floor(len / 6));
    const rungs = [];
    for (let i = 1; i <= rungCount; i++) {
        const t = i / (rungCount + 1);
        const rLx = lx1 + (lx2 - lx1) * t;
        const rLy = ly1 + (ly2 - ly1) * t;
        const rRx = rx1 + (rx2 - rx1) * t;
        const rRy = ry1 + (ry2 - ry1) * t;
        rungs.push({ rLx, rLy, rRx, rRy });
    }

    const rungColor = '#D97706'; // Warm amber for rungs

    return (
        <g>
            {/* Shadow */}
            <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1={rx1} y1={ry1} x2={rx2} y2={ry2} stroke="rgba(0,0,0,0.15)" strokeWidth="1.5" strokeLinecap="round" />

            {/* Rails */}
            <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke={color} strokeWidth="1.2" strokeLinecap="round" />
            <line x1={rx1} y1={ry1} x2={rx2} y2={ry2} stroke={color} strokeWidth="1.2" strokeLinecap="round" />

            {/* Rungs */}
            {rungs.map((r, i) => (
                <line
                    key={i}
                    x1={r.rLx} y1={r.rLy}
                    x2={r.rRx} y2={r.rRy}
                    stroke={color}
                    strokeWidth="0.8"
                    strokeLinecap="round"
                />
            ))}

            {/* Rail highlights */}
            <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" strokeLinecap="round" />
            <line x1={rx1} y1={ry1} x2={rx2} y2={ry2} stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" strokeLinecap="round" />
        </g>
    );
}
