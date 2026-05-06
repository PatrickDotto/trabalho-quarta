class Graph {
  constructor() {
    this.adjacencyList = new Map();
    this.actors = new Set();
  }

  addVertex(vertex) {
    if (!this.adjacencyList.has(vertex)) {
      this.adjacencyList.set(vertex, []);
    }
  }

  addEdge(v1, v2) {
    this.addVertex(v1);
    this.addVertex(v2);

    if (!this.adjacencyList.get(v1).includes(v2)) {
      this.adjacencyList.get(v1).push(v2);
    }

    if (!this.adjacencyList.get(v2).includes(v1)) {
      this.adjacencyList.get(v2).push(v1);
    }
  }

  // Aqui eu monto o grafo e uso o id do filme para nao juntar filmes repetidos.
  Seed(dados) {
    this.adjacencyList.clear();
    this.actors.clear();

    for (const movie of dados) {
      if (!movie.title || !Array.isArray(movie.cast)) continue;

      const movieNode = `Filme: ${movie.id}: ${movie.title}`;
      this.addVertex(movieNode);

      for (const actor of movie.cast) {
        const actorName = String(actor).trim();
        if (!actorName) continue;

        const actorNode = `Ator: ${actorName}`;
        this.addVertex(actorNode);
        this.actors.add(actorName);
        this.addEdge(movieNode, actorNode);
      }
    }
  }

  // Uso isso para ver a lista de adjacencia na tela.
  Show() {
    const output = {};

    for (const [vertex, edges] of this.adjacencyList) {
      output[vertex] = edges;
    }

    console.log("Grafo carregado com sucesso. Total de vertices:", this.adjacencyList.size);
    return output;
  }

  // BFS para achar o menor caminho entre dois atores.
  BFS(origem, destino) {
    const originNode = `Ator: ${origem}`;
    const destinationNode = `Ator: ${destino}`;

    if (!this.adjacencyList.has(originNode) || !this.adjacencyList.has(destinationNode)) {
      return { path: null, length: 0 };
    }

    if (originNode === destinationNode) {
      return { path: [originNode], length: 0 };
    }

    const queue = [[originNode]];
    const visited = new Set([originNode]);

    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];

      if (node === destinationNode) {
        return { path, length: path.length - 1 };
      }

      const neighbors = this.adjacencyList.get(node) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }

    return { path: null, length: 0 };
  }

  // Essa versao guarda todos os menores caminhos ate 8 arestas.
  BFS_8_Graus(origem, destino) {
    const originNode = `Ator: ${origem}`;
    const destinationNode = `Ator: ${destino}`;

    if (!this.adjacencyList.has(originNode) || !this.adjacencyList.has(destinationNode)) {
      return { paths: null, length: 0 };
    }

    if (originNode === destinationNode) {
      return { paths: [[originNode]], length: 0 };
    }

    const maxEdges = 8;
    const queue = [originNode];
    const distances = new Map([[originNode, 0]]);
    const parents = new Map([[originNode, []]]);
    let destinationDistance = null;

    while (queue.length > 0) {
      const node = queue.shift();
      const currentDistance = distances.get(node);

      if (currentDistance >= maxEdges) {
        continue;
      }

      if (destinationDistance !== null && currentDistance + 1 > destinationDistance) {
        continue;
      }

      const neighbors = this.adjacencyList.get(node) || [];
      for (const neighbor of neighbors) {
        const nextDistance = currentDistance + 1;

        if (nextDistance > maxEdges) {
          continue;
        }

        if (!distances.has(neighbor)) {
          distances.set(neighbor, nextDistance);
          parents.set(neighbor, [node]);
          queue.push(neighbor);
        } else if (distances.get(neighbor) === nextDistance) {
          parents.get(neighbor).push(node);
        }

        if (neighbor === destinationNode) {
          destinationDistance = nextDistance;
        }
      }
    }

    if (!distances.has(destinationNode)) {
      return { paths: null, length: 0 };
    }

    return {
      paths: this.buildAllShortestPaths(destinationNode, originNode, parents),
      length: distances.get(destinationNode)
    };
  }

  // Retorna todos os caminhos diferentes existentes com no maximo 8 arestas.
  CountPathsUpTo8(origem, destino) {
    const originNode = `Ator: ${origem}`;
    const destinationNode = `Ator: ${destino}`;

    if (!this.adjacencyList.has(originNode) || !this.adjacencyList.has(destinationNode)) {
      return { paths: [], length: 0, count: 0 };
    }

    if (originNode === destinationNode) {
      return { paths: [[originNode]], length: 0, count: 1 };
    }

    const maxEdges = 8;
    const visited = new Set([originNode]);
    const allPaths = [];
    let shortestLength = null;

    const search = (node, depth, currentPath) => {
      if (depth > maxEdges) return;

      if (node === destinationNode) {
        allPaths.push([...currentPath]);
        if (shortestLength === null) {
          shortestLength = depth;
        }
        return;
      }

      if (depth === maxEdges) return;

      for (const neighbor of this.adjacencyList.get(node) || []) {
        if (visited.has(neighbor)) continue;

        visited.add(neighbor);
        currentPath.push(neighbor);
        search(neighbor, depth + 1, currentPath);
        currentPath.pop();
        visited.delete(neighbor);
      }
    };

    search(originNode, 0, [originNode]);

    return {
      paths: allPaths.length > 0 ? allPaths : [],
      length: shortestLength !== null ? shortestLength : 0,
      count: allPaths.length
    };
  }

  buildAllShortestPaths(currentNode, originNode, parents, currentPath = [currentNode], paths = []) {
    if (currentNode === originNode) {
      paths.push([...currentPath].reverse());
      return paths;
    }

    for (const parent of parents.get(currentNode) || []) {
      currentPath.push(parent);
      this.buildAllShortestPaths(parent, originNode, parents, currentPath, paths);
      currentPath.pop();
    }

    return paths;
  }

  getActors() {
    return Array.from(this.actors).sort();
  }
}

export default Graph;
