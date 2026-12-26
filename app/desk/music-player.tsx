import { useEffect, useRef, useState } from "react";

export function MusicPlayer({ muted }: { muted: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(35);
  const [error, setError] = useState("");

  useEffect(() => {
    const player = audio.current!;
    return () => player.pause();
  }, []);

  async function play() {
    const player = audio.current!;
    setError("");
    player.volume = volume / 100;
    try {
      await player.play();
    } catch {
      setError("Music unavailable. Try again later.");
    }
  }

  const action = (playing ? "Pause" : "Play") + " Smooth Ride — lowtyde";
  return (
    <div className="music-player" role="group" aria-label="Music player">
      <audio
        ref={audio}
        src="/sounds/smooth-ride.m4a"
        muted={muted}
        preload="none"
        loop
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setError("Music unavailable. Try again later.");
        }}
      />
      <button aria-label={action} title={action}
        onClick={() => playing ? audio.current?.pause() : void play()}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 2v12l10-6z"} />
        </svg>
      </button>
      <input
        type="range"
        aria-label="Music volume"
        aria-valuetext={volume + "%"}
        title={"Volume " + volume + "%"}
        min="0"
        max="100"
        value={volume}
        onChange={(event) => {
          const value = event.target.valueAsNumber;
          audio.current!.volume = value / 100;
          setVolume(value);
        }}
      />
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
