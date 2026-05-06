# 8 Graus de Network

Este projeto foi feito para um trabalho academico de Teoria de Grafos.

A ideia e descobrir a relacao entre dois atores usando filmes como ligacoes. O projeto monta um grafo a partir do arquivo `latest_movies.json` e depois usa algoritmos de busca para encontrar o menor caminho e contar quantos caminhos existem ate 8 arestas.

## Como o projeto funciona

Cada ator e cada filme vira um vertice do grafo.

Quando um ator participou de um filme, eu crio uma aresta ligando os dois:

```text
Ator -> Filme
Filme -> Ator
```

Exemplo:

```text
Zendaya -> Spider-Man: No Way Home -> Tom Holland
```

Nesse exemplo, o caminho tem 2 arestas:

```text
Zendaya ate o filme = 1
Filme ate Tom Holland = 1
```

## Representacao do grafo

O grafo foi feito como uma lista de adjacencia usando `Map`.

Isso fica em `lib/Graph.js`.

Cada chave do `Map` e um vertice, e o valor e uma lista com os vertices vizinhos.

Exemplo simplificado:

```text
Ator: Zendaya -> Filme: Spider-Man: No Way Home
Filme: Spider-Man: No Way Home -> Ator: Zendaya, Ator: Tom Holland
```

Usei o `id` do filme junto com o titulo:

```js
Filme: id: titulo
```

Fiz isso porque existem filmes com o mesmo nome no JSON. Se usasse so o titulo, filmes diferentes poderiam virar um unico vertice e isso criaria caminhos errados.

## Algoritmos usados

### Menor caminho

Para encontrar o menor caminho entre dois atores, usei BFS, ou Busca em Largura.

Esse algoritmo e bom para esse caso porque o grafo nao tem peso nas arestas. Entao o BFS encontra o caminho com a menor quantidade de arestas.

No projeto, isso fica no metodo:

```js
BFS(origem, destino)
```

### Contagem de caminhos ate 8 arestas

Tambem existe uma busca para contar quantos caminhos diferentes existem entre dois atores usando no maximo 8 arestas.

No projeto, isso fica no metodo:

```js
CountPathsUpTo8(origem, destino)
```

Essa busca usa DFS com limite de profundidade.

Ela tambem usa uma lista de visitados para nao repetir vertices no mesmo caminho. Isso evita ficar preso em ciclos.

## O que significa o resultado

Quando aparece um resultado como:

```text
2 | 3830
```

Isso significa:

```text
2 = menor caminho em arestas
3830 = quantidade de caminhos encontrados com ate 8 arestas
```

Nao significa que o maior caminho tem 3830 arestas.

Outro exemplo:

```text
8 | 2
```

Significa:

```text
8 = menor caminho em arestas
2 = quantidade de caminhos encontrados com ate 8 arestas
```

## Arquivos principais

- `lib/Graph.js`: classe do grafo e algoritmos.
- `app/actions.js`: le o JSON, monta o grafo e chama os metodos.
- `app/page.js`: tela da aplicacao.
- `latest_movies.json`: base de dados com filmes e atores.

## Como rodar

```bash
npm run dev
```

Depois abra:

```text
http://localhost:3000
```

## Explicacao curta

Eu modelei o problema como um grafo nao direcionado.

Os atores e filmes sao vertices. As arestas representam a participacao de um ator em um filme.

Para achar o menor caminho, usei BFS.

Para contar os caminhos ate 8 arestas, usei DFS com limite.

Usei lista de adjacencia porque e uma forma simples e eficiente de representar quais vertices estao conectados.
