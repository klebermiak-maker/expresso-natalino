import {
  ArrowLeft,
  Check,
  Lock,
  Music,
  Palette,
  Play,
  SkipForward,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
  getUpgradeCost,
  SLEIGH_ACCESSORIES,
  SLEIGH_PAINTS,
  SLEIGH_RUNNERS,
  SLEIGH_TRAILS,
  UPGRADE_SPECS,
} from '../data/sleighConfig';
import {
  PlayerProfile,
  SleighAccessoryId,
  SleighPaintId,
  SleighRunnerId,
  SleighTrailId,
  SleighUpgrades,
} from '../types/game';

interface GarageModalProps {
  profile: PlayerProfile;
  currentSongTitle: string;
  webglUnavailable: boolean;
  onUpgrade: (key: keyof SleighUpgrades) => void;
  onSelectOrBuyPaint: (id: SleighPaintId) => void;
  onSelectOrBuyRunner: (id: SleighRunnerId) => void;
  onSelectOrBuyTrail: (id: SleighTrailId) => void;
  onSelectOrBuyAccessory: (id: SleighAccessoryId) => void;
  onNextSong: () => void;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onClose: () => void;
  onStartRace: () => void;
}

type GarageTab = 'upgrades' | 'paint' | 'runner' | 'trail' | 'accessory';

export function GarageModal({
  profile,
  currentSongTitle,
  webglUnavailable,
  onUpgrade,
  onSelectOrBuyPaint,
  onSelectOrBuyRunner,
  onSelectOrBuyTrail,
  onSelectOrBuyAccessory,
  onNextSong,
  onToggleMusic,
  onToggleMute,
  onClose,
  onStartRace,
}: GarageModalProps) {
  const [activeTab, setActiveTab] = useState<GarageTab>('upgrades');

  const tabs: { id: GarageTab; label: string }[] = [
    { id: 'upgrades', label: 'Melhorias' },
    { id: 'paint', label: 'Pintura' },
    { id: 'runner', label: 'Patins' },
    { id: 'trail', label: 'Rastro' },
    { id: 'accessory', label: 'Acessório' },
  ];

  const activePaint =
    SLEIGH_PAINTS.find((p) => p.id === profile.customization.paint) ?? SLEIGH_PAINTS[0];
  const activeRunner =
    SLEIGH_RUNNERS.find((r) => r.id === profile.customization.runner) ?? SLEIGH_RUNNERS[0];
  const activeTrail =
    SLEIGH_TRAILS.find((t) => t.id === profile.customization.trail) ?? SLEIGH_TRAILS[0];
  const activeAccessory =
    SLEIGH_ACCESSORIES.find((a) => a.id === profile.customization.accessory) ??
    SLEIGH_ACCESSORIES[0];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar: Back, Title & Star Balance — keeps center sleigh showcase wide open */}
      <header className="pointer-events-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-300/90 bg-white/94 px-3.5 text-sm font-semibold text-slate-900 shadow-lg hover:bg-slate-100 whitespace-nowrap dark:border-white/15 dark:bg-[#0b1426]/90 dark:text-white dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Menu
          </button>

          <div className="rounded-xl border border-slate-300/90 bg-white/94 px-4 py-1.5 shadow-lg dark:border-white/15 dark:bg-[#0b1426]/90">
            <h2 className="font-display text-base font-bold leading-tight text-slate-950 sm:text-lg dark:text-white">
              Oficina do Trenó · Itaúba - MT
            </h2>
            {!profile.musicMuted && !profile.muted && (
              <div className="text-[11px] font-medium text-amber-800 dark:text-amber-200/85">
                Tocando: {currentSongTitle}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/45 bg-white/94 px-3.5 py-2 text-sm font-bold text-amber-700 shadow-lg dark:border-amber-400/35 dark:bg-[#0b1426]/90 dark:text-amber-300">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
            <span className="font-mono-num">{profile.stars}</span>
          </div>

          <button
            type="button"
            onClick={onNextSong}
            disabled={profile.musicMuted || profile.muted}
            aria-label={`Trocar música da oficina (atual: ${currentSongTitle})`}
            title={`Trocar música da oficina · Atual: ${currentSongTitle}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/90 bg-white/94 text-amber-700 shadow-lg transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-white/15 dark:bg-[#0b1426]/90 dark:text-amber-200 dark:hover:bg-slate-800"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={profile.musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            title={profile.musicMuted ? 'Ativar música natalina' : `Música: ${currentSongTitle}`}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-white/94 shadow-lg transition-colors hover:bg-slate-100 dark:bg-[#0b1426]/90 dark:hover:bg-slate-800 ${
              profile.musicMuted || profile.muted
                ? 'border-slate-300/80 text-slate-400 dark:border-white/10 dark:text-slate-500'
                : 'border-amber-500/50 text-amber-700 dark:border-amber-400/40 dark:text-amber-300'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={profile.muted ? 'Ativar som' : 'Silenciar som'}
            title={profile.muted ? 'Ativar som' : 'Silenciar todo o áudio'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/90 bg-white/94 text-slate-800 shadow-lg transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-[#0b1426]/90 dark:text-white dark:hover:bg-slate-800"
          >
            {profile.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onStartRace}
            className="flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white shadow-md hover:bg-red-500 whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-white" />
            {webglUnavailable ? 'Correr em 2D' : 'Correr Agora'}
          </button>
        </div>
      </header>

      {/* Static Illustrated Sleigh Showcase when WebGL 3D preview is unavailable */}
      {webglUnavailable && (
        <div className="pointer-events-auto mx-auto my-2 flex w-full max-w-3xl flex-col items-center gap-3 rounded-2xl border border-slate-300 bg-white/95 p-4 text-slate-900 shadow-xl sm:flex-row sm:justify-between sm:px-6 dark:border-white/15 dark:bg-[#0b1426]/92 dark:text-slate-100">
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 220 110"
              className="h-24 w-48 shrink-0"
              role="img"
              aria-label={`Prévia ilustrativa do trenó com pintura ${activePaint.name}, patins ${activeRunner.name}, rastro ${activeTrail.name} e acessório ${activeAccessory.name}`}
            >
              {/* Magic Trail */}
              <circle cx="24" cy="72" r="6" fill={activeTrail.colorHex} opacity="0.7" />
              <circle cx="42" cy="78" r="4.5" fill={activeTrail.colorHex} opacity="0.85" />
              <circle cx="58" cy="74" r="3.5" fill={activeTrail.colorHex} />
              {/* Sleigh Runners */}
              <path
                d="M 62 92 L 176 92 Q 194 92 198 76"
                fill="none"
                stroke={activeRunner.colorHex}
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line x1="92" y1="78" x2="92" y2="92" stroke={activeRunner.colorHex} strokeWidth="4" />
              <line x1="152" y1="78" x2="152" y2="92" stroke={activeRunner.colorHex} strokeWidth="4" />
              {/* Sleigh Hull */}
              <path
                d="M 68 42 Q 66 78 92 78 L 164 78 Q 182 78 182 54 L 148 54 Q 134 46 116 42 Z"
                fill={activePaint.primaryHex}
                stroke={activePaint.accentHex}
                strokeWidth="4"
              />
              {/* Accent Trim */}
              <path
                d="M 80 64 L 170 64"
                stroke={activePaint.accentHex}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Santa & Hat */}
              <circle cx="116" cy="36" r="11" fill="#fde68a" />
              <path d="M 104 32 Q 116 14 130 30 Z" fill="#dc2626" />
              <circle cx="132" cy="28" r="4" fill="#ffffff" />
              {/* Gift Sack */}
              <ellipse cx="88" cy="48" rx="14" ry="11" fill="#16a34a" stroke="#facc15" strokeWidth="2" />
            </svg>

            <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
              <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
                Prévia do Trenó (Modo sem WebGL)
              </div>
              <div>
                Pintura:{' '}
                <strong className="text-amber-800 dark:text-amber-300">{activePaint.name}</strong> · Patins:{' '}
                <strong className="text-sky-700 dark:text-sky-300">{activeRunner.name}</strong>
              </div>
              <div>
                Rastro:{' '}
                <strong className="text-emerald-700 dark:text-emerald-300">{activeTrail.name}</strong> · Acessório:{' '}
                <strong className="text-slate-950 dark:text-white">{activeAccessory.name}</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
            <span>Velocidade: Nv {profile.upgrades.speed}</span>
            <span>Ímã: Nv {profile.upgrades.magnet}</span>
            <span>Escudo: Nv {profile.upgrades.shield}</span>
            <span>Bônus BNCC: Nv {profile.upgrades.bnccBonus}</span>
          </div>
        </div>
      )}

      {/* Bottom Docked Customization Drawer — leaves top area clear for sleigh inspection */}
      <section className="pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl border border-slate-300 bg-white/95 p-4 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#0b1426]/94 dark:text-slate-100">
        {/* Tabs */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Categorias da oficina">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                    active
                      ? 'bg-amber-500 text-slate-950 dark:bg-amber-400'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-950 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {tab.id === 'upgrades' && <Zap className="h-3.5 w-3.5" />}
                  {tab.id === 'paint' && <Palette className="h-3.5 w-3.5" />}
                  {tab.id === 'trail' && <Sparkles className="h-3.5 w-3.5" />}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-600 dark:text-slate-400">
            Ganhe mais estrelas coletando presentes e acertando desafios BNCC
          </span>
        </div>

        {/* Tab Contents */}
        <div className="max-h-[34vh] overflow-y-auto pr-1">
          {activeTab === 'upgrades' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {UPGRADE_SPECS.map((spec) => {
                const lv = profile.upgrades[spec.key];
                const isMax = lv >= spec.maxLevel;
                const cost = getUpgradeCost(spec, lv);
                const canAfford = profile.stars >= cost;

                return (
                  <div
                    key={spec.key}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-900/90"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                          {spec.name}
                        </h3>
                        <span className="font-mono-num text-xs font-bold text-amber-700 dark:text-amber-300">
                          Nv {lv}/{spec.maxLevel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {spec.description}
                      </p>
                      <p className="mt-2 text-xs font-medium text-sky-700 dark:text-sky-300">
                        {spec.effectLabel(lv)}
                      </p>

                      {/* Level segment bars */}
                      <div className="mt-2.5 flex gap-1">
                        {Array.from({ length: spec.maxLevel }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-sm ${
                              i < lv
                                ? 'bg-amber-500 dark:bg-amber-400'
                                : 'bg-slate-300 dark:bg-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isMax || !canAfford}
                      onClick={() => onUpgrade(spec.key)}
                      className={`mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                        isMax
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : canAfford
                            ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                      }`}
                    >
                      {isMax ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Nível Máximo
                        </>
                      ) : (
                        <>
                          <Star className="h-3.5 w-3.5 fill-current" /> Melhorar ({cost})
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'paint' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SLEIGH_PAINTS.map((p) => {
                const unlocked = profile.unlockedPaints.includes(p.id);
                const equipped = profile.customization.paint === p.id;
                const canAfford = profile.stars >= p.cost;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onSelectOrBuyPaint(p.id)}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      equipped
                        ? 'border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-slate-800'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-slate-900/90 dark:hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-md border border-slate-400/50 dark:border-white/25"
                          style={{ backgroundColor: p.primaryHex }}
                        />
                        <span
                          className="h-5 w-3 rounded-md border border-slate-400/50 dark:border-white/20"
                          style={{ backgroundColor: p.accentHex }}
                        />
                        <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                          {p.name}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {p.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-700 dark:text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-700 dark:text-sky-300">Selecionar</span>
                      ) : (
                        <span
                          className={
                            canAfford
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          <Lock className="mr-1 inline h-3 w-3" />
                          Desbloquear · {p.cost} ★
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'runner' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SLEIGH_RUNNERS.map((r) => {
                const unlocked = profile.unlockedRunners.includes(r.id);
                const equipped = profile.customization.runner === r.id;
                const canAfford = profile.stars >= r.cost;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onSelectOrBuyRunner(r.id)}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      equipped
                        ? 'border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-slate-800'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-slate-900/90 dark:hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-md border border-slate-400/50 dark:border-white/25"
                          style={{ backgroundColor: r.colorHex }}
                        />
                        <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                          {r.name}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {r.description}
                      </p>
                    </div>
                    <div className="mt-3 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-700 dark:text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-700 dark:text-sky-300">Selecionar</span>
                      ) : (
                        <span
                          className={
                            canAfford
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          <Lock className="mr-1 inline h-3 w-3" />
                          Desbloquear · {r.cost} ★
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'trail' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SLEIGH_TRAILS.map((t) => {
                const unlocked = profile.unlockedTrails.includes(t.id);
                const equipped = profile.customization.trail === t.id;
                const canAfford = profile.stars >= t.cost;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onSelectOrBuyTrail(t.id)}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      equipped
                        ? 'border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-slate-800'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-slate-900/90 dark:hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-full border border-slate-400/50 dark:border-white/30"
                          style={{ backgroundColor: t.colorHex }}
                        />
                        <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                          {t.name}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {t.description}
                      </p>
                    </div>
                    <div className="mt-3 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-700 dark:text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-700 dark:text-sky-300">Selecionar</span>
                      ) : (
                        <span
                          className={
                            canAfford
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          <Lock className="mr-1 inline h-3 w-3" />
                          Desbloquear · {t.cost} ★
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'accessory' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SLEIGH_ACCESSORIES.map((acc) => {
                const unlocked = profile.unlockedAccessories.includes(acc.id);
                const equipped = profile.customization.accessory === acc.id;
                const canAfford = profile.stars >= acc.cost;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => onSelectOrBuyAccessory(acc.id)}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      equipped
                        ? 'border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-slate-800'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-slate-900/90 dark:hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
                        {acc.name}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {acc.description}
                      </p>
                    </div>
                    <div className="mt-3 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-700 dark:text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-700 dark:text-sky-300">Selecionar</span>
                      ) : (
                        <span
                          className={
                            canAfford
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          <Lock className="mr-1 inline h-3 w-3" />
                          Desbloquear · {acc.cost} ★
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
