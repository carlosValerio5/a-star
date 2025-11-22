export declare class Node {
    readonly row: number;
    readonly col: number;
    isWall: boolean;
    isStart: boolean;
    isEnd: boolean;
    g: number;
    h: number;
    f: number;
    parent: Node | null;
    constructor(row: number, col: number);
    /**
     * Resets the node's pathfinding properties to their initial state.
     * This is useful when clearing the path without resetting walls.
     */
    reset(): void;
    /**
     * Returns a string representation of the node's position.
     * Useful for debugging and logging.
     */
    toString(): string;
    /**
     * Checks if this node is at the same position as another node.
     */
    equals(other: Node): boolean;
}
//# sourceMappingURL=Node.d.ts.map