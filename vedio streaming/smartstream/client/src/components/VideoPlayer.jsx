import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  BookmarkPlus,
  Compass,
  AlertCircle
} from 'lucide-react';

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '00:00';
  const sec = Math.floor(seconds);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const VideoPlayer = forwardRef(
  (
    {
      videoUrl,
      title,
      initialPosition = 0,
      notes = [],
      onProgressUpdate,
      onAddNoteAtCurrentTime
    },
    ref
  ) => {
    const videoRef = useRef(null);
    const containerRef = useRef(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    const [resumePrompt, setResumePrompt] = useState(null);

    const controlsTimeoutRef = useRef(null);

    // Expose seekTo method to parent components (so note clicks can seek video)
    useImperativeHandle(ref, () => ({
      seekTo: (timeInSeconds) => {
        if (videoRef.current) {
          videoRef.current.currentTime = timeInSeconds;
          videoRef.current.play().catch(() => {});
          setIsPlaying(true);
        }
      },
      getCurrentTime: () => currentTime,
      play: () => videoRef.current?.play(),
      pause: () => videoRef.current?.pause()
    }));

    // Check if initialPosition was saved from previous watch session
    useEffect(() => {
      if (initialPosition && initialPosition > 5) {
        setResumePrompt(initialPosition);
      }
    }, [initialPosition]);

    const handleApplyResume = () => {
      if (videoRef.current && resumePrompt) {
        videoRef.current.currentTime = resumePrompt;
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      setResumePrompt(null);
    };

    const handleDismissResume = () => {
      setResumePrompt(null);
    };

    // Time update handler
    const handleTimeUpdate = () => {
      if (!videoRef.current) return;
      const current = videoRef.current.currentTime;
      setCurrentTime(current);

      // Notify parent periodically (every few seconds) for progress tracking
      if (onProgressUpdate && Math.floor(current) % 4 === 0) {
        onProgressUpdate(current, videoRef.current.duration);
      }
    };

    const handleLoadedMetadata = () => {
      if (!videoRef.current) return;
      setDuration(videoRef.current.duration);
    };

    // Play/Pause toggle
    const togglePlay = () => {
      if (!videoRef.current) return;
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
        if (onProgressUpdate) {
          onProgressUpdate(videoRef.current.currentTime, videoRef.current.duration);
        }
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    };

    // Skip backward / forward 10 seconds
    const skip = (seconds) => {
      if (!videoRef.current) return;
      videoRef.current.currentTime = Math.min(
        duration,
        Math.max(0, videoRef.current.currentTime + seconds)
      );
    };

    // Seek bar change
    const handleSeekChange = (e) => {
      const newTime = parseFloat(e.target.value);
      if (videoRef.current) {
        videoRef.current.currentTime = newTime;
        setCurrentTime(newTime);
      }
    };

    // Volume change
    const handleVolumeChange = (e) => {
      const newVol = parseFloat(e.target.value);
      setVolume(newVol);
      if (videoRef.current) {
        videoRef.current.volume = newVol;
        videoRef.current.muted = newVol === 0;
        setIsMuted(newVol === 0);
      }
    };

    const toggleMute = () => {
      if (!videoRef.current) return;
      if (isMuted) {
        videoRef.current.muted = false;
        videoRef.current.volume = volume || 0.5;
        setIsMuted(false);
      } else {
        videoRef.current.muted = true;
        setIsMuted(true);
      }
    };

    // Speed change
    const handleSpeedChange = (rate) => {
      setPlaybackRate(rate);
      if (videoRef.current) {
        videoRef.current.playbackRate = rate;
      }
      setShowSpeedMenu(false);
    };

    // Fullscreen toggle
    const toggleFullscreen = () => {
      if (!containerRef.current) return;
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(() => {});
        setIsFullscreen(true);
      } else {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    };

    // Hide controls on inactivity
    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      if (isPlaying) {
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false);
          setShowSpeedMenu(false);
        }, 3000);
      }
    };

    return (
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => isPlaying && setShowControls(false)}
        className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group select-none border border-slate-800"
      >
        {/* HTML5 Native Video Tag */}
        <video
          ref={videoRef}
          src={videoUrl}
          onClick={togglePlay}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => {
            setIsPlaying(false);
            if (onProgressUpdate && videoRef.current) {
              onProgressUpdate(videoRef.current.duration, videoRef.current.duration);
            }
          }}
          className="w-full h-full object-contain cursor-pointer"
          playsInline
        />

        {/* Big Center Play Button Overlay (when paused) */}
        {!isPlaying && (
          <div
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer backdrop-blur-[2px] transition-all"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-xl hover:scale-110 hover:bg-blue-600 transition-all">
              <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-white" />
            </div>
          </div>
        )}

        {/* Resume from last saved playback position alert banner */}
        {resumePrompt && (
          <div className="absolute top-4 left-4 right-4 sm:left-6 sm:right-auto z-30 bg-slate-900/90 backdrop-blur-md text-white px-4 py-3 rounded-xl border border-blue-500/40 shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <Compass className="w-5 h-5 text-blue-400 shrink-0 animate-spin" />
            <div className="text-xs">
              <p className="font-semibold">Resume Lecture?</p>
              <p className="text-slate-300">
                You were at <span className="text-blue-400 font-mono font-bold">{formatTime(resumePrompt)}</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 ml-2">
              <button
                onClick={handleApplyResume}
                className="px-2.5 py-1 text-xs font-bold bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
              >
                Resume
              </button>
              <button
                onClick={handleDismissResume}
                className="px-2 py-1 text-xs text-slate-400 hover:text-white"
              >
                Start Over
              </button>
            </div>
          </div>
        )}

        {/* Custom Video Controls Bar */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-3 pt-8 transition-opacity duration-300 ${
            showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Progress Seek Bar with Smart Note Markers */}
          <div className="relative flex items-center mb-2.5 group/seek">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeekChange}
              className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer focus:outline-none hover:h-2 transition-all relative z-10"
              style={{
                background: `linear-gradient(to right, #3b82f6 ${(currentTime / (duration || 1)) * 100}%, rgba(255,255,255,0.25) ${(currentTime / (duration || 1)) * 100}%)`
              }}
            />

            {/* Render Note Timestamp Markers on the Timeline Bar */}
            {duration > 0 &&
              notes.map((n) => {
                const percent = Math.min(100, Math.max(0, (n.timestamp / duration) * 100));
                return (
                  <button
                    key={n._id || n.timestamp}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (videoRef.current) {
                        videoRef.current.currentTime = n.timestamp;
                      }
                    }}
                    title={`Note [${n.timestampFormatted}]: ${n.title}`}
                    className="absolute z-20 w-2.5 h-2.5 bg-amber-400 border border-white rounded-full -translate-x-1/2 hover:scale-150 transition-transform shadow-xs"
                    style={{ left: `${percent}%` }}
                  />
                );
              })}
          </div>

          {/* Action Buttons Row */}
          <div className="flex items-center justify-between text-white text-xs sm:text-sm">
            {/* Left Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={togglePlay}
                className="p-1.5 hover:text-blue-400 transition-colors"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
              </button>

              <button
                onClick={() => skip(-10)}
                className="p-1.5 hover:text-blue-400 transition-colors"
                title="Rewind 10 seconds"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => skip(10)}
                className="p-1.5 hover:text-blue-400 transition-colors"
                title="Forward 10 seconds"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {/* Volume Slider */}
              <div className="flex items-center gap-1.5 group/volume ml-1">
                <button onClick={toggleMute} className="hover:text-blue-400 transition-colors">
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-14 sm:w-18 h-1 bg-white/30 rounded-lg cursor-pointer accent-blue-500"
                />
              </div>

              {/* Timestamp Counter */}
              <div className="font-mono text-xs text-slate-300 ml-2 hidden sm:block">
                <span className="text-white font-bold">{formatTime(currentTime)}</span> / {formatTime(duration)}
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3 relative">
              {/* Add Smart Note Button directly on player */}
              {onAddNoteAtCurrentTime && (
                <button
                  onClick={() => onAddNoteAtCurrentTime(currentTime)}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-blue-600/90 hover:bg-blue-600 rounded-lg text-white transition-all shadow-xs"
                  title="Bookmark note at current timestamp"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Add Note ({formatTime(currentTime)})</span>
                </button>
              )}

              {/* Playback Speed Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-semibold text-xs tracking-wider transition-colors"
                >
                  {playbackRate}x
                </button>

                {showSpeedMenu && (
                  <div className="absolute right-0 bottom-8 w-24 bg-slate-900 border border-slate-700 rounded-xl py-1 shadow-2xl z-40">
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => handleSpeedChange(rate)}
                        className={`w-full text-left px-3 py-1.5 text-xs hover:bg-blue-600/30 flex items-center justify-between ${
                          playbackRate === rate ? 'text-blue-400 font-bold' : 'text-slate-300'
                        }`}
                      >
                        <span>{rate}x</span>
                        {playbackRate === rate && <span className="text-blue-400">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Fullscreen Button */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 hover:text-blue-400 transition-colors"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

export default VideoPlayer;
