import {
  Gauge,
  Maximize2,
  Minimize2,
  Moon,
  Music,
  Settings,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useRef } from 'react';
import {
  getSpeedLabel,
  MAX_SPEED_FACTOR,
  MIN_SPEED_FACTOR,
  SPEED_PRESETS,
} from '../data/sleighConfig';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { ThemeMode } from '../types/game';

interface SettingsModalProps {
  theme: ThemeMode;
  speedFactor: number;
  muted: boolean;
  musicMuted: boolean;
  currentSongTitle: string;
  isFullscreen: boolean;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeSpeedFactor: (factor: number) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onNextSong: () => void;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

export function SettingsModal({
  theme,
  speedFactor,
  muted,
  musicMuted,
  currentSongTitle,
  isFullscreen,
  onChangeTheme,
  onChangeSpeedFactor,
  onToggleMute,
  onToggleMusic,
  onNextSong,
  onToggleFullscreen,
  onClose,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(dialogRef, { active: true, onEscape: onClose });

  const speedPercent = Math.round(speedFactor * 100);
  const speedLabel = getSpeedLabel(speedFactor);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 dark:bg-[#060b17]/82">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-slate-300 bg-white p-5 text-slate-900 shadow-2xl sm:p-6 dark:border-white/15 dark:bg-[#0c162b] dark:text-slate-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <div>
              <h2
                id="settings-modal-title"
                className="font-display text-xl font-bold text-slate-900 dark:text-white"
              >
                Configurações
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Aparência, visibilidade noturna, velocidade e áudio do jogo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Settings Sections */}
        <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {/* Theme Selection */}
          <section aria-labelledby="settings-theme-heading" className="space-y-2.5">
            <div>
              <h3
                id="settings-theme-heading"
                className="text-sm font-bold text-slate-900 dark:text-white"
              >
                Tema da Interface
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Use o tema escuro para maior conforto visual à noite ou o tema claro em ambientes iluminados.
              </p>
            </div>

            <div
              role="group"
              aria-labelledby="settings-theme-heading"
              className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-950/75"
            >
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => onChangeTheme('dark')}
                className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-amber-300 shadow-sm dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Moon className="h-4 w-4" />
                Tema Escuro
              </button>

              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => onChangeTheme('light')}
                className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  theme === 'light'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Sun className="h-4 w-4" />
                Tema Claro
              </button>
            </div>
          </section>

          {/* Speed Settings */}
          <section
            aria-labelledby="settings-speed-heading"
            className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-white/10"
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="settings-speed-heading"
                className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white"
              >
                <Gauge className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Velocidade do Trenó
              </h3>
              <span className="font-mono-num text-xs font-bold text-amber-700 dark:text-amber-300">
                {speedLabel} · {speedPercent}%
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-950/75">
              {SPEED_PRESETS.map((preset) => {
                const active = Math.abs(speedFactor - preset.factor) < 0.06;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeSpeedFactor(preset.factor)}
                    className={`min-h-9 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-amber-500 text-slate-950 dark:bg-amber-400'
                        : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <input
              type="range"
              min={Math.round(MIN_SPEED_FACTOR * 100)}
              max={Math.round(MAX_SPEED_FACTOR * 100)}
              step={5}
              value={speedPercent}
              onChange={(e) => onChangeSpeedFactor(Number(e.target.value) / 100)}
              aria-label="Ajuste fino da velocidade do trenó"
              className="h-2 w-full cursor-pointer accent-amber-500 dark:accent-amber-400"
            />
          </section>

          {/* Audio & Music Settings */}
          <section
            aria-labelledby="settings-audio-heading"
            className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-white/10"
          >
            <h3
              id="settings-audio-heading"
              className="text-sm font-bold text-slate-900 dark:text-white"
            >
              Áudio e Música Natalina
            </h3>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={!muted}
                onClick={onToggleMute}
                className="flex h-11 items-center justify-between rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2">
                  {muted ? (
                    <VolumeX className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  )}
                  Som Geral
                </span>
                <span
                  className={
                    muted
                      ? 'text-slate-500 dark:text-slate-400'
                      : 'font-bold text-emerald-700 dark:text-emerald-300'
                  }
                >
                  {muted ? 'Silenciado' : 'Ativo'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={!musicMuted && !muted}
                onClick={onToggleMusic}
                className="flex h-11 items-center justify-between rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2">
                  <Music
                    className={`h-4 w-4 ${
                      musicMuted || muted
                        ? 'text-slate-500 dark:text-slate-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  />
                  Música Natalina
                </span>
                <span
                  className={
                    musicMuted || muted
                      ? 'text-slate-500 dark:text-slate-400'
                      : 'font-bold text-amber-700 dark:text-amber-300'
                  }
                >
                  {musicMuted || muted ? 'Desligada' : 'Ligada'}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-slate-950/60">
              <span className="text-slate-600 dark:text-slate-300">
                Melodia atual:{' '}
                <strong className="text-slate-900 dark:text-white">{currentSongTitle}</strong>
              </span>
              <button
                type="button"
                onClick={onNextSong}
                disabled={musicMuted || muted}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-45 dark:border-white/15 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Trocar música
              </button>
            </div>
          </section>

          {/* Display / Fullscreen */}
          <section
            aria-labelledby="settings-display-heading"
            className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10"
          >
            <div>
              <h3
                id="settings-display-heading"
                className="text-sm font-bold text-slate-900 dark:text-white"
              >
                Tela Cheia
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Expande a pista para ocupar todo o monitor
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-white/15 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-4 w-4" /> Sair Tela Cheia
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" /> Abrir Tela Cheia
                </>
              )}
            </button>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-5 flex justify-end border-t border-slate-200 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
