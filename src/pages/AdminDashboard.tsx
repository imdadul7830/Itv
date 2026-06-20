import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { User } from 'firebase/auth';
import { Video, Calendar, Rss, Megaphone, Activity, Plus } from 'lucide-react';

export default function AdminDashboard({ user }: { user: User }) {
  const [role, setRole] = useState('user');
  
  useEffect(() => {
    user.getIdToken().then(token => {
      fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }).then(r => r.json()).then(data => {
        if(data.user) setRole(data.user.role);
      });
    });
  }, [user]);

  const location = useLocation();
  const tabs = [
    { name: 'Programs', path: '/admin/programs', icon: Video },
    { name: 'Schedules', path: '/admin/schedules', icon: Calendar },
    { name: 'Tickers', path: '/admin/tickers', icon: Rss },
    { name: 'Analytics', path: '/admin/analytics', icon: Activity },
  ];

  return (
    <div className="flex h-[calc(100vh-68px)] flex-col lg:flex-row">
      <div className="w-full lg:w-64 bg-zinc-950 border-r border-zinc-900 flex flex-col">
        <div className="p-6 border-b border-zinc-900">
           <div className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-1">Signed in as</div>
           <div className="font-medium truncate">{user.email}</div>
           <div className="text-xs text-indigo-400 mt-1 capitalize p-1 bg-indigo-500/10 inline-block rounded">{role}</div>
        </div>
        <nav className="p-4 flex-1 flex flex-col gap-2">
          {tabs.map(tab => {
            const active = location.pathname.startsWith(tab.path);
            const Icon = tab.icon;
            return (
              <Link 
                key={tab.path} 
                to={tab.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${active ? 'bg-indigo-600 font-medium' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}
              >
                <Icon className="w-5 h-5"/>
                {tab.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto bg-black p-8">
        <Routes>
          <Route path="programs" element={<ProgramsManager user={user} />} />
          <Route path="schedules" element={<SchedulesManager user={user} />} />
          <Route path="tickers" element={<TickersManager user={user} />} />
          <Route path="*" element={<div className="text-zinc-500">Select a management module.</div>} />
        </Routes>
      </div>
    </div>
  );
}

function ProgramsManager({ user }: { user: User }) {
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form
  const [title, setTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const fetchPrograms = async () => {
    const token = await user.getIdToken();
    const res = await fetch('/api/admin/programs', { headers: { 'Authorization': `Bearer ${token}` }});
    setPrograms(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchPrograms(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await user.getIdToken();
    await fetch('/api/admin/programs', {
      method: "POST",
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, sourceUrl, category: 'VOD', duration: 3600 })
    });
    setTitle('');
    setSourceUrl('');
    fetchPrograms();
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Content Library</h2>
      
      <form onSubmit={add} className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1">Title</label>
          <input required value={title} onChange={e=>setTitle(e.target.value)} className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-2 focus:border-indigo-500 outline-none" placeholder="Program Name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1">Source URL (MP4 / HLS)</label>
          <input required value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-2 focus:border-indigo-500 outline-none" placeholder="https://" />
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 h-10 rounded-lg font-medium transition flex items-center justify-center gap-2">
          <Plus className="w-4 h-4"/> Add Program
        </button>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-950 text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="px-6 py-4 font-medium">Title</th>
              <th className="px-6 py-4 font-medium">Source</th>
              <th className="px-6 py-4 font-medium">Category</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
             {programs.map(p => (
               <tr key={p.id} className="hover:bg-white/5 transition">
                 <td className="px-6 py-4 font-medium">{p.title}</td>
                 <td className="px-6 py-4 text-zinc-400 truncate max-w-[200px]">{p.sourceUrl}</td>
                 <td className="px-6 py-4"><span className="px-2 py-1 bg-zinc-800 rounded text-xs">{p.category}</span></td>
               </tr>
             ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SchedulesManager({ user }: { user: User }) {
   const [programs, setPrograms] = useState<any[]>([]);
   const [schedules, setSchedules] = useState<any[]>([]);

   const fetchData = async () => {
    const token = await user.getIdToken();
    const res = await fetch('/api/admin/programs', { headers: { 'Authorization': `Bearer ${token}` }});
    setPrograms(await res.json());

    const schedRes = await fetch('/api/admin/schedules', { headers: { 'Authorization': `Bearer ${token}` }});
    setSchedules(await schedRes.json());
  }

  useEffect(() => { fetchData(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const token = await user.getIdToken();
    await fetch('/api/admin/schedules', {
      method: "POST",
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        programId: fd.get('programId'), 
        startTime: fd.get('startTime'),
        endTime: fd.get('endTime'),
      })
    });
    alert('Scheduled!');
    (e.target as HTMLFormElement).reset();
    fetchData();
  }

  const goLiveNow = async (programId: string) => {
    if(!programId) return alert('Select a program first');
    const token = await user.getIdToken();
    const now = new Date();
    // Start now, end in 1 hour by default (or fetch program duration)
    const endTime = new Date(now.getTime() + 60 * 60 * 1000); 
    
    await fetch('/api/admin/schedules', {
      method: "POST",
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        programId, 
        startTime: now.toISOString(),
        endTime: endTime.toISOString(),
      })
    });
    alert('Program is now LIVE!');
    fetchData();
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Timeline Scheduler (EPG)</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <form onSubmit={add} className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 flex flex-col gap-4">
          <h3 className="font-bold text-lg border-b border-zinc-800 pb-2 mb-2">Schedule Future Program</h3>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">Select Program</label>
            <select required name="programId" className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-3 focus:border-indigo-500 outline-none">
              <option value="">-- Select --</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Start Time</label>
              <input required type="datetime-local" name="startTime" className="w-full bg-black text-white border border-zinc-700 rounded-lg px-4 py-2 focus:border-indigo-500 outline-none block" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">End Time</label>
              <input required type="datetime-local" name="endTime" className="w-full bg-black text-white border border-zinc-700 rounded-lg px-4 py-2 focus:border-indigo-500 outline-none block" />
            </div>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-700 h-10 mt-2 rounded-lg font-medium transition flex items-center justify-center gap-2">
            Schedule Program
          </button>
        </form>

        <div className="bg-zinc-900 p-6 rounded-xl border border-red-900/50 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl"></div>
          <h3 className="font-bold text-lg text-red-400 flex items-center gap-2 border-b border-zinc-800 pb-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            Go LIVE Now
          </h3>
          <p className="text-sm text-zinc-400">Instantly override the current schedule and broadcast a program immediately.</p>
          <div className="flex-1 flex flex-col justify-end">
            <label className="block text-sm font-medium text-zinc-400 mb-1">Select Program to Broadcast</label>
            <select id="liveNowSelect" className="w-full bg-black border border-red-900/50 rounded-lg px-4 py-3 focus:border-red-500 outline-none mb-4">
              <option value="">-- Select --</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
            <button 
              type="button" 
              onClick={() => {
                const el = document.getElementById('liveNowSelect') as HTMLSelectElement;
                goLiveNow(el.value);
              }}
              className="bg-red-600 hover:bg-red-700 text-white h-12 rounded-lg font-bold transition flex items-center justify-center gap-2 w-full shadow-[0_0_15px_rgba(220,38,38,0.3)] hover:shadow-[0_0_25px_rgba(220,38,38,0.5)]">
              GO LIVE
            </button>
          </div>
        </div>
      </div>

      <h3 className="text-xl font-bold mb-4">Schedule History</h3>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-zinc-950 text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="px-6 py-4 font-medium">Program</th>
              <th className="px-6 py-4 font-medium">Start Time</th>
              <th className="px-6 py-4 font-medium">End Time</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
             {schedules.map(s => {
               const start = new Date(s.startTime);
               const end = new Date(s.endTime);
               const now = new Date();
               let status = 'Upcoming';
               let statusColor = 'text-blue-400 bg-blue-400/10';
               if (now >= start && now <= end) {
                 status = 'LIVE';
                 statusColor = 'text-red-400 bg-red-400/10 animate-pulse';
               } else if (now > end) {
                 status = 'Ended';
                 statusColor = 'text-zinc-500 bg-zinc-500/10';
               }

               return (
                 <tr key={s.id} className="hover:bg-white/5 transition">
                   <td className="px-6 py-4 font-medium">{s.program.title}</td>
                   <td className="px-6 py-4 text-zinc-400">{start.toLocaleString()}</td>
                   <td className="px-6 py-4 text-zinc-400">{end.toLocaleString()}</td>
                   <td className="px-6 py-4">
                     <span className={`px-2 py-1 rounded text-xs font-bold ${statusColor}`}>{status}</span>
                   </td>
                 </tr>
               )
             })}
             {schedules.length === 0 && (
               <tr>
                 <td colSpan={4} className="px-6 py-8 text-center text-zinc-500 italic">No schedules found</td>
               </tr>
             )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TickersManager({ user }: { user: User }) {
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const token = await user.getIdToken();
    await fetch('/api/admin/tickers', {
      method: "POST",
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message: fd.get('message'), 
        isBreaking: fd.get('isBreaking') === 'on',
      })
    });
    alert('Ticker Added!');
    (e.target as HTMLFormElement).reset();
  }
   return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Live Ticker</h2>
      <form onSubmit={add} className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 max-w-xl flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1">Ticker Message</label>
          <input required name="message" className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-2 focus:border-indigo-500 outline-none" placeholder="News text..." />
        </div>
        <label className="flex items-center gap-2 text-sm text-red-400 font-medium">
          <input type="checkbox" name="isBreaking" className="w-4 h-4 rounded border-zinc-700 bg-black text-red-600 focus:ring-red-600 focus:ring-offset-black" />
          Priority / Breaking News (Red dot)
        </label>
        <button className="bg-indigo-600 hover:bg-indigo-700 h-10 mt-2 rounded-lg font-medium transition flex items-center justify-center gap-2">
           Publish Ticker
        </button>
      </form>
    </div>
   )
}
