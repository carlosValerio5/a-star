import type { Node } from './Node.ts';

type Direction = [number, number];

// A* Algorithm
export function heuristic(node: Node, end: Node): number {
    // Manhattan distance
    return Math.abs(node.row - end.row) + Math.abs(node.col - end.col);
}

export function getNeighbors(node: Node, grid: Node[][], ROWS: number, COLS: number): Node[] {
    const neighbors: Node[] = [];
    const directions: Direction[] = [
        [0, 1],   // Right
        [1, 0],   // Down
        [0, -1],  // Left
        [-1, 0]   // Up
    ];

    for (const [deltaRow, deltaCol] of directions) {
        const newRow = node.row + deltaRow;
        const newCol = node.col + deltaCol;

        if (isValidPosition(newRow, newCol, ROWS, COLS)) {

			const gridRow = grid[newRow];
			if (!gridRow) throw new Error('Failed to resolve gridRow');

            const neighbor = gridRow[newCol];
			if (!neighbor) throw new Error('Failed to resolve neighbor');
			
            if (!neighbor.isWall) {
                neighbors.push(neighbor);
            }
        }
    }

    return neighbors;
}

export function isValidPosition(row: number, col: number, ROWS: number, COLS: number): boolean {
    return row >= 0 && row < ROWS && col >= 0 && col < COLS;
}
