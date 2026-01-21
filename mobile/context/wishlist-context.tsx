import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@clerk/clerk-expo';
import { wishlistService } from '@/services/wishlist';
import { Product } from '@/types/api';

interface WishlistContextType {
  wishlist: Product[];
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  isLoading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { getToken, isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn) {
      loadWishlist();
    } else {
      setWishlist([]);
    }
  }, [isSignedIn]);

  const loadWishlist = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      if (!token) return;
      const data = await wishlistService.getWishlist(token);
      setWishlist(data);
    } catch (error) {
      console.error('Failed to load wishlist', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToWishlist = async (product: Product) => {
    if (isInWishlist(product.id)) return;
    
    // Optimistic Update
    const prevWishlist = [...wishlist];
    setWishlist([...wishlist, product]);

    try {
      const token = await getToken();
      if (token) {
        await wishlistService.addItem(token, product.id);
      }
    } catch (error: any) {
      console.error('Failed to add to wishlist', error);
      // If 400, it means it's already in the wishlist on the server.
      // This can happen if local state was out of sync.
      // We should NOT rollback in this case, as the end state (item in wishlist) is correct.
      if (error.response?.status === 400) {
        console.log('Item already in wishlist on server, syncing...');
        loadWishlist(); // Re-fetch to ensure full sync
      } else {
        setWishlist(prevWishlist); // Rollback for other errors (e.g. network)
      }
    }
  };

  const removeFromWishlist = async (productId: string) => {
    // Optimistic Update
    const prevWishlist = [...wishlist];
    setWishlist(wishlist.filter(item => item.id !== productId));

    try {
        const token = await getToken();
        if (token) {
          await wishlistService.removeItem(token, productId);
        }
    } catch (error: any) {
        console.error('Failed to remove from wishlist', error);
        // If 400, it means it's not in the wishlist on the server.
        // We should NOT rollback, as the end state (item removed) is correct.
        if (error.response?.status === 400) {
           console.log('Item already removed from wishlist on server, syncing...');
           loadWishlist();
        } else {
           setWishlist(prevWishlist); // Rollback
        }
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some(item => item.id === productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, isLoading }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
