import type { Node } from './Node.ts';
export declare function heuristic(node: Node, end: Node): number;
export declare function getNeighbors(node: Node, grid: Node[][], ROWS: number, COLS: number): Node[];
export declare function isValidPosition(row: number, col: number, ROWS: number, COLS: number): boolean;
//# sourceMappingURL=AStar.d.ts.map