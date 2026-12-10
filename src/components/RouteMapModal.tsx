import {
  AlertCircle,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  School,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { ITAUBA_STREETS } from '../data/sleighConfig';

interface MapsPlaceLink {
  title: string;
  uri: string;
  snippet?: string;
}

interface GroundedRouteResponse {
  summary: string;
  places: MapsPlaceLink[];
  coordinates: { latitude: number; longitude: number };
}

interface RouteMapModalProps {
  currentNeighborhoodIndex?: number;
  onClose: () => void;
}

export function RouteMapModal({ currentNeighborhoodIndex = 1, onClose }: RouteMapModalProps) {
  const [selectedStopName, setSelectedStopName] = useState<string>(
    'todos os bairros de Itaúba - Mato Grosso',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [groundedData, setGroundedData] = useState<GroundedRouteResponse | null>(null);

  const fetchGroundedRoute = async (focusArea: string) => {
    setSelectedStopName(focusArea);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/itauba-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focusArea }),
      });
      const rawText = await res.text();
      let data: Partial<GroundedRouteResponse> & { error?: string } = {};
      try {
        data = JSON.parse(rawText) as Partial<GroundedRouteResponse> & { error?: string };
      } catch {
        throw new Error('Serviço de mapas indisponível no momento. Verifique a variável GEMINI_API_KEY no servidor.');
      }
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível consultar o Google Maps agora.');
      }
      setGroundedData({
        summary: data.summary || '',
        places: Array.isArray(data.places) ? data.places : [],
        coordinates: data.coordinates || { latitude: -11.0616, longitude: -55.2768 },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha na conexão com o serviço de mapas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b17]/82 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="route-map-title"
        className="flex max-h-[86vh] w-full max-w-3xl flex-col rounded-2xl border border-white/15 bg-[#0c162b] p-5 shadow-2xl sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2
              id="route-map-title"
              className="font-display text-xl font-bold text-white sm:text-2xl"
            >
              Trajeto Real em Itaúba - Mato Grosso
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Saída da Escola Municipal Educandário (Rua Madre Bárbara Maix) passando por todos os bairros
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar mapa da rota"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-slate-200 hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {/* 7 Real Neighborhood Stops */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-amber-300">
                Ordem dos Bairros na Corrida (7 Etapas)
              </h3>
              <button
                type="button"
                disabled={loading}
                onClick={() => fetchGroundedRoute('todos os bairros de Itaúba - Mato Grosso')}
                className="flex h-9 items-center gap-2 rounded-lg bg-sky-500 px-3.5 text-xs font-bold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Navigation className="h-3.5 w-3.5" />
                )}
                Consultar Rota Completa no Google Maps
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ITAUBA_STREETS.map((stop) => {
                const isStart = stop.order === 1;
                const isCurrent = stop.order === currentNeighborhoodIndex;
                const directMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  isStart
                    ? 'Escola Municipal Educandário Nossa Senhora Aparecida, Rua Madre Bárbara Maix, Itaúba - MT'
                    : `${stop.name}, Itaúba - MT`,
                )}`;
                return (
                  <div
                    key={stop.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                      isCurrent
                        ? 'border-amber-400/60 bg-slate-900'
                        : 'border-white/10 bg-slate-950/60'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-num text-xs font-bold ${
                        isStart
                          ? 'bg-red-600 text-white'
                          : isCurrent
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-slate-200'
                      }`}
                    >
                      {isStart ? <School className="h-4 w-4" /> : stop.order}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-sm font-bold text-white">
                          {stop.name}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {stop.startMeters}m
                        </span>
                      </div>
                      <div className="text-xs text-sky-300">{stop.subtitle}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                        {stop.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => fetchGroundedRoute(`${stop.name}, Itaúba - MT`)}
                          className="text-amber-300 hover:underline disabled:opacity-50"
                        >
                          Consultar detalhes
                        </button>
                        <a
                          href={directMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                        >
                          Abrir no Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grounded Google Maps Response Panel */}
          <div className="rounded-xl border border-white/15 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <MapPin className="h-4 w-4 text-sky-400" />
                Dados Reais via Google Maps · Itaúba - MT
              </div>
              <span className="font-mono-num text-[11px] text-slate-400">
                11.0616° S, 55.2768° W
              </span>
            </div>

            {loading && (
              <div className="mt-4 flex items-center gap-2.5 text-sm text-sky-200">
                <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                Consultando trajeto real para {selectedStopName} no Google Maps...
              </div>
            )}

            {error && !loading && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-950/50 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <strong className="font-semibold">Não foi possível carregar o Google Maps:</strong>{' '}
                  {error}
                </div>
              </div>
            )}

            {!loading && !error && !groundedData && (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                Clique em qualquer bairro acima ou em{' '}
                <strong className="text-slate-200">Consultar Rota Completa no Google Maps</strong>{' '}
                para obter informações reais atualizadas de ruas, referências e links diretos no Google Maps saindo da Escola Municipal Educandário.
              </p>
            )}

            {groundedData && !loading && (
              <div className="mt-3 space-y-4">
                <div className="space-y-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {groundedData.summary
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, i) => (
                      <p key={i}>{line.replace(/^[-*#]+\s*/, '')}</p>
                    ))}
                </div>

                {groundedData.places.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <div className="mb-2 text-xs font-semibold text-amber-300">
                      Locais Verificados no Google Maps
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {groundedData.places.map((place) => (
                        <a
                          key={place.uri}
                          href={place.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start justify-between gap-2 rounded-lg border border-white/10 bg-slate-900 px-3 py-2.5 text-xs transition-colors hover:border-sky-400/60 hover:bg-slate-800"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-sky-200">{place.title}</div>
                            {place.snippet && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                                {place.snippet}
                              </p>
                            )}
                          </div>
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            Fechar Mapa da Rota
          </button>
        </div>
      </div>
    </div>
  );
}
