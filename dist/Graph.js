import Node from "./Node.js";
//Non-directed graph
export default class Graph {
    nodes = [];
    constructor() {
        this.nodes = [];
    }
    addNode(cost) {
        const node = new Node(cost);
        this.nodes.push(node);
    }
    addEdge(source, destination) {
        source.addNeighbor(destination);
        destination.addNeighbor(source);
    }
}
//# sourceMappingURL=Graph.js.map