
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Book } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from './notification-context';

interface WishlistContextType {
  wishlistItems: Book[];
  toggleWishlist: (book: Book) => void;
  isBookInWishlist: (bookId: string) => boolean;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<Book[]>([]);
  const { toast } = useToast();
  const { addNotification } = useNotifications();

  const isBookInWishlist = (bookId: string) => {
    return wishlistItems.some(item => item.id === bookId);
  };

  const toggleWishlist = (book: Book) => {
    setWishlistItems(prevItems => {
      const isInWishlist = prevItems.some(item => item.id === book.id);
      if (isInWishlist) {
        addNotification(`"${book.title}" was removed from your wishlist.`);
        toast({
          title: 'Removed from Wishlist',
          description: `"${book.title}" has been removed from your wishlist.`,
          variant: 'destructive',
        });
        return prevItems.filter(item => item.id !== book.id);
      } else {
        addNotification(`"${book.title}" was added to your wishlist.`);
        toast({
          title: 'Added to Wishlist',
          description: `"${book.title}" has been added to your wishlist.`,
        });
        return [...prevItems, book];
      }
    });
  };

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        toggleWishlist,
        isBookInWishlist,
        wishlistCount,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
