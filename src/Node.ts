export class Node {
    public readonly row: number;
    public readonly col: number;
    
    public isWall: boolean;
    public isStart: boolean;
    public isEnd: boolean;
    
    public g: number;
    public h: number;
    public f: number;
    public parent: Node | null;

    constructor(row: number, col: number) {
        this.row = row;
        this.col = col;
        
        this.isWall = false;
        this.isStart = false;
        this.isEnd = false;
        
        this.g = Infinity;
        this.h = 0;
        this.f = Infinity;
        this.parent = null;
    }

    /**
     * Resets the node's pathfinding properties to their initial state.
     * This is useful when clearing the path without resetting walls.
     */
    public reset(): void {
        this.g = Infinity;
        this.h = 0;
        this.f = Infinity;
        this.parent = null;
    }

    /**
     * Returns a string representation of the node's position.
     * Useful for debugging and logging.
     */
    public toString(): string {
        return `Node(${this.row}, ${this.col})`;
    }

    /**
     * Checks if this node is at the same position as another node.
     */
    public equals(other: Node): boolean {
        return this.row === other.row && this.col === other.col;
    }
}
