export class Node {
    row;
    col;
    isWall;
    isStart;
    isEnd;
    g;
    h;
    f;
    parent;
    constructor(row, col) {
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
    reset() {
        this.g = Infinity;
        this.h = 0;
        this.f = Infinity;
        this.parent = null;
    }
    /**
     * Returns a string representation of the node's position.
     * Useful for debugging and logging.
     */
    toString() {
        return `Node(${this.row}, ${this.col})`;
    }
    /**
     * Checks if this node is at the same position as another node.
     */
    equals(other) {
        return this.row === other.row && this.col === other.col;
    }
}
//# sourceMappingURL=Node.js.map