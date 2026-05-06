'use client';

import { useEffect, useState } from 'react';
import { findRelationship, getActorsList, getGraphPreview } from './actions';

export default function Home() {
  const [actors, setActors] = useState([]);
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [graphPreview, setGraphPreview] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function loadActors() {
      try {
        setActors(await getActorsList());
      } catch (err) {
        setError('Nao foi possivel carregar a lista de atores.');
        console.error(err);
      }
    }

    loadActors();
  }, []);

  const handleSearch = async (mode) => {
    if (!origem || !destino) {
      setError('Por favor, selecione os dois atores.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setCurrentPage(1);

    try {
      const response = await findRelationship(origem, destino, mode);
      
      // Para modo count8, usa response.paths diretamente; para modo min, envolve response.path
      const paths = mode === 'count8' 
        ? (response?.paths && response.paths.length > 0 ? response.paths : null)
        : (response?.path ? [response.path] : null);

      if (!paths || paths.length === 0) {
        setError(mode === 'count8' ? 'Nenhum caminho encontrado em ate 8 arestas' : 'Relacionamento inexistente');
        return;
      }

      setResult({
        length: response.length,
        paths,
        mode,
        count: response.count ?? null
      });
    } catch (err) {
      setError('Ocorreu um erro ao buscar o relacionamento.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShowGraph = async () => {
    if (graphPreview) {
      setGraphPreview(null);
      return;
    }

    setGraphPreview(await getGraphPreview());
  };

  const renderNode = (node) => {
    const isActor = node.startsWith('Ator: ');
    const name = node.replace(/^(Ator: |Filme: \d+: )/, '');

    return (
      <div className={`
        flex w-full max-w-lg items-center gap-4 rounded-2xl border px-6 py-4 transition-transform duration-300 hover:scale-[1.02]
        ${isActor
          ? 'border-emerald-500/30 bg-emerald-50 shadow-[0_0_15px_-3px_rgba(16,185,129,0.15)]'
          : 'border-teal-500/30 bg-teal-50 shadow-[0_0_15px_-3px_rgba(20,184,166,0.15)]'
        }
      `}>
        <div className={`
          flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2
          ${isActor ? 'border-emerald-600 bg-emerald-100 text-emerald-700' : 'border-teal-600 bg-teal-100 text-teal-700'}
        `}>
          {isActor ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          )}
        </div>
        <div className="min-w-0">
          <p className={`mb-1 text-xs font-bold uppercase tracking-wider ${isActor ? 'text-emerald-700' : 'text-teal-700'}`}>
            {isActor ? 'Ator' : 'Filme'}
          </p>
          <p className="break-words text-lg font-medium text-emerald-900">{name}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white font-sans text-emerald-900 selection:bg-emerald-200">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-50 via-white to-white" />

      <main className="mx-auto flex max-w-5xl flex-col items-center px-6 py-16">
        <div className="mb-16 space-y-4 text-center animate-fade-in">
          <div className="mb-4 inline-flex items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <h1 className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent lg:text-6xl">
            Grafo
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-emerald-700">
            Trabalho de Teoria de Grafos - Patrick e Luca Montini
          </p>
        </div>

        <div className="w-full max-w-3xl rounded-3xl border border-emerald-300 bg-emerald-50/80 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="origem" className="block text-sm font-medium uppercase tracking-wider text-emerald-700">
                Ator de Origem
              </label>
              <input
                list="actors-list"
                id="origem"
                value={origem}
                onChange={(event) => setOrigem(event.target.value)}
                placeholder="Ex: Tom Cruise"
                className="w-full rounded-xl border border-emerald-400 bg-white px-4 py-3 text-emerald-900 placeholder:text-emerald-400 transition-all duration-200 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="destino" className="block text-sm font-medium uppercase tracking-wider text-emerald-700">
                Ator de Destino
              </label>
              <input
                list="actors-list"
                id="destino"
                value={destino}
                onChange={(event) => setDestino(event.target.value)}
                placeholder="Ex: Kevin Bacon"
                className="w-full rounded-xl border border-emerald-400 bg-white px-4 py-3 text-emerald-900 placeholder:text-emerald-400 transition-all duration-200 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>

          <datalist id="actors-list">
            {actors.map((actor) => (
              <option key={actor} value={actor} />
            ))}
          </datalist>

          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={() => handleSearch('min')}
              disabled={loading || actors.length === 0}
              className="rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-3 font-semibold text-white shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)] transition-all duration-200 hover:from-emerald-500 hover:to-emerald-400 hover:shadow-[0_0_25px_-5px_rgba(16,185,129,0.6)] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buscar Caminho Minimo
            </button>
            <button
              onClick={() => handleSearch('count8')}
              disabled={loading || actors.length === 0}
              className="rounded-xl border border-emerald-400 bg-emerald-100 px-6 py-3 font-semibold text-emerald-700 transition-all duration-200 hover:border-emerald-500 hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Contar Caminhos Ate 8
            </button>
            <button
              onClick={handleShowGraph}
              disabled={loading || actors.length === 0}
              className="rounded-xl border border-teal-600 bg-teal-50 px-6 py-3 font-semibold text-teal-700 transition-all duration-200 hover:border-teal-700 hover:bg-teal-100 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {graphPreview ? 'Ocultar Grafo' : 'Mostrar Grafo'}
            </button>
          </div>
        </div>

        {graphPreview && !loading && (
          <div className="mt-10 w-full max-w-4xl rounded-2xl border border-emerald-300 bg-emerald-50/80 p-6 shadow-2xl animate-fade-in-up">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-bold text-emerald-900">Lista de Adjacencias</h2>
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-700">
                {graphPreview.totalVertices} vertices
              </span>
            </div>
            <div className="max-h-96 overflow-auto rounded-xl border border-emerald-300 bg-white p-4 text-sm leading-6 text-emerald-700">
              {graphPreview.vertices.map(({ vertex, neighbors }) => (
                <p key={vertex} className="mb-3 break-words">
                  <span className="font-bold text-emerald-900">{vertex}</span>
                  <span className="text-emerald-400"> -&gt; </span>
                  {neighbors.join(', ')}
                </p>
              ))}
              {graphPreview.totalVertices > graphPreview.vertices.length && (
                <p className="text-emerald-500">
                  Mostrando os primeiros {graphPreview.vertices.length} vertices para manter a tela leve.
                </p>
              )}
            </div>
          </div>
        )}

        {loading && (
          <div className="mt-16 flex animate-pulse flex-col items-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-emerald-500/30 border-t-emerald-600" />
            <p className="text-emerald-700">Analisando conexoes...</p>
          </div>
        )}

        {error && !loading && (
          <div className="mt-16 w-full max-w-md rounded-2xl border border-red-300 bg-red-50 p-6 text-center animate-fade-in-up">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-200 text-red-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-bold text-red-700">{error}</h3>
            <p className="text-sm text-red-600/80">
              Os atores selecionados nao possuem uma cadeia de conexao nos filmes cadastrados.
            </p>
          </div>
        )}

        {result && !loading && (
          <div className="mt-16 w-full max-w-4xl animate-fade-in-up">
            <div className="mb-8 flex flex-col gap-4 border-b border-emerald-300 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-bold text-emerald-900">
                {result.mode === 'count8' ? 'Caminhos Encontrados!' : 'Caminho Minimo Encontrado!'}
              </h2>
              <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-emerald-700">
                <span className="font-semibold">
                  {result.length} arestas minimas
                  {result.count !== null ? ` | ${result.count} caminho${result.count === 1 ? '' : 's'} ate 8 arestas` : ''}
                </span>
              </div>
            </div>

            {result.paths.length > 20 && (
              <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                <span className="text-sm font-semibold text-emerald-700">
                  Página {currentPage} de {Math.ceil(result.paths.length / 20)} | Mostrando {(currentPage - 1) * 20 + 1} a {Math.min(currentPage * 20, result.paths.length)} de {result.paths.length} caminhos
                </span>
              </div>
            )}

            <div className="flex flex-col gap-10">
              {result.paths.slice((currentPage - 1) * 20, currentPage * 20).map((path, pathIndex) => {
                const globalIndex = (currentPage - 1) * 20 + pathIndex;
                return (
                  <div key={globalIndex}>
                    {result.paths.length > 1 && (
                      <h3 className="mb-4 text-center text-sm font-bold uppercase tracking-wider text-emerald-600">
                        {result.mode === 'count8' ? `Caminho ${globalIndex + 1}` : `Caminho minimo ${globalIndex + 1}`}
                      </h3>
                    )}

                    <div className="relative z-10 flex flex-col gap-4">
                      {path.map((node, index) => (
                        <div key={`${globalIndex}-${index}`} className="flex flex-col items-center">
                          {renderNode(node)}

                          {index < path.length - 1 && (
                            <div className="py-2 text-emerald-400">
                              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                              </svg>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {result.paths.length > 20 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-emerald-400 bg-emerald-50 px-4 py-2 font-semibold text-emerald-700 transition-all duration-200 hover:border-emerald-500 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ← Anterior
                </button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.ceil(result.paths.length / 20) }, (_, i) => i + 1)
                    .filter(page => {
                      const totalPages = Math.ceil(result.paths.length / 20);
                      return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
                    })
                    .map((page, idx, arr) => (
                      <div key={page}>
                        {idx > 0 && arr[idx - 1] !== page - 1 && (
                          <span className="px-2 text-emerald-600">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(page)}
                          className={`rounded-lg px-3 py-2 font-semibold transition-all duration-200 ${
                            page === currentPage
                              ? 'border border-emerald-600 bg-emerald-600 text-white'
                              : 'border border-emerald-400 bg-white text-emerald-700 hover:border-emerald-500 hover:bg-emerald-50'
                          }`}
                        >
                          {page}
                        </button>
                      </div>
                    ))}
                </div>

                <button
                  onClick={() => setCurrentPage(Math.min(Math.ceil(result.paths.length / 20), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(result.paths.length / 20)}
                  className="rounded-lg border border-emerald-400 bg-emerald-50 px-4 py-2 font-semibold text-emerald-700 transition-all duration-200 hover:border-emerald-500 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Próxima →
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
      `}} />
    </div>
  );
}
