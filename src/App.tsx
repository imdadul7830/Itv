import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth, googleAuthProvider } from './lib/firebase.js';
import { signInWithPopup, User, onAuthStateChanged, signOut } from 'firebase/auth';

import PublicView from './pages/PublicView.js';
import AdminDashboard from './pages/AdminDashboard.js';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'admin' | 'manager' | 'editor' | 'user' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        const token = await u.getIdToken();
        try {
          const res = await fetch('/api/auth/sync', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.user) {
            setRole(data.user.role);
          }
        } catch (e) {
          console.error(e);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (e) {
      console.error(e);
    }
  };

  const logout = () => signOut(auth);

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black text-white flex flex-col font-sans">
        {/* Simple Top Bar */}
        <header className="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center bg-black/80 backdrop-blur border-b border-white/5">
          <div className="flex items-center text-xl">
            <span className="font-extrabold italic text-white tracking-widest" style={{ textShadow: '2px 2px 0px #DC2626' }}>SASO</span>
            <span className="font-bold italic text-red-600 ml-1 font-serif">Prime</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            {user ? (
              <>
                {(role === 'admin' || role === 'manager' || role === 'editor') && (
                  <a href="/admin" className="text-gray-300 hover:text-white transition">Admin</a>
                )}
                <button onClick={logout} className="hover:text-red-400 transition">Logout</button>
              </>
            ) : (
              <button 
                onClick={login}
                className="bg-white text-black px-4 py-1.5 rounded-full font-medium hover:bg-gray-200 transition"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 pt-[68px]">
          <Routes>
            <Route path="/" element={<PublicView />} />
            <Route 
              path="/admin/*" 
              element={
                user && (role === 'admin' || role === 'manager' || role === 'editor') 
                  ? <AdminDashboard user={user} /> 
                  : <Navigate to="/" />
              } 
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
