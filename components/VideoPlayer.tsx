import React, { useState, useRef, useEffect, useMemo } from 'react';
import { PlayCircle, Clock, List, Volume2, Info, Gauge, ChevronDown, Search, MousePointer2, Settings2 } from 'lucide-react';
import { TranscriptSegment } from '../types';

interface VideoPlayerProps {
  src?: string;
  poster?: string;
  title: string;
  duration: string;
  transcriptSegment?: string;
  segments?: TranscriptSegment[];
  onComplete?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  src, 
  title, 
  duration, 
  transcriptSegment, 
  segments,
  onComplete 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const segmentRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const speedMenuRef = useRef<HTMLDivElement>(null);

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];

  // Sync video playback rate
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle clicking outside the speed menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (speedMenuRef.current && !speedMenuRef.current.contains(event.target as Node)) {
        setShowSpeedMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter segments based on search
  const filteredSegments = useMemo(() => {
    if (!segments) return [];
    return segments.filter(s => s.text.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [segments, searchTerm]);

  // Find the index of the segment currently being discussed
  const activeSegmentIdx = useMemo(() => {
    if (!segments) return -1;
    let idx = -1;
    for (let i = 0; i < segments.length; i++) {
      if (segments[i].startTime <= currentTime) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [segments, currentTime]);

  // Scroll active segment into view when it changes
  useEffect(() => {
    if (autoScroll && activeSegmentIdx !== -1 && segmentRefs.current[activeSegmentIdx]) {
      segmentRefs.current[activeSegmentIdx]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeSegmentIdx, autoScroll]);

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
      if (!isPlaying) {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    if (onComplete) onComplete();
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    setCurrentTime(e.currentTarget.currentTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!src) {
    return (
        <div className="aspect-video bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-center">
            <p className="text-slate-500">Video source not available</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="aspect-video bg-black rounded-xl border border-slate-700 shadow-2xl relative group overflow-hidden">
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-cover"
          controls={isPlaying}
          onEnded={handleEnded}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          onTimeUpdate={handleTimeUpdate}
        />

        {!isPlaying && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20 flex flex-col justify-end p-8 z-10 transition-opacity duration-300">
            <div className="absolute inset-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300 cursor-pointer" onClick={handlePlay}>
              <div className="bg-blue-600/90 text-white rounded-full p-4 shadow-lg backdrop-blur-sm hover:bg-blue-500 transition-colors">
                   <PlayCircle className="w-12 h-12 fill-white border-none" />
              </div>
            </div>
            <div className="pointer-events-none">
              <h2 className="text-2xl font-bold text-white mb-2 shadow-black drop-shadow-md">{title}</h2>
              {transcriptSegment && (
                  <p className="text-slate-300 max-w-2xl text-sm mb-6 line-clamp-2 shadow-black drop-shadow-md">
                  {transcriptSegment}
                  </p>
              )}
              <div className="flex items-center gap-4 text-white/90">
                  <span className="text-xs font-medium bg-slate-800/80 px-2 py-1 rounded border border-slate-600">Video • {duration}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transcript Section */}
      <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-xl transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <List className="w-5 h-5 text-blue-500" />
            <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-[0.15em]">Module Transcript</h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search transcript..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all w-full md:w-48"
              />
            </div>

            {/* Playback Speed */}
            <div className="relative" ref={speedMenuRef}>
              <button 
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:text-blue-500 transition-all uppercase tracking-widest"
              >
                <Gauge className="w-3.5 h-3.5 text-blue-500" />
                <span>{playbackRate}x</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showSpeedMenu ? 'rotate-180' : ''}`} />
              </button>
              
              {showSpeedMenu && (
                <div className="absolute bottom-full right-0 mb-2 w-24 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-30 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
                   {speedOptions.map((speed) => (
                     <button
                       key={speed}
                       onClick={() => { setPlaybackRate(speed); setShowSpeedMenu(false); }}
                       className={`w-full px-4 py-2 text-left text-[11px] font-bold uppercase transition-colors flex justify-between items-center ${
                         playbackRate === speed ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                       }`}
                     >
                       {speed}x
                       {playbackRate === speed && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                     </button>
                   ))}
                </div>
              )}
            </div>

            {/* Auto Scroll Toggle */}
            <button 
              onClick={() => setAutoScroll(!autoScroll)}
              className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                autoScroll ? 'bg-blue-500 border-blue-400 text-white' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Auto-Follow</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar border-t border-slate-100 dark:border-slate-800 pt-4">
          {filteredSegments.length > 0 ? (
            filteredSegments.map((segment) => {
              const originalIdx = segments?.indexOf(segment) ?? -1;
              const isActive = activeSegmentIdx === originalIdx;
              
              return (
                <button
                  key={originalIdx}
                  ref={el => { if (originalIdx !== -1) segmentRefs.current[originalIdx] = el; }}
                  onClick={() => handleSeek(segment.startTime)}
                  className={`flex items-start gap-4 p-4 rounded-xl transition-all text-left relative border-2 ${
                    isActive 
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500/50 ring-1 ring-blue-500/10' 
                      : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  <div className={`flex flex-col items-center justify-center min-w-[50px] h-10 rounded-lg font-mono text-[11px] font-black border transition-all ${
                    isActive ? 'bg-blue-600 text-white border-blue-400 shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                  }`}>
                    {formatTime(segment.startTime)}
                  </div>
                  
                  <div className="flex-1">
                    <p className={`text-sm leading-relaxed transition-colors ${
                      isActive ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-600 dark:text-slate-400'
                    }`}>
                      {segment.text}
                    </p>
                    {isActive && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <Volume2 className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                        <span className="text-[10px] text-blue-500 font-black uppercase tracking-widest">Now Playing</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="py-12 flex flex-col items-center text-center">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 text-sm font-medium">No segments found matching "{searchTerm}"</p>
              <button onClick={() => setSearchTerm('')} className="mt-2 text-blue-500 text-xs font-bold uppercase tracking-widest">Clear Search</button>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-widest font-black">
          <div className="flex items-center gap-2">
            <MousePointer2 className="w-3 h-3" /> Click segment to jump to time
          </div>
          <div>{formatTime(currentTime)} / {duration}</div>
        </div>
      </div>
    </div>
  );
};
