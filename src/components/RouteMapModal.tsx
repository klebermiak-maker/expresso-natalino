import {
  AlertCircle,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Route,
  School,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { ITAUBA_STREETS } from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';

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

const SCHOOL_QUERY =
  'Escola Municipal Educandário Nossa Senhora Aparecida, Rua Madre Bárbara Maix, Itaúba - MT';

function buildStopMapsUrl(order: number, name: string): string {
  const query = order === 1 ? SCHOOL_QUERY : `${name}, Itaúba - MT`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function buildFullItineraryUrl(): string {
  const waypoints = ITAUBA_STREETS.slice(1, -1)
    .map((s) => `${s.name}, Itaúba - MT`)
    .join('|');
  const destination = `${ITAUBA_STREETS[ITAUBA_STREETS.length - 1].name}, Itaúba - MT`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    SCHOOL_QUERY,
  )}&destination=${encodeURIComponent(destination)}&waypoints=${encodeURIComponent(waypoints)}`;
}

export function RouteMapModal({ currentNeighborhoodIndex = 1, onClose }: RouteMapModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(dialogRef, { active: true, onEscape: onClose });

  const [selectedStopName, setSelectedStopName] = useState<string>(
    'todos os bairros de Itaúba - Mato Grosso',
  );
  const [selectedFallbackUrl, setSelectedFallbackUrl] = useState<string>(() =>
    buildFullItineraryUrl(),
  );
  const [showVerifiedItinerary, setShowVerifiedItinerary] = useState(false);
  const [loading, setLoading] = useState(false);
  const [friendlyError, setFriendlyError] = useState<string | null>(null);
  const [devErrorDetail, setDevErrorDetail] = useState<string | null>(null);
  const [groundedData, setGroundedData] = useState<GroundedRouteResponse | null>(null);

  const isDev = import.meta.env.DEV;
  const fullItineraryUrl = buildFullItineraryUrl();

  const fetchGroundedRoute = async (focusArea: string, fallbackUrl: string, openItinerary = false) => {
    setSelectedStopName(focusArea);
    setSelectedFallbackUrl(fallbackUrl);
    if (openItinerary) {
      setShowVerifiedItinerary(true);
    }
    setLoading(true);
    setFriendlyError(null);
    setDevErrorDetail(null);

    try {
      const res = await fetch('/api/itauba-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focusArea }),
      });
      const rawText = await res.text();
      let data: Partial<GroundedRouteResponse> & { error?: string; details?: string } = {};
      try {
        data = JSON.parse(rawText) as Partial<GroundedRouteResponse> & {
          error?: string;
          details?: string;
        };
      } catch {
        throw new Error(`HTTP ${res.status}: resposta inválida do servidor de rota.`);
      }
      if (!res.ok) {
        throw new Error(
          data.details || data.error || `HTTP ${res.status} ao consultar /api/itauba-route`,
        );
      }
      setGroundedData({
        summary: data.summary || '',
        places: Array.isArray(data.places) ? data.places : [],
        coordinates: data.coordinates || { latitude: -11.0616, longitude: -55.2768 },
      });
    } catch (err: unknown) {
      setGroundedData(null);
      setFriendlyError(
        'A consulta interativa está indisponível no momento. Você ainda pode consultar o itinerário abaixo ou abrir diretamente no Google Maps.',
      );
      if (isDev) {
        setDevErrorDetail(
          err instanceof Error ? err.message : 'Falha na conexão com /api/itauba-route.',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 p-4 dark:bg-[#060b17]/82">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="route-map-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-300 bg-white p-5 text-slate-900 shadow-2xl sm:p-6 dark:border-white/15 dark:bg-[#0c162b] dark:text-slate-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div>
            <h2
              id="route-map-title"
              className="font-display text-xl font-bold text-slate-950 sm:text-2xl dark:text-white"
            >
              Trajeto Real em Itaúba - Mato Grosso
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Saída da Escola Municipal Educandário Nossa Senhora Aparecida (Rua Madre Bárbara Maix) passando pelas 7 etapas da cidade
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar mapa da rota"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {/* 7 Real Neighborhood Stops */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                Ordem dos Bairros na Corrida (7 Etapas)
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowVerifiedItinerary(true);
                    void fetchGroundedRoute(
                      'todos os bairros de Itaúba - Mato Grosso',
                      fullItineraryUrl,
                      true,
                    );
                  }}
                  aria-label="Consultar Rota Completa pelos 7 pontos de Itaúba"
                  className="flex h-9 items-center gap-2 rounded-lg bg-sky-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Navigation className="h-3.5 w-3.5" />
                  )}
                  Consultar Rota Completa
                </button>
                <a
                  href={fullItineraryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Abrir rota completa de Itaúba no Google Maps"
                  className="flex h-9 items-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-50 px-3 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-400/40 dark:bg-slate-900 dark:text-sky-200 dark:hover:bg-slate-800"
                >
                  Abrir rota no Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ITAUBA_STREETS.map((stop) => {
                const isStart = stop.order === 1;
                const isCurrent = stop.order === currentNeighborhoodIndex;
                const directMapsUrl = buildStopMapsUrl(stop.order, stop.name);
                const detailsBtnLabel = isStart
                  ? 'Consultar detalhes da escola'
                  : `Consultar detalhes de ${stop.name}`;
                const mapsLinkLabel = isStart
                  ? 'Abrir Escola Municipal Educandário no Google Maps'
                  : `Abrir ${stop.name} no Google Maps`;

                return (
                  <div
                    key={stop.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                      isCurrent
                        ? 'border-amber-500/70 bg-amber-50/70 dark:border-amber-400/60 dark:bg-slate-900'
                        : 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-950/60'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-num text-xs font-bold ${
                        isStart
                          ? 'bg-red-600 text-white'
                          : isCurrent
                            ? 'bg-amber-500 text-slate-950 dark:bg-amber-400'
                            : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {isStart ? <School className="h-4 w-4" /> : stop.order}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                          {stop.order}. {stop.name}
                        </span>
                        <span
                          className="font-mono-num text-[11px] text-slate-600 dark:text-slate-400"
                          title="Marco usado apenas na corrida do jogo"
                        >
                          Distância no jogo: {stop.startMeters}m
                        </span>
                      </div>
                      <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
                        {stop.subtitle}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {stop.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          disabled={loading}
                          aria-label={detailsBtnLabel}
                          onClick={() =>
                            void fetchGroundedRoute(
                              isStart ? SCHOOL_QUERY : `${stop.name}, Itaúba - MT`,
                              directMapsUrl,
                            )
                          }
                          className="text-amber-800 hover:underline disabled:opacity-50 dark:text-amber-300"
                        >
                          Consultar detalhes
                        </button>
                        <a
                          href={directMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={mapsLinkLabel}
                          className="inline-flex items-center gap-1 text-sky-700 hover:underline dark:text-sky-300"
                        >
                          Abrir no Google Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verified Local Itinerary Panel (always works even offline / without GEMINI_API_KEY) */}
          {showVerifiedItinerary && (
            <div className="rounded-xl border border-amber-400/60 bg-amber-50/70 p-4 dark:border-amber-400/35 dark:bg-slate-900/90">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-300">
                  <Route className="h-4 w-4" />
                  Itinerário Completo Verificado · 7 Etapas em Itaúba - MT
                </div>
                <a
                  href={fullItineraryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Abrir itinerário completo no Google Maps"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  Abrir no Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-300">
                Sequência oficial da entrega natalina a partir da Escola Municipal Educandário Nossa Senhora Aparecida. As distâncias em metros abaixo representam a{' '}
                <strong className="text-slate-950 dark:text-white">distância do jogo</strong> na pista da corrida.
              </p>
              <ol className="mt-3 space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                {ITAUBA_STREETS.map((stop) => {
                  const url = buildStopMapsUrl(stop.order, stop.name);
                  return (
                    <li
                      key={stop.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-slate-950/60"
                    >
                      <div>
                        <span className="font-semibold text-slate-950 dark:text-white">
                          Etapa {stop.order}: {stop.name}
                        </span>{' '}
                        <span className="text-slate-600 dark:text-slate-400">({stop.subtitle})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                          Distância no jogo: {stop.startMeters}m
                        </span>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={
                            stop.order === 1
                              ? 'Abrir Escola Municipal Educandário no Google Maps'
                              : `Abrir ${stop.name} no Google Maps`
                          }
                          className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-300"
                        >
                          Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Interactive Lookup Response Panel */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/15 dark:bg-slate-950/75">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <MapPin className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Informações do Trajeto · Itaúba - MT
              </div>
              <span className="font-mono-num text-[11px] text-slate-600 dark:text-slate-400">
                11.0616° S, 55.2768° W
              </span>
            </div>

            {loading && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 flex items-center gap-2.5 text-sm text-sky-800 dark:text-sky-200"
              >
                <Loader2 className="h-4 w-4 animate-spin text-sky-600 dark:text-sky-400" />
                Consultando informações para {selectedStopName}...
              </div>
            )}

            {friendlyError && !loading && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 space-y-2.5 rounded-lg border border-amber-400/60 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-400/35 dark:bg-amber-950/40 dark:text-amber-100"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                  <p className="leading-relaxed">{friendlyError}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-6">
                  <a
                    href={selectedFallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                  >
                    Abrir no Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                {isDev && devErrorDetail && (
                  <p className="pl-6 font-mono text-[11px] text-amber-900/80 dark:text-amber-200/80">
                    [Desenvolvimento] {devErrorDetail}
                  </p>
                )}
              </div>
            )}

            {!loading && !friendlyError && !groundedData && (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Clique em <strong className="text-slate-900 dark:text-slate-200">Consultar detalhes</strong> em qualquer etapa acima, abra diretamente no{' '}
                <strong className="text-slate-900 dark:text-slate-200">Google Maps</strong>, ou use{' '}
                <strong className="text-slate-900 dark:text-slate-200">Consultar Rota Completa</strong> para ver o itinerário completo saindo da Escola Municipal Educandário.
              </p>
            )}

            {groundedData && !loading && (
              <div className="mt-3 space-y-4">
                <div className="space-y-2 text-xs leading-relaxed text-slate-800 sm:text-sm dark:text-slate-200">
                  {groundedData.summary
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, i) => (
                      <p key={i}>{line.replace(/^[-*#]+\s*/, '')}</p>
                    ))}
                </div>

                {groundedData.places.length > 0 && (
                  <div className="border-t border-slate-200 pt-3 dark:border-white/10">
                    <div className="mb-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                      Locais Verificados no Google Maps
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {groundedData.places.map((place) => (
                        <a
                          key={place.uri}
                          href={place.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs transition-colors hover:border-sky-500 hover:bg-sky-50/50 dark:border-white/10 dark:bg-slate-900 dark:hover:border-sky-400/60 dark:hover:bg-slate-800"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-sky-800 dark:text-sky-200">
                              {place.title}
                            </div>
                            {place.snippet && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">
                                {place.snippet}
                              </p>
                            )}
                          </div>
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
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
        <div className="mt-4 flex justify-end border-t border-slate-200 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300"
          >
            Fechar Mapa da Rota
          </button>
        </div>
      </div>
    </div>
  );
}
