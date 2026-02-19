'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { SNAKES_AND_LADDERS_100, checkSnakeOrLadder, calculateNewPosition } from '@/utils/gameLogic';
import { Users, Trophy, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Snake from '@/components/game/Snake';
import Ladder from '@/components/game/Ladder';
import PlayerPiece from '@/components/game/PlayerPiece';
import Dice from '@/components/game/Dice';

// Helper for delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default function GamePage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [room, setRoom] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const {
        players,
        currentPlayerIndex,
        diceValue,
        isRolling,
        gameStarted,
        winner,
        showQuestionModal,
        currentQuestion,
        addPlayer,
        removePlayer,
        startGame,
        rollDice,
        movePlayer,
        nextTurn,
        showQuestion,
        hideQuestion,
        answerQuestion,
        resetGame,
    } = useGameStore();

    const [playerName, setPlayerName] = useState('');

    useEffect(() => {
        fetchRoom();
        return () => resetGame();
    }, []);

    const fetchRoom = async () => {
        try {
            const response = await fetch(`/api/rooms/${id}`);
            const data = await response.json();
            setRoom(data.room);
        } catch (error) {
            console.error('Failed to fetch room:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddPlayer = () => {
        if (playerName.trim()) {
            addPlayer(playerName);
            setPlayerName('');
        }
    };

    const handleRollDice = async () => {
        if (isRolling || !gameStarted || winner) return;

        rollDice();

        // Wait for dice animation
        await sleep(1000);

        const state = useGameStore.getState();
        const { players, currentPlayerIndex, diceValue } = state;

        const player = players[currentPlayerIndex];
        const moveCount = diceValue || 0;
        let currentPos = player.position;

        // Step-by-step movement animation
        for (let i = 0; i < moveCount; i++) {
            if (currentPos >= 100) break;
            currentPos++;
            movePlayer(player.id, currentPos);
            await sleep(400); // Wait for CSS transition (300ms) + buffer
        }

        // Check for Snake or Ladder at the final position
        const snakeOrLadder = checkSnakeOrLadder(currentPos, SNAKES_AND_LADDERS_100);

        if (snakeOrLadder) {
            // Found a snake or ladder
            await sleep(500);
            if (room?.questions?.length > 0) {
                // Determine question payload
                const randomQuestion = room.questions[Math.floor(Math.random() * room.questions.length)];
                // VERY IMPORTANT: Pass the *destination* of the snake/ladder as targetPosition.
                // - Ladder: target is HIGHER (climb)
                // - Snake: target is LOWER (descend)
                // The answerQuestion logic will decide whether to move us there.
                showQuestion(randomQuestion, player.id, snakeOrLadder.to, snakeOrLadder.type);
            } else {
                // Classic Mode (No Questions)
                // Always take the path
                movePlayer(player.id, snakeOrLadder.to);
                await sleep(800);
                nextTurn();
            }
        } else {
            // Normal square, end turn
            await sleep(500);
            nextTurn();
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-bg font-heading text-primary text-2xl animate-pulse">Loading Adventure...</div>;
    }

    if (!room) {
        return <div className="min-h-screen flex items-center justify-center bg-bg">Room not found</div>;
    }

    return (
        <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
            {/* Header */}
            <header className="w-full max-w-6xl flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.push('/dashboard')} className="p-3 bg-white rounded-2xl shadow-sm hover:shadow-md transition text-primary">
                        <Home />
                    </button>
                    <h1 className="text-3xl md:text-4xl text-primary drop-shadow-sm">{room.name}</h1>
                </div>

                {gameStarted && !winner && (
                    <div className="bg-white px-6 py-2 rounded-full shadow-md border border-primary/10 flex items-center gap-2">
                        <Users className="text-cta" size={20} />
                        <span className="font-bold text-text">{players.length} Adventurers</span>
                    </div>
                )}
            </header>

            {/* Main Game Area */}
            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Left Panel: Game Board */}
                <div className="lg:col-span-8 w-full">
                    <div className="bg-amber-900 rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-[12px] border-amber-950 ring-4 ring-amber-800 relative">
                        <GameBoard players={players} />
                    </div>
                </div>

                {/* Right Panel: Controls & Info */}
                <div className="lg:col-span-4 w-full space-y-6">

                    {!gameStarted ? (
                        // Lobby View
                        <div className="card-playful space-y-6">
                            <h2 className="text-2xl text-center text-primary">Join the Quest!</h2>

                            <div className="space-y-3">
                                {players.map((player) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        key={player.id}
                                        className="flex items-center justify-between p-3 bg-bg rounded-xl"
                                    >
                                        <div className="flex items-center gap-3">
                                            <PlayerPiece color={player.color} initials={player.name[0]} isCurrent={false} />
                                            <span className="font-bold text-lg">{player.name}</span>
                                        </div>
                                        <button onClick={() => removePlayer(player.id)} className="text-red-400 hover:text-red-600 font-bold px-2">✕</button>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={playerName}
                                    onChange={(e) => setPlayerName(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddPlayer()}
                                    placeholder="Enter name..."
                                    className="flex-1 px-4 py-3 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl focus:border-primary focus:outline-none transition-colors"
                                    disabled={players.length >= 6}
                                />
                                <button
                                    onClick={handleAddPlayer}
                                    disabled={!playerName.trim()}
                                    className="bg-primary hover:bg-primary-light text-white p-3 rounded-xl disabled:opacity-50 transition-colors"
                                >
                                    <span className="font-bold text-xl">+</span>
                                </button>
                            </div>

                            <button
                                onClick={startGame}
                                disabled={players.length < 2}
                                className="w-full btn-cta text-xl py-4"
                            >
                                Start Adventure
                            </button>
                        </div>
                    ) : winner ? (
                        // Winner View
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="card-playful text-center space-y-6 border-4 border-yellow-400"
                        >
                            <Trophy size={64} className="text-yellow-400 mx-auto" />
                            <div>
                                <h2 className="text-3xl text-primary mb-2">Victory!</h2>
                                <p className="text-gray-500">The winner is</p>
                            </div>

                            <div className="py-4">
                                <div className="inline-block p-4 rounded-full bg-yellow-100 mb-4">
                                    <PlayerPiece color={winner.color} initials={winner.name[0]} isCurrent={true} />
                                </div>
                                <h3 className="text-4xl font-bold" style={{ color: winner.color }}>{winner.name}</h3>
                            </div>

                            <button
                                onClick={() => {
                                    resetGame();
                                    router.push('/dashboard');
                                }}
                                className="w-full btn-primary"
                            >
                                Play Again
                            </button>
                        </motion.div>
                    ) : (
                        // Game Controls
                        <div className="space-y-6">
                            {/* Turn Indicator */}
                            <div className="card-playful text-center relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
                                    <motion.div
                                        className="h-full bg-cta"
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 10, ease: "linear" }}
                                        key={currentPlayerIndex} // Reset on turn change
                                    />
                                </div>

                                <h3 className="text-gray-400 uppercase tracking-widest text-xs font-bold mb-4 mt-2">Current Turn</h3>

                                <div className="flex flex-col items-center gap-4 mb-6">
                                    <PlayerPiece
                                        color={players[currentPlayerIndex].color}
                                        initials={players[currentPlayerIndex].name[0]}
                                        isCurrent={true}
                                    />
                                    <h2 className="text-3xl font-bold text-text">{players[currentPlayerIndex].name}</h2>
                                </div>

                                <div className="flex justify-center">
                                    <Dice
                                        value={diceValue}
                                        rolling={isRolling}
                                        onRoll={handleRollDice}
                                    />
                                </div>

                                <p className="mt-4 text-sm text-gray-400 font-body">
                                    {isRolling ? "Rolling..." : "Click dice to roll"}
                                </p>
                            </div>

                            {/* Leaderboard */}
                            <div className="bg-white/50 rounded-2xl p-4">
                                <h4 className="font-bold text-gray-400 text-sm mb-3 uppercase">Leaderboard</h4>
                                <div className="space-y-2">
                                    {[...players].sort((a, b) => b.position - a.position).map((p, i) => (
                                        <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-white shadow-sm border border-white/50">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-gray-300 w-4">#{i + 1}</span>
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                                                <span className="text-sm font-bold opacity-80">{p.name}</span>
                                            </div>
                                            <span className="font-mono text-sm font-bold text-primary">{p.position}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* Question Modal */}
            <AnimatePresence>
                {showQuestionModal && currentQuestion && (
                    <QuestionModal
                        question={currentQuestion}
                        onAnswer={answerQuestion}
                        onClose={hideQuestion}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

// Playful Game Board
function GameBoard({ players }: { players: any[] }) {
    return (
        <div className="relative aspect-square">
            {/* Grid */}
            <div className="grid grid-cols-10 grid-rows-10 h-full w-full rounded-2xl overflow-hidden shadow-inner bg-bg">
                {Array.from({ length: 100 }, (_, i) => {
                    const gridRow = Math.floor(i / 10); // 0 = top row, 9 = bottom row
                    const gridCol = i % 10;

                    // Board row from bottom: row 0 = bottom, row 9 = top
                    const boardRow = 9 - gridRow;

                    // Zig-zag: even rows (0,2,4...) go left-to-right, odd rows (1,3,5...) go right-to-left
                    const displayNum = boardRow % 2 === 0
                        ? boardRow * 10 + gridCol + 1        // Left to right
                        : boardRow * 10 + (9 - gridCol) + 1; // Right to left

                    // Orange/Yellow Checkerboard
                    const isOrange = (gridRow + gridCol) % 2 === 0;

                    return (
                        <div
                            key={i}
                            className={`relative flex items-center justify-center border border-yellow-600/20 ${isOrange ? 'bg-orange-400' : 'bg-yellow-200'}`}
                        >
                            <span
                                className="absolute top-0.5 left-1 text-xs md:text-base font-extrabold text-amber-900/80"
                                style={{
                                    fontFamily: 'var(--font-comic-neue)',
                                    textShadow: '0 1px 0 rgba(255,255,255,0.5), 0 -1px 0 rgba(0,0,0,0.1)',
                                    WebkitTextStroke: '0.3px rgba(0,0,0,0.15)',
                                }}
                            >
                                {displayNum}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* SVG Overlay for Snakes & Ladders */}
            <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                preserveAspectRatio="xMidYMid meet"
            >
                {SNAKES_AND_LADDERS_100.map((item, i) => {
                    const fromCoords = getCoordinates(item.from);
                    const toCoords = getCoordinates(item.to);

                    // Convert grid coords (0-9) to SVG coords (0-100)
                    // Center of each cell = coord * 10 + 5
                    const x1 = fromCoords.x * 10 + 5;
                    const y1 = fromCoords.y * 10 + 5;
                    const x2 = toCoords.x * 10 + 5;
                    const y2 = toCoords.y * 10 + 5;

                    if (item.type === 'snake') {
                        return <Snake key={`s-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} color="#16A34A" />;
                    } else {
                        return <Ladder key={`l-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} color="#92400E" />;
                    }
                })}
            </svg>

            {/* Players Layer */}
            <div className="absolute inset-0 pointer-events-none">
                {players.map((p) => {
                    const coords = getCoordinates(p.position);
                    return (
                        <motion.div
                            key={p.id}
                            className="absolute w-[10%] h-[10%] flex items-center justify-center transition-all duration-300 pointer-events-none"
                            initial={false}
                            animate={{
                                left: `${coords.x * 10}%`,
                                top: `${coords.y * 10}%`,
                            }}
                            transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        >
                            <div className="relative -top-3">
                                <PlayerPiece color={p.color} initials={p.name[0]} isCurrent={false} />
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

// Helper to get X,Y (0-9) for a number 1-100
function getCoordinates(num: number) {
    if (num <= 0) return { x: 0, y: 9 };
    if (num > 100) return { x: 0, y: 0 };

    const rowFromBottom = Math.floor((num - 1) / 10); // 0-9
    const y = 9 - rowFromBottom; // 9-0

    let x = (num - 1) % 10;

    // Reverse direction on odd-numbered rows from bottom (1, 3, 5...)
    if (rowFromBottom % 2 !== 0) {
        x = 9 - x;
    }

    return { x, y };
}

// Reverse mapping for grid rendering
function getNumberAtIndex(index: number) {
    const y = Math.floor(index / 10); // 0-9 (Top to Bottom)
    const rowFromBottom = 9 - y;
    let x = index % 10;

    if (rowFromBottom % 2 !== 0) {
        x = 9 - x;
    }

    return (rowFromBottom * 10) + x + 1;
}


// Question Modal with Visual Feedback
function QuestionModal({ question, onAnswer, onClose }: { question: any, onAnswer: (a: boolean) => void, onClose: () => void }) {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

    const handleOptionClick = async (index: number) => {
        if (isAnswered) return;

        setSelectedOption(index);
        setIsAnswered(true);

        const correct = index === question.correctAnswer;
        setFeedback(correct ? 'correct' : 'wrong');

        // Play sound effect here if we had one

        // Wait for visual feedback
        await sleep(1500);

        onAnswer(correct);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.5, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border-4 border-white ring-4 ring-primary/20 relative"
            >
                {/* Visual Feedback Overlay */}
                <AnimatePresence>
                    {feedback && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className={`absolute inset-0 z-10 flex flex-col items-center justify-center ${feedback === 'correct' ? 'bg-green-500/90' : 'bg-red-500/90'} text-white`}
                        >
                            <motion.div
                                initial={{ scale: 0.5 }}
                                animate={{ scale: 1.2 }}
                                transition={{ type: "spring" }}
                            >
                                {feedback === 'correct' ? (
                                    <div className="text-9xl mb-4">🎉</div>
                                ) : (
                                    <div className="text-9xl mb-4">😢</div>
                                )}
                            </motion.div>
                            <h2 className="text-5xl font-bold mb-2">{feedback === 'correct' ? 'Correct!' : 'Wrong!'}</h2>
                            <p className="text-xl font-bold opacity-90">
                                {feedback === 'correct'
                                    ? (question.encounterType === 'snake' ? "You dodged the snake!" : "Climbing up!")
                                    : (question.encounterType === 'snake' ? "Sliding down..." : "Oops, stay there!")}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Header */}
                <div className={`p-6 text-center text-white ${question.encounterType === 'snake' ? 'bg-rose-500' : 'bg-primary'}`}>
                    <h2 className="text-3xl font-bold mb-2">
                        {question.encounterType === 'snake' ? '🐍 Oh no! A Snake!' : '🪜 Look! A Ladder!'}
                    </h2>
                    <p className="opacity-90 font-bold">Answer correctly to {question.encounterType === 'snake' ? 'stay safe' : 'climb up'}!</p>
                </div>

                <div className="p-8">
                    <h3 className="text-2xl text-center font-bold text-gray-800 mb-8">{question.text}</h3>

                    <div className="grid gap-4">
                        {question.options.map((opt: string, i: number) => {
                            // Determine style based on state
                            let buttonStyle = "border-gray-100 hover:border-primary hover:bg-indigo-50";

                            if (isAnswered) {
                                if (i === question.correctAnswer) {
                                    buttonStyle = "border-green-500 bg-green-50";
                                } else if (i === selectedOption) {
                                    buttonStyle = "border-red-500 bg-red-50";
                                } else {
                                    buttonStyle = "opacity-50 border-gray-100";
                                }
                            }

                            return (
                                <button
                                    key={i}
                                    onClick={() => handleOptionClick(i)}
                                    disabled={isAnswered}
                                    className={`w-full text-left p-4 rounded-xl border-2 transition-all group flex items-center gap-3 ${buttonStyle}`}
                                >
                                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-colors ${isAnswered && i === question.correctAnswer ? "bg-green-500 text-white" :
                                        isAnswered && i === selectedOption ? "bg-red-500 text-white" :
                                            "bg-gray-100 text-gray-500 group-hover:bg-primary group-hover:text-white"
                                        }`}>
                                        {String.fromCharCode(65 + i)}
                                    </span>
                                    <span className="font-bold text-gray-700 text-lg">{opt}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
