import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { FishListing, Order } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageCircle, Shield, ArrowLeft, Heart, Share2, Scale, Send, Bot, X, CreditCard, Info, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../App.tsx';
import ReviewSection from '../components/ReviewSection.tsx';

export default function ListingDetail() {
  const { id } = useParams();
  const { user, login } = useAuth();
  const [listing, setListing] = useState<FishListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [sellerInfo, setSellerInfo] = useState<any>(null);
  const [orderCreated, setOrderCreated] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);

  const fetchListing = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const docRef = doc(db, 'listings', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as FishListing;
        setListing(data);
        
        if (data) {
          try {
            const sellerDoc = await getDoc(doc(db, 'users', data.sellerId));
            if (sellerDoc.exists()) {
              setSellerInfo(sellerDoc.data());
            }
          } catch (err) {
            console.warn("Could not fetch seller info:", err);
          }
        }
      }
    } catch (err: any) {
      console.error("Error fetching listing:", err);
      setError(err.message?.includes('offline') ? "Connection lost while retrieving specimen data." : "Failed to load specimen.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListing();
  }, [id]);

  const handleSecureSpecimen = async () => {
    if (!user) {
      login();
      return;
    }
    if (!listing) return;

    setCreatingOrder(true);
    try {
      // Create Order
      const orderData: Omit<Order, 'id'> = {
        listingId: listing.id,
        listingTitle: listing.title,
        listingImage: listing.images[0],
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        buyerId: user.uid,
        buyerName: user.displayName || 'Anonymous Collector',
        price: listing.price,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await addDoc(collection(db, 'orders'), orderData);
      
      // Update listing status to pending
      await updateDoc(doc(db, 'listings', listing.id), {
        status: 'pending'
      });

      setOrderCreated(true);
      setShowPayment(true);
    } catch (err) {
      console.error("Error securing specimen:", err);
      alert("Failed to secure specimen. Please try again.");
    } finally {
      setCreatingOrder(false);
    }
  };

  const askAi = async () => {
    if (!listing) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/fish-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: `Give me care tips for ${listing.title}.`, 
          context: listing 
        }),
      });
      const data = await res.json();
      setAiResponse(data.text);
    } catch (error) {
      console.error("AI Error:", error);
      setAiResponse("Apologies, I'm unable to connect to the advisor at the moment.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="h-96" />;
  
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-40 text-center">
        <Info className="w-12 h-12 text-red-500 mx-auto mb-6" />
        <h2 className="text-3xl font-serif mb-4">Connection Failed</h2>
        <p className="text-[#1a1a1a]/60 font-serif italic mb-12">{error}</p>
        <button 
          onClick={fetchListing}
          className="px-12 py-4 bg-[#1a1a1a] text-white rounded-full text-sm uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!listing) return <div className="h-96 flex items-center justify-center font-serif italic text-2xl">Specimen not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/marketplace" className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-widest font-bold mb-12 hover:translate-x-[-4px] transition-transform">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Repository</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Images */}
        <div className="space-y-6">
          <div className="aspect-[4/5] rounded-[2rem] overflow-hidden bg-white shadow-sm ring-1 ring-[#1a1a1a]/5">
            <img 
              src={listing.images[activeImage] || 'https://picsum.photos/seed/fish/800/1000'}
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {listing.images.map((img, i) => (
              <button 
                key={i} 
                onClick={() => setActiveImage(i)}
                className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all ${
                  activeImage === i ? 'border-[#1a1a1a]' : 'border-transparent opacity-40 hover:opacity-100'
                }`}
              >
                <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col h-full">
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <span className="px-3 py-1 bg-[#1a1a1a]/5 text-[#1a1a1a]/60 text-[10px] uppercase tracking-widest font-bold rounded-full border border-[#1a1a1a]/10">
                {listing.category}
              </span>
              <div className="flex items-center space-x-1 text-[#5A5A40]">
                <Scale className="w-3 h-3" />
                <span className="text-[10px] uppercase font-bold tracking-widest">{listing.careLevel} Care</span>
              </div>
            </div>
            <h1 className="text-6xl md:text-7xl font-serif mb-4 leading-none">{listing.title}</h1>
            {listing.scientificName && (
              <p className="text-xl font-serif italic text-[#1a1a1a]/40 mb-6">{listing.scientificName}</p>
            )}
            <div className="flex items-center justify-between py-8 border-y border-[#1a1a1a]/10">
              <div className="text-4xl font-serif">Rs. {listing.price}</div>
              <div className="flex space-x-4">
                <button className="p-4 rounded-full border border-[#1a1a1a]/10 hover:bg-[#1a1a1a]/5 transition-all"><Heart className="w-5 h-5" /></button>
                <button className="p-4 rounded-full border border-[#1a1a1a]/10 hover:bg-[#1a1a1a]/5 transition-all"><Share2 className="w-5 h-5" /></button>
              </div>
            </div>
          </div>

          <div className="prose prose-stone mb-12">
            <p className="text-lg text-[#1a1a1a]/70 font-serif italic leading-relaxed">
              {listing.description}
            </p>
          </div>

          {/* AI Advisor Panel */}
          <div className="bg-white rounded-3xl p-8 border border-[#1a1a1a]/5 shadow-sm mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Sparkles className="w-5 h-5 text-[#5A5A40]" />
                <h3 className="text-[10px] uppercase tracking-widest font-bold">Aquarius HomeTown AI Advisor</h3>
              </div>
              {!aiResponse && (
                <button 
                  onClick={askAi}
                  disabled={aiLoading}
                  className="text-[10px] uppercase tracking-widest font-bold bg-[#1a1a1a] text-white px-4 py-2 rounded-full hover:bg-[#5A5A40] transition-all disabled:opacity-50"
                >
                  {aiLoading ? 'Analyzing...' : 'Request Care Guide'}
                </button>
              )}
            </div>
            
            {aiLoading && (
              <div className="space-y-3">
                <div className="h-4 bg-gray-100 rounded w-full animate-pulse"></div>
                <div className="h-4 bg-gray-100 rounded w-5/6 animate-pulse"></div>
              </div>
            )}

            {aiResponse && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="text-sm font-serif italic text-[#1a1a1a]/70 leading-relaxed bg-[#f5f2ed] p-6 rounded-2xl"
              >
                {aiResponse}
              </motion.div>
            )}
          </div>

          {/* Contact Seller */}
          <div className="mt-auto pt-8 border-t border-[#1a1a1a]/10">
            <AnimatePresence mode="wait">
              {!showPayment ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col sm:flex-row items-center gap-8"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white rounded-full border border-[#1a1a1a]/10 flex items-center justify-center font-serif text-lg overflow-hidden">
                      {sellerInfo?.photoURL ? <img src={sellerInfo.photoURL} alt="" className="w-full h-full object-cover" /> : listing.sellerName[0]}
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-widest font-bold opacity-40">Breeder / Broker</span>
                      <span className="font-serif italic">{listing.sellerName}</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleSecureSpecimen}
                    disabled={creatingOrder || listing.status !== 'available'}
                    className="flex-1 w-full bg-[#1a1a1a] text-[#f5f2ed] py-5 rounded-full text-sm uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>{creatingOrder ? 'Securing...' : listing.status === 'available' ? 'Secure This Specimen' : 'Specimen Pending'}</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#f5f2ed] p-8 rounded-3xl border border-[#1a1a1a]/5"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center space-x-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <div>
                        <h4 className="text-xs uppercase tracking-widest font-bold mb-1">Specimen Secured</h4>
                        <p className="text-[10px] text-[#1a1a1a]/40 italic font-serif">An order has been initialized. Send payment to finalize.</p>
                      </div>
                    </div>
                    <button onClick={() => setShowPayment(false)} className="p-1 hover:bg-black/5 rounded-full">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="p-6 bg-white rounded-2xl border border-[#1a1a1a]/10 shadow-sm mb-6 flex items-start space-x-4">
                    <CreditCard className="w-5 h-5 text-[#5A5A40] mt-1" />
                    <div className="font-serif italic text-lg leading-relaxed">
                      {sellerInfo?.paymentInstructions || "Contact the breeder for payment details."}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-[10px] opacity-40 uppercase tracking-widest font-bold">
                      View status in your profile
                    </p>
                    <Link to="/profile" className="text-[10px] uppercase tracking-widest font-bold border-b border-[#1a1a1a]">My Orders</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {listing.sellerId && (
        <ReviewSection sellerId={listing.sellerId} />
      )}
    </div>
  );
}
