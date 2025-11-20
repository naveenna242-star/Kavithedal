export type Book = {
  id: string;
  title: string;
  author: string;
  price: number;
  description: string;
  categoryId: string;
  imageUrl: string;
};

export type Category = {
    id: string;
    name: string;
};

export type SlideshowImage = {
    id: string;
    imageUrl: string;
    altText: string;
    linkUrl?: string;
};

    