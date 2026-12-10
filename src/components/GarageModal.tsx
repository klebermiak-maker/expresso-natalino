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

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar: Back, Title & Star Balance — keeps center 3D sleigh showcase wide open */}
      <header className="pointer-events-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-[#0b1426]/90 px-3.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Menu
          </button>

          <div className="rounded-xl border border-white/15 bg-[#0b1426]/90 px-4 py-1.5">
            <h2 className="font-display text-base font-bold leading-tight text-white sm:text-lg">
              Oficina do Trenó · Itaúba - MT
            </h2>
            {!profile.musicMuted && !profile.muted && (
              <div className="text-[11px] text-amber-200/85">
                Tocando: {currentSongTitle}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-[#0b1426]/90 px-3.5 py-2 text-sm font-bold text-amber-300">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-mono-num">{profile.stars}</span>
          </div>

          <button
            type="button"
            onClick={onNextSong}
            disabled={profile.musicMuted || profile.muted}
            aria-label={`Trocar música da oficina (atual: ${currentSongTitle})`}
            title={`Trocar música da oficina · Atual: ${currentSongTitle}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/90 text-amber-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={profile.musicMuted ? 'Ativar música natalina' : 'Silenciar música natalina'}
            title={profile.musicMuted ? 'Ativar música natalina' : `Música: ${currentSongTitle}`}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-[#0b1426]/90 transition-colors hover:bg-slate-800 ${
              profile.musicMuted || profile.muted
                ? 'border-white/10 text-slate-500'
                : 'border-amber-400/40 text-amber-300'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={profile.muted ? 'Ativar som' : 'Silenciar som'}
            title={profile.muted ? 'Ativar som' : 'Silenciar todo o áudio'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1426]/90 text-white transition-colors hover:bg-slate-800"
          >
            {profile.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onStartRace}
            className="flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-500 whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-white" />
            Correr Agora
          </button>
        </div>
      </header>

      {/* Bottom Docked Customization Drawer — leaves top 55% clear for live 3D sleigh inspection */}
      <section className="pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl border border-white/15 bg-[#0b1426]/94 p-4 shadow-2xl">
        {/* Tabs */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                    active
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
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

          <span className="text-xs text-slate-400">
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
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/90 p-3.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-white">{spec.name}</h3>
                        <span className="font-mono-num text-xs font-bold text-amber-300">
                          Nv {lv}/{spec.maxLevel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {spec.description}
                      </p>
                      <p className="mt-2 text-xs font-medium text-sky-300">
                        {spec.effectLabel(lv)}
                      </p>

                      {/* Level segment bars */}
                      <div className="mt-2.5 flex gap-1">
                        {Array.from({ length: spec.maxLevel }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-sm ${
                              i < lv ? 'bg-amber-400' : 'bg-slate-700'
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
                          ? 'bg-emerald-950/80 text-emerald-300'
                          : canAfford
                            ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                            : 'bg-slate-800 text-slate-500'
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
                        ? 'border-amber-400 bg-slate-800'
                        : 'border-white/10 bg-slate-900/90 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-md border border-white/25"
                          style={{ backgroundColor: p.primaryHex }}
                        />
                        <span
                          className="h-5 w-3 rounded-md border border-white/20"
                          style={{ backgroundColor: p.accentHex }}
                        />
                        <span className="font-display text-sm font-bold text-white">{p.name}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{p.description}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-300">Selecionar</span>
                      ) : (
                        <span className={canAfford ? 'text-amber-300' : 'text-slate-500'}>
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
                        ? 'border-amber-400 bg-slate-800'
                        : 'border-white/10 bg-slate-900/90 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-md border border-white/25"
                          style={{ backgroundColor: r.colorHex }}
                        />
                        <span className="font-display text-sm font-bold text-white">{r.name}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{r.description}</p>
                    </div>
                    <div className="mt-3 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-300">Selecionar</span>
                      ) : (
                        <span className={canAfford ? 'text-amber-300' : 'text-slate-500'}>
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
                        ? 'border-amber-400 bg-slate-800'
                        : 'border-white/10 bg-slate-900/90 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-5 w-5 rounded-full border border-white/30"
                          style={{ backgroundColor: t.colorHex }}
                        />
                        <span className="font-display text-sm font-bold text-white">{t.name}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{t.description}</p>
                    </div>
                    <div className="mt-3 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-300">Selecionar</span>
                      ) : (
                        <span className={canAfford ? 'text-amber-300' : 'text-slate-500'}>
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
                        ? 'border-amber-400 bg-slate-800'
                        : 'border-white/10 bg-slate-900/90 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-bold text-white">{acc.name}</div>
                      <p className="mt-1.5 text-xs text-slate-300">{acc.description}</p>
                    </div>
                    <div className="mt-3 text-xs font-bold">
                      {equipped ? (
                        <span className="text-emerald-300">Equipado</span>
                      ) : unlocked ? (
                        <span className="text-sky-300">Selecionar</span>
                      ) : (
                        <span className={canAfford ? 'text-amber-300' : 'text-slate-500'}>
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
