import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import React, { useEffect, useState, createContext, useContext } from 'react';
import { onAuthStateChanged, User, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, db } from './lib/firebase.ts';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Fish, Plus, User as UserIcon, LogOut, Search, Menu, X, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Pages (will create these files next)
import Home from './pages/Home.tsx';
import Marketplace from './pages/Marketplace.tsx';
import Sell from './pages/Sell.tsx';
import Profile from './pages/Profile.tsx';
import ListingDetail from './pages/ListingDetail.tsx';

// Auth Context
const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

function Layout({ children }: { children: React.ReactNode }) {
  const { user, loading, login, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f5f2ed] text-[#1a1a1a] font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#f5f2ed]/80 backdrop-blur-md border-b border-[#1a1a1a]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="w-10 h-10 bg-[#1a1a1a] rounded-full flex items-center justify-center text-[#f5f2ed] transition-transform group-hover:scale-110">
                <Fish className="w-6 h-6" />
              </div>
              <span className="text-2xl font-serif font-medium tracking-tight">Aquarius HomeTown</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/marketplace" className="text-sm uppercase tracking-widest hover:text-[#5A5A40] transition-colors">Marketplace</Link>
              {user?.email === 'yogita880op@gmail.com' && (
                <Link to="/sell" className="text-sm uppercase tracking-widest hover:text-[#5A5A40] transition-colors">Sell Fish</Link>
              )}
              {user && (
                <Link to="/profile" className="text-sm uppercase tracking-widest hover:text-[#5A5A40] transition-colors">My Orders</Link>
              )}
              {user ? (
                <div className="flex items-center space-x-6 border-l border-[#1a1a1a]/10 pl-6">
                  <Link to="/profile" className="flex items-center space-x-2 hover:opacity-80">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full border border-[#1a1a1a]/10" referrerPolicy="no-referrer" />
                    ) : (
                      <UserIcon className="w-5 h-5" />
                    )}
                  </Link>
                  <button onClick={logout} className="text-sm uppercase tracking-widest hover:text-red-600 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={login}
                  className="bg-[#1a1a1a] text-[#f5f2ed] px-6 py-2 rounded-full text-sm uppercase tracking-widest hover:bg-[#5A5A40] transition-all"
                >
                  Join Club
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-[#f5f2ed] pt-20"
          >
            <div className="flex flex-col items-center space-y-8 p-10">
              <Link to="/marketplace" onClick={() => setIsMenuOpen(false)} className="text-2xl font-serif">Marketplace</Link>
              {user?.email === 'yogita880op@gmail.com' && (
                <Link to="/sell" onClick={() => setIsMenuOpen(false)} className="text-2xl font-serif">Sell Fish</Link>
              )}
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="text-2xl font-serif">My Profile</Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); }} className="text-2xl font-serif text-red-600">Logout</button>
                </>
              ) : (
                <button onClick={() => { login(); setIsMenuOpen(false); }} className="bg-[#1a1a1a] text-[#f5f2ed] px-10 py-4 rounded-full text-xl font-serif">Join Club</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#1a1a1a] text-[#f5f2ed] py-20 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <Fish className="w-8 h-8" />
              <span className="text-2xl font-serif">Aquarius HomeTown</span>
            </div>
            <p className="text-[#f5f2ed]/60 max-w-sm">
              The world's premier marketplace for rare ornamental fish and exotic aquatic life. 
              Ethically sourced, community driven.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-lg mb-6">Explore</h4>
            <ul className="space-y-4 text-[#f5f2ed]/60">
              <li><Link to="/marketplace">All Fishes</Link></li>
              <li><Link to="/marketplace?cat=Freshwater">Freshwater</Link></li>
              <li><Link to="/marketplace?cat=Saltwater">Saltwater</Link></li>
              <li><Link to="/marketplace?cat=Invertebrates">Invertebrates</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif text-lg mb-6">Join the Community</h4>
            <p className="text-[#f5f2ed]/60 mb-6">Subscribe for rare stock alerts and aquarium care tips.</p>
            <div className="flex">
              <input type="email" placeholder="Email Address" className="bg-transparent border-b border-[#f5f2ed]/20 flex-1 pb-2 focus:outline-none focus:border-[#f5f2ed]/60" />
              <button className="ml-4 p-2 hover:translate-x-2 transition-transform"><ArrowRight /></button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 pt-8 border-t border-[#f5f2ed]/10 text-center text-[#f5f2ed]/40 text-xs tracking-widest uppercase">
          © 2024 Aquarius HomeTown Club. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setLoading(false);

      if (u) {
        // Sync user document
        try {
          const userRef = doc(db, 'users', u.uid);
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: u.uid,
              displayName: u.displayName,
              email: u.email,
              photoURL: u.photoURL,
              createdAt: new Date().toISOString(),
            });
          }
        } catch (error) {
          console.warn("User sync failed (possibly offline):", error);
        }
      }
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      <BrowserRouter>
        <Layout>
          {loading ? (
            <div className="h-96 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Fish className="w-12 h-12 text-[#5A5A40]" />
              </motion.div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/sell" element={<Sell />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
            </Routes>
          )}
        </Layout>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}
