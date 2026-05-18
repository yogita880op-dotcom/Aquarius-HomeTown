import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useAuth } from '../App.tsx';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Upload, X, ShieldCheck, DollarSign, Tag, Info } from 'lucide-react';

export default function Sell() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Freshwater',
    careLevel: 'Easy',
    scientificName: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'listings'), {
        ...formData,
        price: parseFloat(formData.price),
        images: images.length > 0 ? images : ['https://picsum.photos/seed/fish/800/1000'],
        sellerId: user.uid,
        sellerName: user.displayName || 'Club Member',
        status: 'available',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      navigate('/marketplace');
    } catch (error) {
      console.error("Error creating listing:", error);
    } finally {
      setLoading(false);
    }
  };

  const addImage = () => {
    if (imageUrlInput.trim()) {
      setImages([...images, imageUrlInput.trim()]);
      setImageUrlInput('');
    }
  };

  const isAuthorizedSeller = user?.email === 'yogita880op@gmail.com';

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-40 text-center">
        <h1 className="text-4xl font-serif mb-6">Exclusive Access</h1>
        <p className="text-[#1a1a1a]/60 mb-12 italic font-serif">
          You must be a member of the Aquarius HomeTown club to list specimens for sale.
        </p>
        <button 
          onClick={login}
          className="bg-[#1a1a1a] text-[#f5f2ed] px-12 py-5 rounded-full text-sm uppercase tracking-widest hover:bg-[#5A5A40] transition-all shadow-xl"
        >
          Join Now
        </button>
      </div>
    );
  }

  if (!isAuthorizedSeller) {
    return (
      <div className="max-w-xl mx-auto px-4 py-40 text-center">
        <h1 className="text-4xl font-serif mb-6">Breeder Access Only</h1>
        <p className="text-[#1a1a1a]/60 mb-12 italic font-serif">
          Currently, only verified elite breeders can list specimens on Aquarius HomeTown. 
          Please explore the marketplace to browse available fishes.
        </p>
        <Link 
          to="/marketplace"
          className="bg-[#1a1a1a] text-[#f5f2ed] px-12 py-5 rounded-full text-sm uppercase tracking-widest hover:bg-[#5A5A40] transition-all shadow-xl"
        >
          Explore Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="mb-16">
        <h1 className="text-6xl font-serif mb-4">List a specimen</h1>
        <p className="text-[#1a1a1a]/60 italic font-serif">Share your exotic aquatic life with the connoisseur community.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-16">
        <div className="space-y-12">
          {/* Photos */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold mb-6 opacity-40">Documentation / Photos</label>
            <div className="grid grid-cols-2 gap-4 mb-4">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border border-[#1a1a1a]/10">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button 
                    type="button" 
                    onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <div className="aspect-square rounded-2xl border-2 border-dashed border-[#1a1a1a]/10 flex flex-col items-center justify-center text-[#1a1a1a]/40 bg-[#1a1a1a]/5">
                <Upload className="w-6 h-6 mb-2" />
                <span className="text-[10px] uppercase tracking-widest font-bold">Add Photo</span>
              </div>
            </div>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Image URL" 
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="flex-1 bg-transparent border-b border-[#1a1a1a]/10 py-2 focus:outline-none focus:border-[#1a1a1a] italic font-serif text-sm"
              />
              <button 
                type="button" 
                onClick={addImage}
                className="px-4 py-2 bg-[#1a1a1a] text-white rounded-full text-[10px] uppercase font-bold tracking-widest"
              >
                Add
              </button>
            </div>
          </div>

          <div className="space-y-8">
            <InputField 
              label="Title" 
              placeholder="e.g. Rare Albino Discus" 
              value={formData.title} 
              onChange={(v) => setFormData({...formData, title: v})} 
            />
            <div className="grid grid-cols-2 gap-8">
              <InputField 
                label="Price (Rs.)" 
                placeholder="499.00" 
                type="number"
                value={formData.price} 
                onChange={(v) => setFormData({...formData, price: v})} 
              />
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold mb-3 opacity-40">Category</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-transparent border-b border-[#1a1a1a]/10 py-2 focus:outline-none focus:border-[#1a1a1a] italic font-serif text-sm appearance-none"
                >
                  <option>Freshwater</option>
                  <option>Saltwater</option>
                  <option>Brackish</option>
                  <option>Invertebrates</option>
                  <option>Plants</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold mb-3 opacity-40">Scientific Name (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. Symphysodon" 
                value={formData.scientificName}
                onChange={(e) => setFormData({...formData, scientificName: e.target.value})}
                className="w-full bg-transparent border-b border-[#1a1a1a]/10 py-2 focus:outline-none focus:border-[#1a1a1a] italic font-serif text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-12">
          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold mb-3 opacity-40">Care Level</label>
            <div className="flex gap-4">
              {['Easy', 'Intermediate', 'Advanced'].map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFormData({...formData, careLevel: lvl})}
                  className={`flex-1 py-3 border rounded-2xl text-[10px] uppercase tracking-widest font-bold transition-all ${
                    formData.careLevel === lvl 
                      ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]' 
                      : 'border-[#1a1a1a]/10 text-[#1a1a1a]/40 hover:border-[#1a1a1a]/30'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold mb-3 opacity-40">Description / History</label>
            <textarea 
              rows={8}
              placeholder="Tell the story of this specimen..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full bg-transparent border border-[#1a1a1a]/10 rounded-2xl p-6 focus:outline-none focus:border-[#1a1a1a] italic font-serif text-sm resize-none"
            />
          </div>

          <div className="bg-[#1a1a1a]/5 p-8 rounded-3xl space-y-6">
            <div className="flex items-start space-x-4">
              <ShieldCheck className="w-6 h-6 text-[#5A5A40] mt-1" />
              <div>
                <h4 className="text-xs uppercase tracking-widest font-bold mb-1">Ethical Guarantee</h4>
                <p className="text-[10px] text-[#1a1a1a]/40 italic font-serif">By listing here, you agree to our strict ethical sourcing and transport standards.</p>
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#1a1a1a] text-[#f5f2ed] py-5 rounded-full text-sm uppercase tracking-widest font-bold hover:bg-[#5A5A40] transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Authenticate & List'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function InputField({ label, placeholder, value, onChange, type = "text" }: any) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-widest font-bold mb-3 opacity-40">{label}</label>
      <input 
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-b border-[#1a1a1a]/10 py-2 focus:outline-none focus:border-[#1a1a1a] italic font-serif text-sm"
      />
    </div>
  );
}
