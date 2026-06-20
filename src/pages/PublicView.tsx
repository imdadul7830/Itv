import { useEffect, useState, useMemo } from 'react';
import { VideoPlayer } from '../components/VideoPlayer.js';
import { Share2, Maximize2, MessageSquare, Clock } from 'lucide-react';

interface Program {
  id: number;
  title: string;
  description: string;
  sourceUrl: string;
  category: string;
  duration: number;
}
interface Schedule {
  id: number;
  startTime: string;
  endTime: string;
  program: Program;
}

export default function PublicView() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [tickers, setTickers] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/public/schedule')
        .then(r => r.json())
        .then(data => setSchedules(Array.isArray(data) ? data : []))
        .catch(console.error),
      fetch('/api/public/tickers')
        .then(r => r.json())
        .then(data => setTickers(Array.isArray(data) ? data : []))
        .catch(console.error)
    ]).finally(() => setIsLoading(false));

    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Determine current program based on time
  const currentSchedule = useMemo(() => {
    return schedules.find(s => {
      const start = new Date(s.startTime);
      const end = new Date(s.endTime);
      return currentTime >= start && currentTime <= end;
    });
  }, [schedules, currentTime]);

  const fallbackSrc = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

  const videoSrc = currentSchedule?.program.sourceUrl || fallbackSrc;
  
  const isYoutube = videoSrc.includes('youtube.com') || videoSrc.includes('youtu.be');
  const isM3u8 = videoSrc.includes('.m3u8');
  
  let videoType = "video/mp4";
  if (isM3u8) videoType = "application/x-mpegURL";
  if (isYoutube) videoType = "video/youtube";

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-68px)] relative">
      
      {/* Ticker Layer (Absolute across top) */}
      {isLoading ? (
        <div className="absolute top-0 w-full z-40 bg-zinc-900/90 border-b border-zinc-800 flex overflow-hidden backdrop-blur-md h-10 items-center animate-pulse">
          <div className="bg-zinc-800 px-4 h-full flex items-center w-32 border-r border-zinc-700"></div>
          <div className="flex-1 overflow-hidden relative flex space-x-8 px-8">
             <div className="h-4 w-48 bg-zinc-800 rounded"></div>
             <div className="h-4 w-64 bg-zinc-800 rounded"></div>
             <div className="h-4 w-56 bg-zinc-800 rounded"></div>
          </div>
        </div>
      ) : tickers.length > 0 && (
        <div className="absolute top-0 w-full z-40 bg-zinc-900/90 border-b border-zinc-800 flex overflow-hidden backdrop-blur-md h-10 items-center">
          <div className="bg-red-600 px-4 h-full flex items-center font-bold tracking-wider z-10 shrink-0 text-sm">
            BREAKING
          </div>
          <div className="flex-1 overflow-hidden relative">
            <div className="animate-marquee whitespace-nowrap text-sm text-zinc-300">
              {tickers.map((t, i) => (
                <span key={i} className="mx-8">
                   {t.isBreaking && <span className="w-2 h-2 rounded-full inline-block bg-red-500 mr-2 blink"/>}
                  {t.message}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Player Area */}
      <div className="flex-1 flex flex-col h-full bg-zinc-950 pt-10">
        {isLoading ? (
          <div className="relative w-full flex-1 min-h-[40vh] bg-zinc-900 group flex items-center justify-center border-b border-black">
            <div className="animate-pulse flex items-center gap-2 opacity-50">
              <span className="font-extrabold italic text-zinc-700 tracking-widest text-4xl" style={{ textShadow: '2px 2px 0px #18181b' }}>SASO</span>
              <span className="font-bold italic text-zinc-600 ml-1 font-serif text-4xl">Prime</span>
            </div>
          </div>
        ) : (
          <div className="relative w-full flex-1 min-h-[40vh] bg-black group">
            <VideoPlayer src={videoSrc} type={videoType} />
            
            {/* Permanent Channel Logo Layer */}
            <div className="pointer-events-none absolute inset-0 p-6 flex flex-col justify-between z-10 w-full h-full">
              <div className="flex justify-end items-start w-full">
                {/* Always visible logo and LIVE badge */}
                <div className="flex items-center gap-2 drop-shadow-md">
                  <div className="bg-red-600 px-2.5 py-1 rounded text-xs font-bold animate-pulse shadow-lg text-white">
                    LIVE
                  </div>
                  <div className="bg-black/40 backdrop-blur-sm shadow-xl rounded px-3 py-1.5 flex items-center border border-white/10">
                    <span className="font-extrabold italic text-white tracking-wider text-lg" style={{ textShadow: '2px 2px 0px #DC2626' }}>SASO</span>
                    <span className="font-bold italic text-red-500 ml-1 font-serif text-lg">Prime</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Hover Info Overlay */}
            <div className="pointer-events-none absolute inset-0 p-6 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
              <div className="flex justify-start items-start">
                <div className="bg-black/60 backdrop-blur-md rounded px-4 py-2 text-sm font-medium border border-white/10 shadow-lg text-white">
                  {currentSchedule?.program.title || 'SASO Prime LIVE Stream'}
                </div>
              </div>

              <div className="flex justify-between items-end pb-12 px-2">
                <div className="font-mono text-sm bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 shadow-lg text-white">
                  {currentTime.toLocaleTimeString()}
                </div>
                <div className="font-mono text-sm font-bold bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 shadow-lg text-red-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> 1,204 Viewers
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EPG Overview */}
        <div className="h-64 bg-zinc-900 border-t border-zinc-800 p-6 flex flex-col">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" /> 
            Up Next
          </h2>
          <div className="flex-1 overflow-x-auto pb-4">
            <div className="flex gap-4 w-max">
               {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="w-72 p-4 rounded-xl border border-white/5 bg-zinc-800/50 animate-pulse flex flex-col gap-2">
                      <div className="h-4 w-16 bg-zinc-700/50 rounded"></div>
                      <div className="h-5 w-48 bg-zinc-700/50 rounded"></div>
                      <div className="h-4 w-full bg-zinc-700/50 rounded mt-2"></div>
                      <div className="h-4 w-3/4 bg-zinc-700/50 rounded"></div>
                    </div>
                  ))
               ) : schedules.length > 0 ? schedules.map((sch, i) => {
                 const start = new Date(sch.startTime);
                 const isActive = currentSchedule?.id === sch.id;
                 return (
                  <div key={sch.id} className={`w-72 p-4 rounded-xl border flex flex-col gap-2 transition ${isActive ? 'bg-indigo-950/50 border-indigo-500/50' : 'bg-black/40 border-white/5 hover:bg-zinc-800/50'}`}>
                    <div className="text-xs text-indigo-400 font-mono">
                      {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="font-medium truncate">{sch.program.title}</div>
                    <div className="text-sm text-zinc-500 line-clamp-2">{sch.program.description || 'No description'}</div>
                  </div>
                 )
               }) : (
                 <div className="text-zinc-500 italic flex items-center justify-center p-8 border border-dashed border-white/10 rounded-xl px-12">
                    No upcoming programs scheduled yet.
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Live Chat */}
      <div className="w-full lg:w-[380px] bg-zinc-950 border-l border-zinc-900 flex flex-col pt-10">
        <div className="p-4 border-b border-zinc-900 flex justify-between items-center">
          <h3 className="font-semibold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            Live Chat
          </h3>
          <span className="text-xs text-zinc-500 font-mono px-2 py-1 bg-zinc-900 rounded">Read-only preview</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          <div className="text-sm">
            <span className="font-bold text-indigo-400 cursor-pointer">System</span>
            <span className="text-zinc-400 ml-2">Welcome to SASO Prime Chat. Login to participate.</span>
          </div>
          {/* Mock messages for preview since Realtime is heavy to implement without user req components */}
           <div className="text-sm">
            <span className="font-bold text-amber-400 cursor-pointer">Alice99</span>
            <span className="text-zinc-200 ml-2">This quality is amazing! 📺</span>
          </div>
          <div className="text-sm">
            <span className="font-bold text-cyan-400 cursor-pointer">Bob_Viewer</span>
            <span className="text-zinc-200 ml-2">What time does the news start?</span>
          </div>
        </div>
        <div className="p-4 bg-zinc-900/50 border-t border-zinc-900">
          <div className="bg-black border border-zinc-800 rounded-lg p-3 text-sm text-zinc-500 mb-2 cursor-not-allowed text-center">
            Log in to chat
          </div>
        </div>
      </div>
    </div>
  )
}
