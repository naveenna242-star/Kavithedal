
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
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
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedWishlist = localStorage.getItem('kavithedal-wishlist');
      if (storedWishlist) {
        setWishlistItems(JSON.parse(storedWishlist));
      }
    } catch (error) {
      console.error("Failed to load wishlist from localStorage", error);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem('kavithedal-wishlist', JSON.stringify(wishlistItems));
      } catch (error) {
        console.error("Failed to save wishlist to localStorage", error);
      }
    }
  }, [wishlistItems, isInitialized]);

  const isBookInWishlist = (bookId: string) => {
    return wishlistItems.some(item => item.id === bookId);
  };

  const toggleWishlist = (book: Book) => {
    const isInWishlist = isBookInWishlist(book.id);

    if (isInWishlist) {
      addNotification(`"${book.title}" was removed from your wishlist.`);
      toast({
        title: 'Removed from Wishlist',
        description: `"${book.title}" has been removed from your wishlist.`,
        variant: 'destructive',
      });
    } else {
      addNotification(`"${book.title}" was added to your wishlist.`);
      toast({
        title: 'Added to Wishlist',
        description: `"${book.title}" has been added to your wishlist.`,
      });
    }

    setWishlistItems(prevItems => {
      if (isInWishlist) {
        return prevItems.filter(item => item.id !== book.id);
      } else {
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
