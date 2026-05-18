import { useEffect, useState } from 'react';
import { useAuth } from '../App.tsx';
import { db } from '../lib/firebase.ts';
import { collection, query, where, getDocs, orderBy, doc, updateDoc, getDoc } from 'firebase/firestore';
import { FishListing, User as AppUser, Order } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Settings, LogOut, Package, ExternalLink, Fish, Save, X, CreditCard, Star, Info, ShoppingBag, Clock, Truck, CheckCircle, ChevronDown } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState<Partial<AppUser>>({});
  const [myListings, setMyListings] = useState<FishListing[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [mySales, setMySales] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'listings' | 'orders' | 'sales'>('listings');

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch Profile Data
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setProfileData(userDoc.data());
      }

      // Fetch Listings
      const qListings = query(
        collection(db, 'listings'), 
        where('sellerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshotListings = await getDocs(qListings);
      setMyListings(snapshotListings.docs.map(doc => ({ id: doc.id, ...doc.data() } as FishListing)));

      // Fetch Orders (as buyer)
      const qOrders = query(
        collection(db, 'orders'),
        where('buyerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshotOrders = await getDocs(qOrders);
      setMyOrders(snapshotOrders.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));

      // Fetch Sales (as seller)
      const qSales = query(
        collection(db, 'orders'),
        where('sellerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshotSales = await getDocs(qSales);
      setMySales(snapshotSales.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));

    } catch (err: any) {
      console.error(err);
      setError(err.message?.includes('offline') ? "Connection lost. Please retry." : "Failed to load activity.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      fetchData(); // Refresh
    } catch (err) {
      console.error("Error updating order:", err);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        bio: profileData.bio || '',
        paymentInstructions: profileData.paymentInstructions || '',
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex flex-col lg:flex-row gap-16">
        {/* Sidebar */}
        <aside className="w-full lg:w-96">
          <div className="bg-white rounded-[2rem] p-10 border border-[#1a1a1a]/5 sticky top-32">
            <div className="text-center mb-8">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full overflow-hidden border-4 border-[#f5f2ed] shadow-sm">
                <img src={user.photoURL || 'https://picsum.photos/200'} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <h2 className="text-3xl font-serif mb-1">{user.displayName}</h2>
              <p className="text-xs text-[#1a1a1a]/40 uppercase tracking-widest font-bold">Collector Status: Elite</p>
              
              {profileData.rating !== undefined && (
                <div className="flex items-center justify-center space-x-2 mt-4">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < Math.round(profileData.rating || 0) ? 'fill-[#5A5A40] text-[#5A5A40]' : 'text-[#1a1a1a]/10'}`} />
                    ))}
                  </div>
                  <span className="text-[10px] font-serif italic opacity-60">({profileData.reviewCount || 0} reviews)</span>
                </div>
              )}
            </div>
            
            <div className="space-y-6 pt-8 border-t border-[#1a1a1a]/5">
              {!isEditing ? (
                <>
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest font-bold opacity-40 mb-2">Biography</h4>
                    <p className="text-sm font-serif italic text-[#1a1a1a]/70 leading-relaxed">
                      {profileData.bio || "No biography provided yet."}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest font-bold opacity-40 mb-2">Payment Details</h4>
                    <div className="flex items-start space-x-3 p-4 bg-[#f5f2ed] rounded-2xl border border-[#1a1a1a]/5">
                      <CreditCard className="w-4 h-4 text-[#5A5A40] mt-1 shrink-0" />
                      <p className="text-xs font-serif italic text-gray-600">
                        {profileData.paymentInstructions || "Specify how you wish to receive payments."}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="w-full flex items-center justify-center space-x-2 text-xs uppercase tracking-widest font-bold px-4 py-4 bg-[#1a1a1a] text-white rounded-2xl hover:bg-[#5A5A40] transition-all"
                  >
                    <Settings className="w-4 h-4" /> <span>Edit Profile</span>
                  </button>
                </>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold mb-2 opacity-40">Biography</label>
                    <textarea 
                      value={profileData.bio || ''}
                      onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                      className="w-full bg-[#f5f2ed] border-transparent rounded-xl p-4 text-sm font-serif italic focus:ring-0 focus:border-[#1a1a1a]/20 h-32 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold mb-2 opacity-40">Payment Details (private)</label>
                    <textarea 
                      placeholder="e.g. GPay: user@upi or PayPal.me/link"
                      value={profileData.paymentInstructions || ''}
                      onChange={(e) => setProfileData({...profileData, paymentInstructions: e.target.value})}
                      className="w-full bg-[#f5f2ed] border-transparent rounded-xl p-4 text-sm font-serif italic focus:ring-0 focus:border-[#1a1a1a]/20 h-24 resize-none"
                    />
                    <p className="mt-2 text-[10px] text-gray-400 italic">This will be shared only with verified buyers who inquire about your speciemens.</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="flex-1 bg-[#1a1a1a] text-white py-3 rounded-xl text-[10px] uppercase tracking-widest font-bold flex items-center justify-center space-x-2"
                    >
                      <Save className="w-4 h-4" /> <span>{saving ? 'Saving...' : 'Save'}</span>
                    </button>
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="px-4 bg-gray-100 text-gray-600 rounded-xl"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              
              <button 
                onClick={logout}
                className="w-full flex items-center justify-center space-x-2 text-xs uppercase tracking-widest font-bold px-4 py-4 text-red-600 hover:bg-red-50 rounded-2xl transition-all border border-red-100"
              >
                <LogOut className="w-4 h-4" /> <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <h1 className="text-5xl font-serif mb-4">Activity</h1>
              <div className="flex space-x-8">
                <button 
                  onClick={() => setActiveTab('listings')}
                  className={`text-[10px] uppercase tracking-[0.2em] font-bold pb-2 border-b-2 transition-all ${activeTab === 'listings' ? 'border-[#1a1a1a] opacity-100' : 'border-transparent opacity-40 hover:opacity-60'}`}
                >
                  My Collection
                </button>
                <button 
                  onClick={() => setActiveTab('orders')}
                  className={`text-[10px] uppercase tracking-[0.2em] font-bold pb-2 border-b-2 transition-all ${activeTab === 'orders' ? 'border-[#1a1a1a] opacity-100' : 'border-transparent opacity-40 hover:opacity-60'}`}
                >
                  Purchases ({myOrders.length})
                </button>
                {user.email === 'yogita880op@gmail.com' && (
                  <button 
                    onClick={() => setActiveTab('sales')}
                    className={`text-[10px] uppercase tracking-[0.2em] font-bold pb-2 border-b-2 transition-all ${activeTab === 'sales' ? 'border-[#1a1a1a] opacity-100' : 'border-transparent opacity-40 hover:opacity-60'}`}
                  >
                    Breeder Sales ({mySales.length})
                  </button>
                )}
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-48 animate-pulse bg-white/50 rounded-3xl"></div>
                ))}
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center bg-white rounded-[3rem] border border-[#1a1a1a]/5"
              >
                <Info className="w-8 h-8 text-red-500 mx-auto mb-6" />
                <p className="text-[#1a1a1a]/60 font-serif italic mb-8">{error}</p>
                <button 
                  onClick={fetchData}
                  className="px-8 py-3 bg-[#1a1a1a] text-white rounded-full text-[10px] uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all"
                >
                  Retry Connection
                </button>
              </motion.div>
            ) : activeTab === 'listings' ? (
              <motion.div 
                key="listings"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {myListings.length > 0 ? myListings.map(listing => (
                  <div key={listing.id} className="bg-white rounded-[2.5rem] p-6 border border-[#1a1a1a]/5 flex gap-6 group hover:shadow-xl transition-all duration-500 overflow-hidden relative">
                    <div className="w-32 h-32 rounded-[2rem] overflow-hidden bg-gray-50 flex-shrink-0">
                      <img src={listing.images[0]} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt="" />
                    </div>
                    <div className="flex flex-col justify-between py-1 z-10">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${listing.status === 'available' ? 'bg-[#5A5A40]' : 'bg-gray-400'}`}></span>
                          <span className="text-[10px] uppercase font-bold tracking-widest opacity-40">{listing.status}</span>
                        </div>
                        <h3 className="text-xl font-serif group-hover:text-[#5A5A40] transition-colors">{listing.title}</h3>
                        <p className="text-lg font-serif italic text-[#1a1a1a]/40">Rs. {listing.price}</p>
                      </div>
                      <Link 
                        to={`/listing/${listing.id}`} 
                        className="inline-flex items-center text-[10px] uppercase font-bold tracking-widest group-hover:translate-x-1 transition-transform"
                      >
                        Manage Listing <ExternalLink className="w-3 h-3 ml-2" />
                      </Link>
                    </div>
                    <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-[#5A5A40]/5 rounded-full blur-2xl group-hover:bg-[#5A5A40]/10 transition-all"></div>
                  </div>
                )) : (
                  <div className="col-span-full py-24 bg-white rounded-[3rem] border border-dashed border-[#1a1a1a]/10 text-center">
                    <div className="w-20 h-20 bg-[#f5f2ed] rounded-full flex items-center justify-center mx-auto mb-8">
                      <Package className="w-8 h-8 opacity-20" />
                    </div>
                    <h3 className="text-2xl font-serif mb-4">No listings yet</h3>
                    <p className="text-[#1a1a1a]/40 italic font-serif mb-8">Start your first listing to join the marketplace.</p>
                    <Link to="/sell" className="inline-flex items-center space-x-3 bg-[#1a1a1a] text-white px-10 py-5 rounded-full text-[10px] uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all shadow-lg">
                      <Fish className="w-4 h-4" /> <span>Create First Listing</span>
                    </Link>
                  </div>
                )}
              </motion.div>
            ) : activeTab === 'orders' ? (
              <motion.div 
                key="orders"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {myOrders.length > 0 ? myOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-3xl p-8 border border-[#1a1a1a]/5 flex flex-col md:flex-row items-center gap-8 group">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                      <img src={order.listingImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start space-x-4 mb-2">
                        <span className={`px-3 py-1 rounded-full text-[8px] uppercase tracking-widest font-bold flex items-center space-x-2 ${
                          order.status === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                          order.status === 'paid' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                          order.status === 'shipped' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                          order.status === 'delivered' ? 'bg-green-50 text-green-600 border border-green-100' :
                          'bg-gray-50 text-gray-400'
                        }`}>
                          {order.status === 'pending' && <Clock className="w-3 h-3" />}
                          {order.status === 'shipped' && <Truck className="w-3 h-3" />}
                          {order.status === 'delivered' && <CheckCircle className="w-3 h-3" />}
                          <span>{order.status}</span>
                        </span>
                        <span className="text-[10px] text-gray-400 font-serif italic">Ordered on {new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-2xl font-serif">{order.listingTitle}</h3>
                      <p className="text-sm font-serif italic text-gray-400">Merchant: {order.sellerName}</p>
                    </div>
                    <div className="text-center md:text-right shrink-0">
                      <p className="text-2xl font-serif mb-2">Rs. {order.price}</p>
                      <Link to={`/listing/${order.listingId}`} className="text-[10px] uppercase tracking-widest font-bold flex items-center justify-center md:justify-end hover:translate-x-1 transition-transform">
                        Detail <ExternalLink className="w-3 h-3 ml-2" />
                      </Link>
                    </div>
                  </div>
                )) : (
                  <div className="py-24 bg-white rounded-[3rem] border border-dashed border-[#1a1a1a]/10 text-center">
                    <ShoppingBag className="w-10 h-10 opacity-10 mx-auto mb-6" />
                    <p className="text-[#1a1a1a]/40 font-serif italic">You haven't secured any specimens yet.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="sales"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {mySales.length > 0 ? mySales.map(sale => (
                  <div key={sale.id} className="bg-white rounded-3xl p-8 border border-[#1a1a1a]/5 flex flex-col md:flex-row items-center gap-8 group">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                      <img src={sale.listingImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start space-x-4 mb-2">
                        <div className="relative group/status">
                          <button className={`px-4 py-1.5 rounded-full text-[8px] uppercase tracking-[0.2em] font-bold flex items-center space-x-2 border transition-all ${
                            sale.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100' :
                            sale.status === 'paid' ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100' :
                            sale.status === 'shipped' ? 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100' :
                            'bg-green-50 text-green-600 border-green-200'
                          }`}>
                            <span>Update Status: {sale.status}</span>
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          <div className="absolute top-full left-0 mt-2 w-48 bg-[#1a1a1a] rounded-2xl p-2 opacity-0 invisible group-hover/status:opacity-100 group-hover/status:visible transition-all z-20 shadow-2xl">
                            {['pending', 'paid', 'shipped', 'delivered', 'cancelled'].map((st) => (
                              <button 
                                key={st}
                                onClick={() => updateOrderStatus(sale.id, st as Order['status'])}
                                className="block w-full text-left px-4 py-2 hover:bg-white/10 rounded-xl text-[8px] uppercase tracking-widest font-bold text-white/60 hover:text-white"
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] text-gray-400 font-serif italic">Buyer: {sale.buyerName}</span>
                      </div>
                      <h3 className="text-2xl font-serif">{sale.listingTitle}</h3>
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-1">Transaction ID: {sale.id.slice(0, 8)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-2xl font-serif">Rs. {sale.price}</p>
                    </div>
                  </div>
                )) : (
                  <div className="py-24 bg-white rounded-[3rem] border border-dashed border-[#1a1a1a]/10 text-center">
                    <Truck className="w-10 h-10 opacity-10 mx-auto mb-6" />
                    <p className="text-[#1a1a1a]/40 font-serif italic">No sales recorded yet for your collection.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
