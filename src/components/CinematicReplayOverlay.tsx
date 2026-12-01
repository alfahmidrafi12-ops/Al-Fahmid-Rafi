import React from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, SkipForward } from 'lucide-react';
import { ReplayHighlightHudInfo, StallCategory } from '../types/game';

interface CinematicReplayOverlayProps {
  replay: ReplayHighlightHudInfo;
  onPrevClip: () => void;
  onNextClip: () => void;
  onSkipReplay: () => void;
}

const STALL_CATEGORY_LABELS: Record<StallCategory, string> = {
  veggie: 'তাজা সবজির আড়ৎ',
  flower: 'ফুলের দোকান',
  chai: 'মামার চায়ের টং',
  vendor: 'রাস্তার হকার ভ্যান',
};

export const CinematicReplayOverlay: React.FC<CinematicReplayOverlayProps> = ({
  replay,
  onPrevClip,
  onNextClip,
  onSkipReplay,
}) => {
  const isFatal = Boolean(replay.isFatalCrash);
  const categoryLabel = isFatal
    ? 'রিকশা ভাঙার মুহূর্ত'
    : STALL_CATEGORY_LABELS[replay.stallCategory];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Top Cinema Letterbox Bar */}
      <div className="pointer-events-auto flex items-center justify-between border-b border-white/10 bg-black/92 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-md border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-300">
            <Clapperboard className="h-3.5 w-3.5" />
            <span>{isFatal ? 'দুর্ঘটনা ও ভাঙন রিপ্লে' : 'সিনেমাটিক রিপ্লে'}</span>
          </div>

          <span className="font-display-num text-xs font-bold text-amber-300 sm:text-sm">
            {isFatal ? 'রিকশা যেভাবে ভেঙেছে' : `সেরা হাইলাইট`} {replay.clipIndex + 1} / {replay.totalClips}
          </span>

          <span className="hidden text-xs text-zinc-400 sm:inline">
            · {replay.districtNameBn}
          </span>
        </div>

        <button
          type="button"
          onClick={onSkipReplay}
          className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <span>ফলাফল দেখুন</span>
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom Cinema Letterbox Bar + Highlight Impact Banner */}
      <div className="flex flex-col">
        {replay.impactReached && (
          <div
            className={`mx-auto mb-3 rounded-xl border bg-zinc-950/90 px-4 py-2 text-center shadow-2xl ${
              isFatal ? 'border-rose-500/60' : 'border-amber-400/40'
            }`}
          >
            {isFatal ? (
              <>
                <div className="text-lg font-extrabold text-rose-400 sm:text-2xl">
                  💥 রিকশা ভেঙে চুরমার!
                </div>
                <div className="text-xs font-semibold text-amber-200">
                  {replay.crashCauseBn || 'হেলথ শেষ হয়ে রিকশা সম্পূর্ণ ভেঙে গেছে'}
                </div>
              </>
            ) : (
              <>
                <div className="font-display-num text-lg font-extrabold text-emerald-400 sm:text-2xl">
                  +৳{replay.earned.toLocaleString('en-IN')} BDT
                </div>
                <div className="text-xs font-semibold text-zinc-200">
                  {replay.combo > 1 ? `${replay.combo}x কম্বো · ` : ''}
                  {categoryLabel} সাফ!
                </div>
              </>
            )}
          </div>
        )}

        <div className="pointer-events-auto border-t border-white/10 bg-black/92 px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-4xl flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <div className="flex items-center gap-2 font-semibold">
                <span className={isFatal ? 'text-rose-400' : 'text-amber-400'}>
                  {isFatal ? '💥' : '★'}
                </span>
                <span>{categoryLabel}</span>
                {isFatal && replay.crashCauseBn && (
                  <span className="hidden text-rose-300 sm:inline">
                    ({replay.crashCauseBn})
                  </span>
                )}
                {!isFatal && replay.combo > 1 && (
                  <span className="font-display-num text-emerald-400">
                    ({replay.combo}x কম্বো · ৳{replay.earned.toLocaleString('en-IN')})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrevClip}
                  disabled={replay.clipIndex === 0}
                  className="flex items-center gap-1 rounded-md border border-white/15 bg-zinc-900 px-2 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">আগের</span>
                </button>
                <button
                  type="button"
                  onClick={onNextClip}
                  className="flex items-center gap-1 rounded-md border border-white/15 bg-zinc-900 px-2 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                >
                  <span className="hidden sm:inline">
                    {replay.clipIndex + 1 >= replay.totalClips ? 'শেষ করুন' : 'পরের'}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Segmented Highlight Reel Progress */}
            <div className="flex items-center gap-1.5">
              {Array.from({ length: replay.totalClips }).map((_, i) => {
                const fill =
                  i < replay.clipIndex
                    ? 1
                    : i === replay.clipIndex
                      ? Math.max(0, Math.min(1, replay.progressRatio))
                      : 0;
                return (
                  <div
                    key={i}
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800"
                  >
                    <div
                      className="h-full origin-left bg-amber-400 transition-transform duration-75"
                      style={{ transform: `scaleX(${fill})` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
