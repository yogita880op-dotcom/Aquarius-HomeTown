import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { FishListing } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Sparkles, ArrowUpRight, Scale, Info } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const CATEGORIES = ["Freshwater", "Saltwater", "Brackish", "Invertebrates", "Plants"];

export default function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState<FishListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const categoryFilter = searchParams.get('cat');

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      let q = query(collection(db, 'listings'), where('status', '==', 'available'), orderBy('createdAt', 'desc'));
      
      if (categoryFilter) {
        q = query(collection(db, 'listings'), 
          where('status', '==', 'available'), 
          where('category', '==', categoryFilter),
          orderBy('createdAt', 'desc')
        );
      }

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FishListing));
      setListings(data);
    } catch (err: any) {
      console.error("Error fetching listings:", err);
      setError(err.message?.includes('offline') ? "The repository is currently unreachable. Please check your connection." : "Failed to load listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [categoryFilter]);

  const filteredListings = listings.filter(l => 
    l.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div>
          <h1 className="text-6xl font-serif mb-4">The Repository</h1>
          <p className="text-[#1a1a1a]/60 font-serif italic text-lg">Curating the extraordinary for your aquarium.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative group flex-1 sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1a1a1a]/40 group-focus-within:text-[#1a1a1a] transition-colors" />
            <input 
              type="text" 
              placeholder="Search specimens..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white rounded-full border border-[#1a1a1a]/10 focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]/20 transition-all font-serif italic"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
            <button 
              onClick={() => setSearchParams({})}
              className={CategoryBtnClass(!categoryFilter)}
            >
              All
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSearchParams({ cat })}
                className={CategoryBtnClass(categoryFilter === cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/5] bg-gray-200 rounded-3xl mb-6"></div>
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info className="w-6 h-6 text-red-600" />
          </div>
          <p className="text-[#1a1a1a]/60 font-serif italic mb-8">{error}</p>
          <button 
            onClick={fetchListings}
            className="px-8 py-3 bg-[#1a1a1a] text-white rounded-full text-xs uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
          <AnimatePresence>
            {filteredListings.map((listing, i) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/listing/${listing.id}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-3xl mb-6 bg-white shadow-sm ring-1 ring-[#1a1a1a]/5">
                    <img 
                      src={listing.images[0] || 'https://picsum.photos/seed/fish/800/1000'} 
                      alt={listing.title}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold border border-[#1a1a1a]/10">
                      Rs. {listing.price}
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                      <div className="bg-[#1a1a1a] text-[#f5f2ed] p-4 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Scale className="w-4 h-4 opacity-60" />
                          <span className="text-[10px] uppercase font-bold tracking-widest">{listing.careLevel}</span>
                        </div>
                        <ArrowUpRight className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-xl font-serif mb-1 group-hover:text-[#5A5A40] transition-colors">{listing.title}</h3>
                  <div className="flex items-center text-[#1a1a1a]/40 text-xs uppercase tracking-widest font-bold">
                    <span>{listing.category}</span>
                    <span className="mx-2">•</span>
                    <span>{listing.sellerName}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-40 text-center">
          <div className="w-20 h-20 border border-[#1a1a1a]/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <Info className="w-8 h-8 opacity-20" />
          </div>
          <h3 className="text-2xl font-serif mb-2">No specimens found</h3>
          <p className="text-[#1a1a1a]/40 italic font-serif">Try adjusting your filters or search terms.</p>
        </div>
      )}

      {/* AI Assistant Float */}
      <div className="fixed bottom-8 right-8 z-40">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-[#1a1a1a] text-[#f5f2ed] p-5 rounded-full shadow-2xl flex items-center space-x-3 group"
        >
          <Sparkles className="w-6 h-6 text-[#5A5A40]" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 whitespace-nowrap text-xs uppercase tracking-widest font-bold">
            Fish Advisor
          </span>
        </motion.button>
      </div>
    </div>
  );
}

function CategoryBtnClass(active: boolean) {
  return `px-6 py-3 rounded-full text-xs uppercase tracking-widest font-bold transition-all border ${
    active 
      ? 'bg-[#1a1a1a] text-[#f5f2ed] border-[#1a1a1a]' 
      : 'bg-white text-[#1a1a1a]/60 border-[#1a1a1a]/10 hover:border-[#1a1a1a]/30'
  }`;
}
