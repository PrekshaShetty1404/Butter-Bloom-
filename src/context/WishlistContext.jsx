import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabaseClient';

const WishlistContext = createContext(null);
const GUEST_WISHLIST_KEY = 'bb_guest_wishlist_v1';

function readGuestWishlist() {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [productIds, setProductIds] = useState(() => readGuestWishlist());
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadWishlistProducts = useCallback(async (ids) => {
    if (!supabase || !ids || ids.length === 0) {
      setProducts([]);
      return;
    }
    const { data } = await supabase
      .from('products')
      .select('id, name, slug, short_description, selling_price, mrp_price, product_type, status, is_available, product_images(image_url, is_primary)')
      .in('id', ids);
    setProducts(data || []);
  }, []);

  useEffect(() => {
    let active = true;
    const syncWishlist = async () => {
      if (!user || !supabase) {
        const guestIds = readGuestWishlist();
        if (active) setProductIds(guestIds);
        await loadWishlistProducts(guestIds);
        return;
      }

      setLoading(true);
      try {
        const guestIds = readGuestWishlist();
        if (guestIds.length > 0) {
          const rows = guestIds.map((pid) => ({ user_id: user.id, product_id: pid }));
          const { error: mergeErr } = await supabase
            .from('wishlists')
            .upsert(rows, { onConflict: 'user_id,product_id' });
          if (!mergeErr) {
            localStorage.removeItem(GUEST_WISHLIST_KEY);
          }
        }

        const { data, error } = await supabase
          .from('wishlists')
          .select('product_id')
          .eq('user_id', user.id);

        if (error) {
          const fallback = readGuestWishlist();
          if (active) setProductIds(fallback);
          await loadWishlistProducts(fallback);
          return;
        }

        const ids = (data || []).map((r) => r.product_id);
        if (active) setProductIds(ids);
        await loadWishlistProducts(ids);
      } finally {
        if (active) setLoading(false);
      }
    };

    syncWishlist();
    return () => {
      active = false;
    };
  }, [user, loadWishlistProducts]);

  const toggleWishlist = async (productId) => {
    const exists = productIds.includes(productId);
    let nextIds;

    if (user && supabase) {
      if (exists) {
        const { error } = await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
        if (!error) {
          nextIds = productIds.filter((id) => id !== productId);
          setProductIds(nextIds);
          await loadWishlistProducts(nextIds);
          return { added: false };
        }
      } else {
        const { error } = await supabase
          .from('wishlists')
          .insert({ user_id: user.id, product_id: productId });
        if (!error) {
          nextIds = [...productIds, productId];
          setProductIds(nextIds);
          await loadWishlistProducts(nextIds);
          return { added: true };
        }
      }
    }

    nextIds = exists
      ? productIds.filter((id) => id !== productId)
      : [...productIds, productId];
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(nextIds));
    setProductIds(nextIds);
    await loadWishlistProducts(nextIds);
    return { added: !exists };
  };

  const isInWishlist = (productId) => productIds.includes(productId);

  return (
    <WishlistContext.Provider
      value={{
        productIds,
        products,
        count: productIds.length,
        loading,
        isInWishlist,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
