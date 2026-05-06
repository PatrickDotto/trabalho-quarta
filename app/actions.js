'use server';

import fs from 'fs';
import path from 'path';
import Graph from '@/lib/Graph';

// Guardo o grafo aqui para nao montar tudo de novo a cada busca.
let cachedGraph = null;

function getGraph() {
  if (cachedGraph) return cachedGraph;

  const dataPath = path.join(process.cwd(), 'latest_movies.json');
  const fileContent = fs.readFileSync(dataPath, 'utf-8');
  const dados = JSON.parse(fileContent);

  const graph = new Graph();
  graph.Seed(dados);

  cachedGraph = graph;
  return graph;
}

export async function getActorsList() {
  const graph = getGraph();
  return graph.getActors();
}

export async function getGraphPreview(maxVertices = 60) {
  const graph = getGraph();
  const adjacency = graph.Show();
  const entries = Object.entries(adjacency);

  return {
    totalVertices: entries.length,
    vertices: entries.slice(0, maxVertices).map(([vertex, neighbors]) => ({
      vertex,
      neighbors
    }))
  };
}

export async function findRelationship(origem, destino, mode = 'min') {
  const graph = getGraph();
  
  if (mode === 'count8') {
    return graph.CountPathsUpTo8(origem, destino);
  }

  return graph.BFS(origem, destino);
}
