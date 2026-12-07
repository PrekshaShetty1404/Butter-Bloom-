import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabaseClient';
import { previewCartPricing } from '../services/storefrontService';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'bb_guest_cart_v1';

function buildSignature(item) {
  const optIds = [...(item.option_value_ids || [])].sort().join(',');
  return [
    item.product_id,
    item.variant_id || '',
    optIds,
    (item.personalized_message || '').trim(),
    (item.special_instructions || '').trim(),
  ].join('|');
}

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => readGuestCart());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [fulfilmentType, setFulfilmentType] = useState('delivery');
  const [deliveryAreaId, setDeliveryAreaId] = useState('');
  const [pricing, setPricing] = useState(null);
  const [validatingPricing, setValidatingPricing] = useState(false);
  const [syncingCart, setSyncingCart] = useState(false);

  const hydrateProductSnapshots = useCallback(async (cartRows) => {
    if (!supabase || !cartRows || cartRows.length === 0) return [];
    const prodIds = Array.from(new Set(cartRows.map((r) => r.product_id)));
    const { data: prods } = await supabase
      .from('products')
      .select('id, name, slug, selling_price, mrp_price, product_type, is_available, status, track_stock, preparation_lead_time_hours, product_images(image_url, is_primary)')
      .in('id', prodIds);

    const prodMap = new Map((prods || []).map((p) => [p.id, p]));
    return cartRows.map((r) => {
      const prod = prodMap.get(r.product_id);
      const img =
        prod?.product_images?.find((i) => i.is_primary)?.image_url ||
        prod?.product_images?.[0]?.image_url ||
        r.image_url ||
        null;
      return {
        ...r,
        signature: r.signature || buildSignature(r),
        product_name: prod?.name || r.product_name || 'Bakery Item',
        product_slug: prod?.slug || r.product_slug || '',
        image_url: img,
        unit_price_display: prod ? Number(prod.selling_price) : Number(r.unit_price_display || 0),
        is_available: prod ? prod.status === 'active' && prod.is_available : true,
        preparation_lead_time_hours: prod?.preparation_lead_time_hours ?? 24,
      };
    });
  }, []);

  // Load & merge cart on auth change
  useEffect(() => {
    let active = true;
    const syncOnAuth = async () => {
      if (!user || !supabase) {
        const guestItems = readGuestCart();
        const hydrated = await hydrateProductSnapshots(guestItems);
        if (active) setItems(hydrated);
        return;
      }

      setSyncingCart(true);
      try {
        const guestItems = readGuestCart();
        const { data: dbRows, error } = await supabase
          .from('cart_items')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (error) {
          // Graceful fallback if upgrade SQL not yet run
          const hydrated = await hydrateProductSnapshots(guestItems);
          if (active) setItems(hydrated);
          return;
        }

        const existingMap = new Map((dbRows || []).map((r) => [buildSignature(r), r]));

        if (guestItems.length > 0) {
          for (const gi of guestItems) {
            const sig = buildSignature(gi);
            const match = existingMap.get(sig);
            if (match) {
              await supabase
                .from('cart_items')
                .update({ quantity: match.quantity + Number(gi.quantity || 1) })
                .eq('id', match.id);
            } else {
              await supabase.from('cart_items').insert({
                user_id: user.id,
                product_id: gi.product_id,
                variant_id: gi.variant_id || null,
                option_value_ids: gi.option_value_ids || [],
                selected_options_snapshot: gi.selected_options_snapshot || [],
                personalized_message: gi.personalized_message || null,
                special_instructions: gi.special_instructions || null,
                quantity: Number(gi.quantity || 1),
              });
            }
          }
          localStorage.removeItem(GUEST_CART_KEY);
        }

        const { data: finalRows } = await supabase
          .from('cart_items')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        const hydrated = await hydrateProductSnapshots(finalRows || []);
        if (active) setItems(hydrated);
      } finally {
        if (active) setSyncingCart(false);
      }
    };

    syncOnAuth();
    return () => {
      active = false;
    };
  }, [user, hydrateProductSnapshots]);

  // Revalidate authoritative server pricing whenever cart/coupon/area changes
  const revalidatePricing = useCallback(async () => {
    if (!supabase || items.length === 0) {
      setPricing(null);
      return null;
    }
    setValidatingPricing(true);
    try {
      const result = await previewCartPricing({
        items,
        fulfilmentType,
        deliveryAreaId,
        couponCode,
      });
      setPricing(result);
      return result;
    } catch {
      return null;
    } finally {
      setValidatingPricing(false);
    }
  }, [items, fulfilmentType, deliveryAreaId, couponCode]);

  useEffect(() => {
    revalidatePricing();
  }, [revalidatePricing]);

  const addItem = async (newItem) => {
    const qty = Math.max(1, Number(newItem.quantity || 1));
    const sig = buildSignature(newItem);

    if (user && supabase) {
      const existing = items.find((i) => buildSignature(i) === sig);
      if (existing?.id) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + qty })
          .eq('id', existing.id);
        if (!error) {
          setItems((prev) =>
            prev.map((i) => (i.id === existing.id ? { ...i, quantity: i.quantity + qty } : i))
          );
          setDrawerOpen(true);
          return;
        }
      } else {
        const { data, error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: newItem.product_id,
            variant_id: newItem.variant_id || null,
            option_value_ids: newItem.option_value_ids || [],
            selected_options_snapshot: newItem.selected_options_snapshot || [],
            personalized_message: newItem.personalized_message || null,
            special_instructions: newItem.special_instructions || null,
            quantity: qty,
          })
          .select()
          .single();

        if (!error && data) {
          const hydrated = await hydrateProductSnapshots([data]);
          setItems((prev) => [...prev, ...hydrated]);
          setDrawerOpen(true);
          return;
        }
      }
    }

    // Guest localStorage cart (or fallback)
    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => buildSignature(i) === sig);
      let next;
      if (existingIdx >= 0) {
        next = prev.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + qty } : item
        );
      } else {
        next = [
          ...prev,
          {
            ...newItem,
            id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            signature: sig,
            quantity: qty,
          },
        ];
      }
      writeGuestCart(next);
      return next;
    });
    setDrawerOpen(true);
  };

  const updateQuantity = async (itemId, nextQty) => {
    const qty = Number(nextQty);
    if (qty <= 0) {
      await removeItem(itemId);
      return;
    }

    if (user && supabase && !String(itemId).startsWith('guest-')) {
      await supabase.from('cart_items').update({ quantity: qty }).eq('id', itemId);
    }

    setItems((prev) => {
      const next = prev.map((i) => (i.id === itemId ? { ...i, quantity: qty } : i));
      if (!user) writeGuestCart(next);
      return next;
    });
  };

  const removeItem = async (itemId) => {
    if (user && supabase && !String(itemId).startsWith('guest-')) {
      await supabase.from('cart_items').delete().eq('id', itemId);
    }
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== itemId);
      if (!user) writeGuestCart(next);
      return next;
    });
  };

  const clearCart = async () => {
    if (user && supabase) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
    setCouponCode('');
    setPricing(null);
  };

  const itemCount = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        drawerOpen,
        setDrawerOpen,
        couponCode,
        setCouponCode,
        fulfilmentType,
        setFulfilmentType,
        deliveryAreaId,
        setDeliveryAreaId,
        pricing,
        validatingPricing,
        syncingCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        revalidatePricing,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
