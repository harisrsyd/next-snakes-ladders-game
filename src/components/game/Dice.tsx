'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function Dice({ value, rolling, onRoll }: { value: number | null, rolling: boolean, onRoll: () => void }) {
    return (
        <button
            onClick={onRoll}
            disabled={rolling}
            className={`relative w-24 h-24 perspective-1000 transition-transform active:scale-95 ${rolling ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-105'}`}
        >
            <motion.div
                className="w-full h-full bg-white rounded-2xl shadow-[0_10px_0_#e5e7eb] border-2 border-gray-100 flex items-center justify-center text-4xl font-bold text-indigo-600 relative overflow-hidden"
                animate={rolling ? {
                    rotateX: [0, 360, 720, 1080],
                    rotateY: [0, 360, 720, 1080],
                    y: [0, -20, 0]
                } : {
                    rotateX: 0,
                    rotateY: 0,
                    y: 0
                }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
            >
                {value ? (
                    <div className="grid grid-cols-3 grid-rows-3 gap-1 p-4 w-full h-full">
                        {/* Simplified dot rendering logic for 1-6 */}
                        {getDots(value).map((isActive, i) => (
                            <div key={i} className={`rounded-full ${isActive ? 'bg-indigo-600' : 'bg-transparent'}`} />
                        ))}
                    </div>
                ) : (
                    <span className="text-sm font-body text-gray-400">ROLL</span>
                )}
            </motion.div>
        </button>
    );
}

function getDots(value: number) {
    const patterns = [
        [0, 0, 0, 0, 1, 0, 0, 0, 0], // 1
        [1, 0, 0, 0, 0, 0, 0, 0, 1], // 2
        [1, 0, 0, 0, 1, 0, 0, 0, 1], // 3
        [1, 0, 1, 0, 0, 0, 1, 0, 1], // 4
        [1, 0, 1, 0, 1, 0, 1, 0, 1], // 5
        [1, 0, 1, 1, 0, 1, 1, 0, 1]  // 6
    ];
    return patterns[value - 1] || patterns[0];
}
