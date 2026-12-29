import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { MUSIC_TRACKS, MusicTrack } from '../types';

interface MiniMusicDockProps {
  isPlaying: boolean;
  currentTrack: MusicTrack['id'];
  muted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export function MiniMusicDock({
  isPlaying,
  currentTrack,
  muted,
  onTogglePlay,
  onToggleMute,
}: MiniMusicDockProps) {
  const track =
    MUSIC_TRACKS.find((t) => t.id === currentTrack) ?? MUSIC_TRACKS[0];

  return (
    <div
      aria-label="Quick music controls"
      className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-xl border border-white/15 bg-[#0a0f1c]/90 p-2 backdrop-blur-md shadow-2xl"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        className="neon-btn-primary accent-border-focus inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
        )}
      </button>

      <div className="hidden min-w-0 pr-1 sm:block">
        <p className="max-w-[128px] truncate text-xs font-medium text-white">
          {track.title}
        </p>
        <p className="text-[11px] text-slate-400">
          {isPlaying ? 'Playing' : 'Paused'}
        </p>
      </div>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
      >
        {muted ? (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
