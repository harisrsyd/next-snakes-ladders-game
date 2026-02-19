'use client';

import { create } from 'zustand';

interface Player {
    id: string;
    name: string;
    position: number;
    color: string;
    avatar: number;
}

interface GameState {
    players: Player[];
    currentPlayerIndex: number;
    diceValue: number | null;
    isRolling: boolean;
    gameStarted: boolean;
    winner: Player | null;

    // Question Modal State
    showQuestionModal: boolean;
    currentQuestion: any | null;
    pendingMovement: { playerId: string; targetPosition: number; encounterType: 'snake' | 'ladder' } | null;

    // Actions
    addPlayer: (name: string) => void;
    removePlayer: (id: string) => void;
    startGame: () => void;
    rollDice: () => void;
    movePlayer: (playerId: string, newPosition: number) => void;
    nextTurn: () => void;
    showQuestion: (question: any, playerId: string, targetPosition: number, encounterType: 'snake' | 'ladder') => void;
    hideQuestion: () => void;
    answerQuestion: (isCorrect: boolean) => void;
    resetGame: () => void;
}

const PLAYER_COLORS = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#6BCF7F', '#A78BFA', '#FB923C'];
const AVATAR_COUNT = 6;

export const useGameStore = create<GameState>((set, get) => ({
    players: [],
    currentPlayerIndex: 0,
    diceValue: null,
    isRolling: false,
    gameStarted: false,
    winner: null,
    showQuestionModal: false,
    currentQuestion: null,
    pendingMovement: null,

    addPlayer: (name: string) => {
        const { players } = get();
        if (players.length >= 6) return;

        const newPlayer: Player = {
            id: `player-${Date.now()}`,
            name,
            position: 0,
            color: PLAYER_COLORS[players.length],
            avatar: (players.length % AVATAR_COUNT) + 1,
        };

        set({ players: [...players, newPlayer] });
    },

    removePlayer: (id: string) => {
        set(state => ({
            players: state.players.filter(p => p.id !== id),
        }));
    },

    startGame: () => {
        const { players } = get();
        if (players.length < 2) return;
        set({ gameStarted: true });
    },

    rollDice: () => {
        set({ isRolling: true });

        // Simulate dice roll animation
        setTimeout(() => {
            const value = Math.floor(Math.random() * 6) + 1;
            set({ diceValue: value, isRolling: false });
        }, 500);
    },

    movePlayer: (playerId: string, newPosition: number) => {
        set(state => ({
            players: state.players.map(p =>
                p.id === playerId ? { ...p, position: newPosition } : p
            ),
        }));

        // Check for winner
        if (newPosition === 100) {
            const winner = get().players.find(p => p.id === playerId);
            set({ winner });
        }
    },

    nextTurn: () => {
        set(state => ({
            currentPlayerIndex: (state.currentPlayerIndex + 1) % state.players.length,
            diceValue: null,
        }));
    },

    showQuestion: (question: any, playerId: string, targetPosition: number, encounterType: 'snake' | 'ladder') => {
        set({
            showQuestionModal: true,
            currentQuestion: { ...question, encounterType }, // Attach encounter type to question for UI
            pendingMovement: { playerId, targetPosition, encounterType },
        });
    },

    hideQuestion: () => {
        set({
            showQuestionModal: false,
            currentQuestion: null,
            pendingMovement: null,
        });
    },

    answerQuestion: (isCorrect: boolean) => {
        const { pendingMovement } = get();
        if (!pendingMovement) return;

        const { playerId, targetPosition, encounterType } = pendingMovement;

        // Logic based on ENCOUNTER TYPE (not just question type)
        if (encounterType === 'ladder') {
            // Ladder: correct = climb, wrong = stay
            if (isCorrect) {
                get().movePlayer(playerId, targetPosition);
            }
        } else if (encounterType === 'snake') {
            // Snake: correct = stay, wrong = descend (targetPosition is the bottom of snake)
            // Wait, if snake, targetPosition IS the destination (bottom).
            // So if WRONG, we move to targetPosition.

            if (!isCorrect) {
                get().movePlayer(playerId, targetPosition);
            }
        }

        get().hideQuestion();
        get().nextTurn();
    },

    resetGame: () => {
        set({
            players: [],
            currentPlayerIndex: 0,
            diceValue: null,
            isRolling: false,
            gameStarted: false,
            winner: null,
            showQuestionModal: false,
            currentQuestion: null,
            pendingMovement: null,
        });
    },
}));
