import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { Language } from '../data/partyData';

interface AnthemAudioPlayerProps {
  lang: Language;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AnthemAudioPlayer({ lang }: AnthemAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };
    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const onPause = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('play', onPlay);
    };
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  return (
    <section
      aria-label={lang === 'bn' ? 'দলীয় অডিও সংগীত' : 'Official Party Anthem Audio'}
      className="border-t border-stone-200 bg-white"
    >
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8 py-10 lg:py-12">
        <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#14532D] text-[#FAF9F6]">
              <Music className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#14532D]">
                {lang === 'bn'
                  ? 'আবিজা পার্টি · দলীয় সংগীত (অডিও)'
                  : 'Abiza Party · Official Anthem (Audio Only)'}
              </p>
              <h3 className="mt-0.5 font-display text-xl font-semibold text-[#1C1917]">
                {lang === 'bn'
                  ? 'নতুন দিনের জয় — ঐক্যবদ্ধ বাংলাদেশ'
                  : 'Natun Diner Joy — United Bangladesh'}
              </h3>
            </div>
          </div>

          <div className="flex-1 max-w-xl w-full flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={
                isPlaying
                  ? lang === 'bn'
                    ? 'গান থামান'
                    : 'Pause audio'
                  : lang === 'bn'
                    ? 'গান চালু করুন'
                    : 'Play audio'
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-[#FAF9F6] hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 translate-x-0.5" />
              )}
            </button>

            <div className="flex-1 min-w-0 space-y-1">
              <input
                type="range"
                min={0}
                max={duration || 183}
                step={0.5}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                aria-label={lang === 'bn' ? 'অডিও সময় নিয়ন্ত্রণ' : 'Seek audio timeline'}
                className="w-full accent-[#14532D] cursor-pointer h-1.5"
              />
              <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 tabular-nums">
                <span>{formatSeconds(currentTime)}</span>
                <span>{duration > 0 ? formatSeconds(duration) : '3:02'}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={
                isMuted
                  ? lang === 'bn'
                    ? 'শব্দ চালু করুন'
                    : 'Unmute audio'
                  : lang === 'bn'
                    ? 'নীরব করুন'
                    : 'Mute audio'
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-stone-500" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#14532D]" />
              )}
            </button>

            <audio
              ref={audioRef}
              src="/assets/abiza-party-anthem.mp3"
              preload="metadata"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
