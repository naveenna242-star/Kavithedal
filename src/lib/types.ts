export type Book = {
  id: string;
  title: string;
  author: string;
  price: number;
  description: string;
  categoryId: string;
  imageUrl: string;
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

export type CartItem = {
    id: string;
    book: Book;
    quantity: number;
};
    
