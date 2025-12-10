

export type Book = {
  id: string;
  title: string;
  author: string;
  mrp: number; // MRP Price
  discountedPrice: number;
  ebookPrice?: number;
  description: string;
  categoryIds: string[];
  imageUrl: string; // Front Cover
  imageUrlBack: string;
  pages: number;
  isbn: string;
  samplePdfUrl: string;
  ebookPdfUrl: string;
  themeColor?: string; // HSL color value
};

export type Category = {
    id: string;
    name: string;
    imageUrl?: string;
};

export type SlideshowImage = {
    id: string;
    imageUrl: string;
    altText: string;
    linkUrl?: string;
};

export type AboutPageContent = {
    title: string;
    description: string;
    imageUrl: string;
};

export type AboutAuthor = {
    id: string;
    name: string;
    bio: string;
    imageUrl: string;
}

export type SocialLinks = {
    twitterUrl?: string;
    facebookUrl?: string;
    instagramUrl?: string;
};

export type PinnedAuthor = {
    id: string;
    name: string;
    imageUrl: string;
};

export type CartItem = {
    id: string; // This will be the book's id, potentially with a suffix like '-ebook'
    book: Book;
    quantity: number;
    isEbook: boolean;
};

export type Review = {
    id: string;
    bookId: string;
    userId: string;
    reviewerName: string;
    reviewerAvatarUrl?: string;
    rating: number;
    comment: string;
    createdAt: string; // ISO String
};


export type Notification = {
    id: string;
    message: string;
    date: Date;
    read: boolean;
};

export type Address = {
    country: string;
    fullName: string;
    mobileNumber: string;
    pincode: string;
    flat: string;
    area: string;
    landmark?: string;
    city: string;
    state: string;
};


export type User = {
  id: string;
  name: string;
  email: string | null;
  photoURL?: string;
  phoneNumber?: string;
  address?: Address;
  signupDate: string;
  lastLogin: string;
  isAdmin: boolean;
};

export type OrderItem = {
  id: string;
  bookId: string;
  quantity: number;
  price: number;
  // It might be good to denormalize book title/image for order history
  bookTitle?: string;
  bookImageUrl?: string;
};

export type Order = {
  id:string;
  userId: string;
  email: string;
  orderDate: string; // ISO String
  totalAmount: number;
  shippingAddress: Address;
  paymentMethod: 'COD' | 'Online';
  items: OrderItem[];
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
};

export type AuthorSubmission = {
  id: string;
  name: string;
  bio: string;
  imageUrl: string;
  status: 'pending' | 'approved' | 'declined';
  submittedAt: string; // ISO String
};

export type Banner = {
  id: string;
  text: string;
  linkUrl?: string;
  imageUrl?: string;
  backgroundColor: string;
  textColor: string;
  height?: number;
  isActive: boolean;
};
    

    