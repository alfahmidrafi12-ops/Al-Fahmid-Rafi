import React from 'react';
import { Volume2, VolumeX, Play, Sun, Cloud, CloudRain, Sunset, Moon, Shuffle } from 'lucide-react';
import { DRIVER_PROFILES, DriverId, WeatherType } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

interface StartMenuProps {
  selectedDriver: DriverId;
  onSelectDriver: (id: DriverId) => void;
  weather: WeatherType;
  autoWeather: boolean;
  onSelectWeather: (weather: WeatherType) => void;
  onToggleAutoWeather: () => void;
  highScore: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  selectedDriver,
  onSelectDriver,
  weather,
  autoWeather,
  onSelectWeather,
  onToggleAutoWeather,
  highScore,
  isMuted,
  onToggleMute,
  onStartGame,
}) => {
  const drivers = Object.values(DRIVER_PROFILES);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Header */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-4">
        <div className="rounded-xl border border-white/12 bg-zinc-950/90 px-5 py-4 shadow-xl">
          <h1 className="text-3xl font-bold tracking-tight text-amber-400 sm:text-5xl">
            ধান্দাবাজ ৩D
          </h1>
          <p className="mt-1 text-sm text-zinc-300 sm:text-base">
            সম্পূর্ণ ঢাকা শহর রিকশা মেহেম · পুরান ঢাকা, শাহবাগ, মতিঝিল, গুলশান ও মিরপুর
          </p>
          {highScore > 0 && (
            <p className="mt-2 text-xs text-zinc-400">
              সর্বোচ্চ রেকর্ড:{' '}
              <span className="font-display-num font-bold text-emerald-400">
                ৳{highScore.toLocaleString('en-IN')} BDT
              </span>
            </p>
          )}
        </div>

        {/* Weather Atmosphere & Audio Controls */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-zinc-950/90 p-1.5 shadow-xl">
          <button
            type="button"
            onClick={onToggleAutoWeather}
            title="খেলা চলাকালীন র‍্যান্ডম ঢাকা আবহাওয়া"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              autoWeather
                ? 'bg-emerald-500 text-zinc-950'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>র‍্যান্ডম</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectWeather('SUNNY')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !autoWeather && weather === 'SUNNY'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            <span>রোদ</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectWeather('CLOUDY')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !autoWeather && weather === 'CLOUDY'
                ? 'bg-sky-400 text-zinc-950'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Cloud className="h-3.5 w-3.5" />
            <span>মেঘলা</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectWeather('RAINY')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !autoWeather && weather === 'RAINY'
                ? 'bg-indigo-400 text-zinc-950'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <CloudRain className="h-3.5 w-3.5" />
            <span>বৃষ্টি</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectWeather('GOLDEN')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !autoWeather && weather === 'GOLDEN'
                ? 'bg-orange-400 text-zinc-950'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Sunset className="h-3.5 w-3.5" />
            <span>বিকেল</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectWeather('NIGHT')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !autoWeather && weather === 'NIGHT'
                ? 'bg-indigo-500 text-white'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            <span>রাত</span>
          </button>

          <div className="h-5 w-px bg-white/12" />

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'শব্দ চালু করুন' : 'শব্দ বন্ধ করুন'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Driver Selection & Launch Dock */}
      <div className="pointer-events-auto mx-auto w-full max-w-3xl rounded-2xl border border-white/15 bg-zinc-950/92 p-5 shadow-2xl sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-zinc-100 sm:text-lg">
            রিকশাচালক নির্বাচন করুন
          </h2>
          <p className="text-xs text-zinc-400">
            সবজির দোকান +৳১৫,০০০ · বাসের হর্ন ও সিএনজি ডজ · বেল শকওয়েভ [B]
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {drivers.map((drv) => {
            const isSelected = selectedDriver === drv.id;
            return (
              <button
                key={drv.id}
                type="button"
                onClick={() => {
                  soundEngine.playSelectGxVoice();
                  onSelectDriver(drv.id);
                }}
                className={`group flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-amber-500/15 shadow-lg shadow-amber-500/10'
                    : 'border-white/12 bg-zinc-900/80 hover:border-white/30 hover:bg-zinc-900'
                }`}
              >
                <div className="flex w-full items-center gap-3">
                  {drv.avatarUrl ? (
                    <img
                      src={drv.avatarUrl}
                      alt={drv.nameBn}
                      className="h-12 w-12 rounded-full border-2 border-amber-400 object-cover object-top shadow-md shrink-0"
                    />
                  ) : (
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 font-bold text-white shrink-0"
                      style={{
                        backgroundColor: `#${drv.panjabiColor.toString(16).padStart(6, '0')}`,
                      }}
                    >
                      {drv.nameBn.charAt(0)}
                    </div>
                  )}
                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base font-bold text-white truncate sm:text-lg">{drv.nameBn}</span>
                      <span
                        className="h-3 w-3 rounded-full border border-white/40 shrink-0"
                        style={{
                          backgroundColor: `#${drv.panjabiColor.toString(16).padStart(6, '0')}`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-zinc-300 truncate">{drv.subtitleBn}</span>
                  </div>
                </div>
                <span className="mt-2 text-xs font-medium text-amber-300">{drv.perkBn}</span>
              </button>
            );
          })}
        </div>

        {/* Sound FX Preview Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900/70 p-2.5">
          <span className="text-xs font-semibold text-amber-400 mr-1">সাউন্ড টেস্ট:</span>
          <button
            type="button"
            onClick={() => soundEngine.playDrivingMilonVoice()}
            className="rounded-lg bg-zinc-800/90 px-2 py-1 text-[11px] text-zinc-200 hover:bg-sky-500 hover:text-zinc-950 transition-colors cursor-pointer"
            title="রাস্তায় চলার ডায়লগ"
          >
            🚁 কেমন আছো মিলন
          </button>
          <button
            type="button"
            onClick={() => soundEngine.playCrashRagVoice()}
            className="rounded-lg bg-zinc-800/90 px-2 py-1 text-[11px] text-zinc-200 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
            title="ধাক্কা লাগার ডায়লগ"
          >
            💥 রাগ করলা?
          </button>
          <button
            type="button"
            onClick={() => soundEngine.playDangerDewVoice()}
            className="rounded-lg bg-zinc-800/90 px-2 py-1 text-[11px] text-zinc-200 hover:bg-amber-500 hover:text-zinc-950 transition-colors cursor-pointer"
            title="ধরা পড়ার আগের ডায়লগ"
          >
            ⚠️ মাউন্টেন ডিউ
          </button>
          <button
            type="button"
            onClick={() => soundEngine.playCaughtVulVoice()}
            className="rounded-lg bg-zinc-800/90 px-2 py-1 text-[11px] text-zinc-200 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
            title="ধরা পড়ার পরের ডায়লগ"
          >
            🚨 ক্ষমা করে দেন
          </button>
          <button
            type="button"
            onClick={() => soundEngine.playSelectGxVoice(true)}
            className="rounded-lg bg-zinc-800/90 px-2 py-1 text-[11px] text-zinc-200 hover:bg-purple-600 hover:text-white transition-colors cursor-pointer"
            title="প্লেয়ার সিলেক্ট ডায়লগ (হিসাব বোঝ না?)"
          >
            🤔 হিসাব বোঝ না?
          </button>
          <button
            type="button"
            onClick={() => soundEngine.playDipjolVoice()}
            className="rounded-lg bg-zinc-800/90 px-2 py-1 text-[11px] text-zinc-200 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
            title="মানুষ মারার ও গাড়ি স্টার্টের ডায়লগ"
          >
            😈 দিপজল
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row">
          <div className="text-xs text-zinc-400">
            <span className="text-zinc-200 font-medium">কন্ট্রোল:</span> W/S বা ↑/↓ ড্রাইভ · A/D বা ←/→ মোড় · SPACE ড্রিফট · B রিকশার বেল
          </div>

          <button
            type="button"
            onClick={onStartGame}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-7 py-3 text-base font-bold text-zinc-950 shadow-lg hover:bg-amber-400 active:scale-98 transition-all whitespace-nowrap shrink-0 cursor-pointer sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>গেম শুরু করুন</span>
          </button>
        </div>
      </div>
    </div>
  );
};
