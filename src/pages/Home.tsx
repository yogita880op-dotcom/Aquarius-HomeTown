import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck, Zap, Globe, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App.tsx';

export default function Home() {
  const { user } = useAuth();
  const isAuthorizedSeller = user?.email === 'yogita880op@gmail.com';

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4 py-20">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?q=80&w=2624&auto=format&fit=crop"
            alt="Beautiful Aquarium"
            className="w-full h-full object-cover opacity-20 filter grayscale"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f5f2ed] via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block px-4 py-1 rounded-full border border-[#1a1a1a]/20 text-[10px] uppercase tracking-[0.3em] font-medium mb-8">
              Est. 2024 • The Elite Aquatic Club
            </span>
            <h1 className="text-7xl md:text-9xl font-serif font-light leading-[0.85] tracking-tight mb-8">
              Find Your <br />
              <span className="italic">Perfect</span> Match
            </h1>
            <p className="text-lg md:text-xl text-[#1a1a1a]/70 max-w-2xl mx-auto mb-12 font-serif italic">
              Experience the world's most sophisticated marketplace for exotic ornamental fish. 
              Connecting passionate hobbyists with elite breeders globally.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link
                to="/marketplace"
                className="bg-[#1a1a1a] text-[#f5f2ed] px-12 py-5 rounded-full text-sm uppercase tracking-widest hover:bg-[#5A5A40] transition-all flex items-center group shadow-xl"
              >
                Browse Collection
                <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              {isAuthorizedSeller && (
                <Link
                  to="/sell"
                  className="px-12 py-5 rounded-full text-sm uppercase tracking-widest border border-[#1a1a1a]/20 hover:bg-[#1a1a1a]/5 transition-all"
                >
                  Start Listing
                </Link>
              )}
            </div>
          </motion.div>
        </div>

        {/* Circular element decoration */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -right-40 w-96 h-96 border border-[#1a1a1a]/5 rounded-full hidden lg:block"
        ></motion.div>
      </section>

      {/* Featured Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-end mb-20">
            <div>
              <h2 className="text-5xl font-serif mb-6 leading-tight">
                Curated <br /> Selections
              </h2>
            </div>
            <div className="text-[#1a1a1a]/60 font-serif italic text-lg pb-2 border-b border-[#1a1a1a]/10">
              Hand-picked rarities from vetted professional breeders.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Freshwater', img: 'https://images.unsplash.com/photo-1544903223-0535ee444446?q=80&w=2574&auto=format&fit=crop', count: '1,200+' },
              { title: 'Saltwater', img: 'https://images.unsplash.com/photo-1524704659690-3f7a3fe41bbe?q=80&w=2638&auto=format&fit=crop', count: '450+' },
              { title: 'Invertebrates', img: 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?q=80&w=2524&auto=format&fit=crop', count: '280+' }
            ].map((cat, i) => (
              <Link key={i} to={`/marketplace?cat=${cat.title}`} className="group relative aspect-[3/4] overflow-hidden rounded-3xl">
                <img src={cat.img} alt={cat.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-10 left-10 text-white">
                  <span className="text-[10px] uppercase tracking-widest opacity-60 mb-2 block">{cat.count} listings</span>
                  <h3 className="text-3xl font-serif">{cat.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-32 bg-[#1a1a1a] text-[#f5f2ed]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-serif mb-8">Built for Connoisseurs</h2>
            <div className="w-20 h-px bg-[#f5f2ed]/20 mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {[
              { icon: ShieldCheck, title: 'Verified Sellers', desc: 'Every breeder is strictly vetted for quality and ethical standards.' },
              { icon: Zap, title: 'AI Assistant', desc: 'Get instant health and care advice from our advanced Gemini-powered fish advisor.' },
              { icon: Globe, title: 'Global Rare Stock', desc: 'Access exclusive specimens that you won\'t find in local stores.' },
              { icon: Sparkles, title: 'Premium Service', desc: 'Experience secure transactions and specialized shipping guidance.' }
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 rounded-full border border-[#f5f2ed]/10 flex items-center justify-center mx-auto mb-8">
                  <item.icon className="w-8 h-8 opacity-60" />
                </div>
                <h4 className="text-lg font-serif mb-4">{item.title}</h4>
                <p className="text-sm text-[#f5f2ed]/50 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
