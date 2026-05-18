import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase.ts';
import { collection, query, where, getDocs, addDoc, orderBy, doc, increment, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Review } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MessageSquare, User as UserIcon, Send, Info } from 'lucide-react';
import { useAuth } from '../App.tsx';

interface ReviewSectionProps {
  sellerId: string;
}

export default function ReviewSection({ sellerId }: ReviewSectionProps) {
  const { user, login } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'reviews'),
        where('sellerId', '==', sellerId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
      setReviews(data);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sellerId) fetchReviews();
  }, [sellerId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      const reviewData = {
        sellerId,
        buyerId: user.uid,
        buyerName: user.displayName || 'Anonymous',
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      await addDoc(collection(db, 'reviews'), reviewData);
      
      // Ideally we'd update the seller's aggregate rating here
      // For now we'll just refresh reviews
      await fetchReviews();
      setShowForm(false);
      setComment('');
      setRating(5);
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="mt-24 pt-24 border-t border-[#1a1a1a]/10">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
        <div>
          <h2 className="text-4xl font-serif mb-4">Breeder Reputation</h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-5 h-5 ${i < Math.round(Number(averageRating || 0)) ? 'fill-[#5A5A40] text-[#5A5A40]' : 'text-[#1a1a1a]/10'}`} />
              ))}
            </div>
            <span className="text-xl font-serif italic text-[#1a1a1a]/60">
              {averageRating ? `${averageRating} avg. rating` : 'No reviews yet'}
            </span>
          </div>
        </div>
        
        {user ? (
          <button 
            onClick={() => setShowForm(!showForm)}
            className="px-8 py-3 bg-[#1a1a1a] text-[#f5f2ed] rounded-full text-xs uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all"
          >
            {showForm ? 'Cancel Review' : 'Leave a Review'}
          </button>
        ) : (
          <button onClick={login} className="text-xs uppercase tracking-widest font-bold border-b border-[#1a1a1a] pb-1 opacity-60 hover:opacity-100 transition-all">
            Login to review breeder
          </button>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-16"
          >
            <form onSubmit={handleSubmitReview} className="bg-white rounded-3xl p-8 border border-[#1a1a1a]/5 space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold mb-4 opacity-40">Rating</label>
                <div className="flex space-x-4">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button 
                      key={r} 
                      type="button"
                      onClick={() => setRating(r)}
                      className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all ${
                        rating >= r ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]' : 'border-[#1a1a1a]/10 text-[#1a1a1a]/40 hover:border-[#1a1a1a]/30'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold mb-4 opacity-40">Your Experience</label>
                <textarea 
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details about your transaction, fish health, and shipping..."
                  className="w-full bg-[#f5f2ed] border-transparent rounded-2xl p-6 text-sm font-serif italic focus:ring-0 focus:border-[#1a1a1a]/20 h-32 resize-none"
                />
              </div>
              <button 
                type="submit" 
                disabled={submitting}
                className="w-full sm:w-auto px-12 py-4 bg-[#1a1a1a] text-white rounded-full text-xs uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all disabled:opacity-50 flex items-center justify-center space-x-3"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Authenticating...' : 'Submit Review'}</span>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {loading ? (
          [...Array(2)].map((_, i) => <div key={i} className="h-48 bg-white/50 rounded-3xl animate-pulse" />)
        ) : reviews.length > 0 ? (
          reviews.map((review, i) => (
            <motion.div 
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-[2.5rem] p-8 border border-[#1a1a1a]/5 relative"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-[#f5f2ed] flex items-center justify-center">
                    <UserIcon className="w-5 h-5 opacity-40" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-widest font-bold">{review.buyerName}</h4>
                    <p className="text-[10px] opacity-40 mt-0.5">{new Date(review.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className={`w-3 h-3 ${j < review.rating ? 'fill-[#5A5A40] text-[#5A5A40]' : 'text-[#1a1a1a]/10'}`} />
                  ))}
                </div>
              </div>
              <p className="font-serif italic text-[#1a1a1a]/70 leading-relaxed pl-1">
                "{review.comment}"
              </p>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border border-dashed border-[#1a1a1a]/10">
            <MessageSquare className="w-10 h-10 opacity-10 mx-auto mb-6" />
            <p className="text-[#1a1a1a]/40 font-serif italic">No formal reviews recorded for this breeder yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}
