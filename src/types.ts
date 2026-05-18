export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  bio?: string;
  paymentInstructions?: string;
  rating?: number;
  reviewCount?: number;
  createdAt: string;
}

export interface Review {
  id: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface FishListing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: "Freshwater" | "Saltwater" | "Brackish" | "Invertebrates" | "Plants";
  images: string[];
  sellerId: string;
  sellerName: string;
  status: "available" | "pending" | "sold";
  createdAt: string;
  updatedAt: string;
  careLevel: "Easy" | "Intermediate" | "Advanced";
  scientificName?: string;
}

export interface Message {
  id: string;
  listingId: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
}

export interface Order {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  price: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
  updatedAt: string;
}
