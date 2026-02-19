// Snake SVG element - renders inside a parent <svg viewBox="0 0 100 100">
// x1,y1 = center of "from" square, x2,y2 = center of "to" square (in 0-100 coordinate space)
export default function SnakePath({ x1, y1, x2, y2, color = '#10B981' }: {
    x1: number, y1: number, x2: number, y2: number, color?: string
}) {
    // Midpoint
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;

    // Perpendicular offset for the S-curve (gives "wiggly" effect)
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const nx = -dy / len; // Normal vector
    const ny = dx / len;
    const curveAmount = len * 0.15; // How much to bulge

    // Two control points for an S-shaped cubic bezier
    const cp1x = x1 + dx * 0.25 + nx * curveAmount;
    const cp1y = y1 + dy * 0.25 + ny * curveAmount;
    const cp2x = x1 + dx * 0.75 - nx * curveAmount;
    const cp2y = y1 + dy * 0.75 - ny * curveAmount;

    const pathD = `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`;

    return (
        <g>
            {/* Shadow */}
            <path d={pathD} fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="2.8" strokeLinecap="round" />
            {/* Main body */}
            <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
            {/* Stripe pattern */}
            <path d={pathD} fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="2" strokeLinecap="round" strokeDasharray="1.5 2.5" />
            {/* Belly highlight */}
            <path d={pathD} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" strokeLinecap="round" />

            {/* Head (at "from" position - the top of the snake) */}
            <circle cx={x1} cy={y1} r="2" fill={color} stroke="rgba(0,0,0,0.3)" strokeWidth="0.3" />
            {/* Eyes */}
            <circle cx={x1 - 0.6} cy={y1 - 0.6} r="0.6" fill="white" />
            <circle cx={x1 - 0.6} cy={y1 - 0.6} r="0.3" fill="black" />
            <circle cx={x1 + 0.6} cy={y1 - 0.6} r="0.6" fill="white" />
            <circle cx={x1 + 0.6} cy={y1 - 0.6} r="0.3" fill="black" />

            {/* Tail (at "to" position - tapers) */}
            <circle cx={x2} cy={y2} r="0.6" fill={color} />
        </g>
    );
}
