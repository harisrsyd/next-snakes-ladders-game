export interface Position {
    x: number;
    y: number;
}

export interface SnakeOrLadder {
    from: number;
    to: number;
    type: 'snake' | 'ladder';
}

// Default positions for 10x10 board (100 squares)
export const SNAKES_AND_LADDERS_100: SnakeOrLadder[] = [
    // Ladders (climb up)
    { from: 1, to: 38, type: 'ladder' },
    { from: 4, to: 14, type: 'ladder' },
    { from: 9, to: 31, type: 'ladder' },
    { from: 21, to: 42, type: 'ladder' },
    { from: 28, to: 84, type: 'ladder' },
    { from: 36, to: 44, type: 'ladder' },
    { from: 51, to: 67, type: 'ladder' },
    { from: 71, to: 91, type: 'ladder' },
    { from: 80, to: 100, type: 'ladder' },

    // Snakes (slide down)
    { from: 16, to: 6, type: 'snake' },
    { from: 47, to: 26, type: 'snake' },
    { from: 49, to: 11, type: 'snake' },
    { from: 56, to: 53, type: 'snake' },
    { from: 62, to: 19, type: 'snake' },
    { from: 64, to: 60, type: 'snake' },
    { from: 87, to: 24, type: 'snake' },
    { from: 93, to: 73, type: 'snake' },
    { from: 95, to: 75, type: 'snake' },
    { from: 98, to: 78, type: 'snake' },
];

// Convert board position (1-100) to grid coordinates (for 10x10 board)
export function positionToCoordinates(position: number, boardSize: number = 100): Position {
    const gridSize = Math.sqrt(boardSize);
    const adjustedPosition = position - 1; // Convert to 0-indexed

    const row = Math.floor(adjustedPosition / gridSize);
    const col = adjustedPosition % gridSize;

    // Reverse column on odd rows (snake pattern)
    const x = row % 2 === 0 ? col : gridSize - 1 - col;
    const y = Math.floor(gridSize - 1 - row);

    return { x, y };
}

// Convert grid coordinates to board position
export function coordinatesToPosition(x: number, y: number, boardSize: number = 100): number {
    const gridSize = Math.sqrt(boardSize);
    const row = gridSize - 1 - y;
    const col = row % 2 === 0 ? x : gridSize - 1 - x;

    return row * gridSize + col + 1;
}

// Check if position has a snake or ladder
export function checkSnakeOrLadder(position: number, board: SnakeOrLadder[]): SnakeOrLadder | null {
    return board.find(item => item.from === position) || null;
}

// Roll dice (1-6)
export function rollDice(): number {
    return Math.floor(Math.random() * 6) + 1;
}

// Calculate new position after dice roll
export function calculateNewPosition(
    currentPosition: number,
    diceValue: number,
    boardSize: number = 100
): number {
    const newPosition = currentPosition + diceValue;

    // Can't go beyond the last square
    if (newPosition > boardSize) {
        return currentPosition;
    }

    return newPosition;
}
