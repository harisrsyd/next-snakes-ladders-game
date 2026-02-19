'use client';

import { motion } from 'framer-motion';

export default function PlayerPiece({ color, initials, isCurrent }: { color: string, initials: string, isCurrent: boolean }) {
    return (
        <motion.div
            layoutId={`player-${color}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white z-20 ${isCurrent ? 'ring-4 ring-yellow-400 ring-opacity-50' : ''}`}
            style={{
                backgroundColor: color,
                background: `radial-gradient(circle at 30% 30%, ${color}, #000)`,
            }}
        >
            <span className="text-white font-bold text-xs drop-shadow-md">{initials}</span>
            {isCurrent && (
                <motion.div
                    className="absolute -inset-1 rounded-full border-2 border-white opacity-50"
                    animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                />
            )}
        </motion.div>
    );
}
