import { useEffect, useRef } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { MUSIC_TRACKS, MusicTrack, NeonTheme, THEME_PALETTES } from '../types';

interface MusicSectionProps {
  isPlaying: boolean;
  currentTrack: MusicTrack['id'];
  volume: number;
  muted: boolean;
  sfxEnabled: boolean;
  theme: NeonTheme;
  onTogglePlay: () => void;
  onSelectTrack: (trackId: MusicTrack['id']) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleSfx: () => void;
}

export function MusicSection({
  isPlaying,
  currentTrack,
  volume,
  muted,
  sfxEnabled,
  theme,
  onTogglePlay,
  onSelectTrack,
  onVolumeChange,
  onToggleMute,
  onToggleSfx,
}: MusicSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<NeonTheme>(theme);
  const playingRef = useRef<boolean>(isPlaying);

  themeRef.current = theme;
  playingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    const barCount = 32;
    const fallbackData = new Uint8Array(barCount);

    const draw = (now: number) => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const analyser = audioEngine.getAnalyser();
      const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : fallbackData;
      if (analyser && playingRef.current) {
        analyser.getByteFrequencyData(data);
      }

      const palette = THEME_PALETTES[themeRef.current];
      const gap = 4;
      const barWidth = (width - gap * (barCount - 1)) / barCount;

      for (let i = 0; i < barCount; i++) {
        let ratio = 0.08;
        if (playingRef.current) {
          const val = data[i % data.length] ?? 0;
          ratio = Math.max(
            0.12,
            val > 4
              ? val / 255
              : 0.14 + 0.16 * Math.abs(Math.sin(now * 0.004 + i * 0.4))
          );
        } else {
          ratio = 0.08 + 0.04 * Math.sin(now * 0.0015 + i * 0.45);
        }

        const barHeight = Math.max(4, ratio * (height - 8));
        const x = i * (barWidth + gap);
        const y = height - barHeight;

        const grad = ctx.createLinearGradient(0, height, 0, y);
        grad.addColorStop(0, palette.primary);
        grad.addColorStop(1, palette.secondary);

        ctx.fillStyle = grad;
        ctx.globalAlpha = playingRef.current ? 0.92 : 0.35;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 3);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      frameId = requestAnimationFrame(draw);
    };

    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const activeTrack =
    MUSIC_TRACKS.find((t) => t.id === currentTrack) ?? MUSIC_TRACKS[0];

  return (
    <section
      id="music"
      className="mx-auto w-full max-w-[1200px] scroll-mt-24 border-t border-white/8 px-5 py-20 sm:px-8 lg:py-24"
    >
      <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
            Live Synthesized Audio · Plays in Browser
          </p>
          <h2 className="font-display mt-2 text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-tight text-white [text-wrap:balance]">
            Midnight Background Music
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Built-in ambient tracks generated directly in your browser so the
            music starts instantly with zero buffering.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Visualizer & Controls */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0c111d] p-6 sm:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">
                  {activeTrack.mood} · <span className="font-mono-num">{activeTrack.bpm} BPM</span>
                </p>
                <h3 className="font-display mt-1 text-2xl font-bold text-white">
                  {activeTrack.title}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {activeTrack.description}
                </p>
              </div>

              <button
                type="button"
                onClick={onTogglePlay}
                className="neon-btn-primary accent-border-focus inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause Music</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Play Music</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-7 overflow-hidden rounded-xl border border-white/8 bg-[#070a12] px-4 py-4">
              <canvas
                ref={canvasRef}
                width={640}
                height={120}
                aria-label="Audio frequency visualizer"
                className="h-24 w-full sm:h-28"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t border-white/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#070a12] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <label className="flex flex-1 flex-col gap-1">
                <span className="flex justify-between text-xs text-slate-400">
                  <span>Volume</span>
                  <span className="font-mono-num">
                    {muted ? '0%' : `${Math.round(volume * 100)}%`}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={muted ? 0 : volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  aria-label="Music volume"
                  className="accent-range h-1.5 w-full cursor-pointer rounded-full bg-white/10"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-pressed={sfxEnabled}
              className={`min-h-[40px] whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                sfxEnabled
                  ? 'border-[var(--accent)]/50 bg-[var(--accent)]/12 text-white'
                  : 'border-white/10 bg-[#070a12] text-slate-400 hover:text-white'
              }`}
            >
              Firework Sound: {sfxEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        {/* Track Selector */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          {MUSIC_TRACKS.map((track, idx) => {
            const active = track.id === currentTrack;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                className={`flex flex-1 flex-col justify-between rounded-2xl border p-5 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)]/55 bg-[#11192b]'
                    : 'border-white/10 bg-[#0c111d] hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      0{idx + 1}. {track.mood} ·{' '}
                      <span className="font-mono-num">{track.bpm} BPM</span>
                    </p>
                    <p className="font-display mt-1 text-base font-semibold text-white">
                      {track.title}
                    </p>
                  </div>
                  <span
                    className={`mt-1 text-xs font-medium ${
                      active ? 'text-[var(--accent)]' : 'text-slate-500'
                    }`}
                  >
                    {active && isPlaying ? 'Playing' : active ? 'Selected' : 'Select'}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {track.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
