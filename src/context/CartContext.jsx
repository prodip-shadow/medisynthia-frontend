'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import axiosClient from "../api/axiosClient";
import { trackCartProduct } from "@/utils/interestTracker";
import { toast } from "react-hot-toast";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

const GUEST_CART_KEY = "medisynthia_guest_cart";

const calcTotal = (items = []) => {
  const total = items.reduce(
    (sum, it) => sum + (Number(it.price) || 0) * (Number(it.quantity) || 1),
    0
  );
  return +total.toFixed(2);
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [cart, setCart] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const qtyTimersRef = useRef({});

  const getGuestCart = () => {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(GUEST_CART_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  };

  const saveGuestCart = (items) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
      setCart(items);
      const total = items.reduce((sum, it) => sum + (Number(it.price) || 0) * (it.quantity || 1), 0);
      setTotalPrice(+total.toFixed(2));
    } catch (e) {}
  };

  const fetchCart = useCallback(async () => {
    try {
      if (typeof window === "undefined") return;
      const token = localStorage.getItem("accessToken");
      if (!token) {
        // Load guest cart
        const guestItems = getGuestCart();
        setCart(guestItems);
        const total = guestItems.reduce((sum, it) => sum + (Number(it.price) || 0) * (it.quantity || 1), 0);
        setTotalPrice(+total.toFixed(2));
        return;
      }

      // Sync guest cart to backend if items exist
      const pendingGuest = getGuestCart();
      if (pendingGuest.length > 0) {
        for (const it of pendingGuest) {
          try {
            await axiosClient.post("/cart", {
              productId: it.productId || it._id,
              quantity: it.quantity || 1
            });
          } catch (e) {}
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const res = await axiosClient.get("/cart");
      if (res.data.success && res.data.cart) {
        setCart(res.data.cart?.items || []);
        setTotalPrice(res.data.cart?.totalPrice || 0);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 404) {
        const guestItems = getGuestCart();
        setCart(guestItems);
        const total = guestItems.reduce((sum, it) => sum + (Number(it.price) || 0) * (it.quantity || 1), 0);
        setTotalPrice(+total.toFixed(2));
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCart();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCart, isAuthenticated, user?._id]);

  const addToCart = async (product) => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("accessToken");
    const pId = String(product.productId?._id || product.productId || product._id || "");
    const addQty = Number(product.quantity) || 1;
    const itemName = product.name || product.productName || "Medicine";

    trackCartProduct({
      productId: pId,
      genericName: product.productGeneric || product.genericName,
      categoryId: product.category?._id || product.category,
      subCategoryId: product.subCategory?._id || product.subCategory,
    });

    const getPid = (it) => {
      const raw = it?.productId?._id || it?.productId || it?._id;
      return raw ? String(raw) : "";
    };

    const buildUpdated = (items) => {
      const existingIdx = items.findIndex((it) => getPid(it) === pId);
      if (existingIdx > -1) {
        return items.map((it, idx) =>
          idx === existingIdx ? { ...it, quantity: (Number(it.quantity) || 1) + addQty } : it
        );
      }
      return [
        ...items,
        {
          _id: pId || `temp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          productId: pId,
          name: itemName,
          price: Number(product.price || product.productPrice || 0),
          image: product.image || product.productImgUrl || "",
          quantity: addQty,
        },
      ];
    };

    // Guest cart fallback
    if (!token) {
      const updated = buildUpdated(getGuestCart());
      saveGuestCart(updated);
      toast.success(`${itemName} added to cart!`);
      return;
    }

    // Optimistic UI update immediately
    const prevCart = cart;
    const prevTotal = totalPrice;
    const optimistic = buildUpdated(prevCart);
    setCart(optimistic);
    setTotalPrice(calcTotal(optimistic));

    try {
      const res = await axiosClient.post("/cart", {
        productId: pId,
        quantity: addQty,
      });
      if (res.data.success && res.data.cart) {
        setCart(res.data.cart.items);
        setTotalPrice(res.data.cart.totalPrice);
      }
      toast.success(`${itemName} added to cart!`);
    } catch (err) {
      if (err.response?.status === 401) {
        const updated = buildUpdated(getGuestCart());
        saveGuestCart(updated);
        toast.success(`${itemName} added to cart!`);
      } else {
        setCart(prevCart);
        setTotalPrice(prevTotal);
        toast.error(err.response?.status === 404 ? "Cart service not available" : "Failed to add to cart");
      }
    }
  };

  const removeFromCart = async (itemId) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      const updated = getGuestCart().filter((it) => it._id !== itemId && it.productId !== itemId);
      saveGuestCart(updated);
      toast.success("Item removed from cart");
      return;
    }

    // Optimistic UI update immediately
    const prevCart = cart;
    const prevTotal = totalPrice;
    const optimistic = prevCart.filter((it) => it._id !== itemId && it.productId !== itemId);
    setCart(optimistic);
    setTotalPrice(calcTotal(optimistic));
    toast.success("Item removed from cart");

    try {
      const res = await axiosClient.delete(`/cart/item/${itemId}`);
      if (res.data.success && res.data.cart) {
        setCart(res.data.cart.items);
        setTotalPrice(res.data.cart.totalPrice);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        const updated = getGuestCart().filter((it) => it._id !== itemId && it.productId !== itemId);
        saveGuestCart(updated);
      } else {
        setCart(prevCart);
        setTotalPrice(prevTotal);
        toast.error("Failed to remove item");
      }
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      const updated = getGuestCart().map((it) =>
        it._id === itemId || it.productId === itemId ? { ...it, quantity } : it
      );
      saveGuestCart(updated);
      return;
    }

    // Optimistic UI update immediately
    const updated = cart.map((it) =>
      it._id === itemId || it.productId === itemId ? { ...it, quantity } : it
    );
    setCart(updated);
    setTotalPrice(calcTotal(updated));

    // Debounce rapid +/- clicks per item so backend gets the final quantity cleanly
    if (qtyTimersRef.current[itemId]) {
      clearTimeout(qtyTimersRef.current[itemId]);
    }

    qtyTimersRef.current[itemId] = setTimeout(async () => {
      try {
        const res = await axiosClient.put(`/cart/item/${itemId}`, { quantity });
        if (res.data.success && res.data.cart) {
          setCart(res.data.cart.items);
          setTotalPrice(res.data.cart.totalPrice);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          const guestUpdated = getGuestCart().map((it) =>
            it._id === itemId || it.productId === itemId ? { ...it, quantity } : it
          );
          saveGuestCart(guestUpdated);
        } else {
          toast.error("Failed to update quantity");
          fetchCart();
        }
      }
    }, 220);
  };

  const clearCart = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      if (typeof window !== "undefined") localStorage.removeItem(GUEST_CART_KEY);
      setCart([]);
      setTotalPrice(0);
      toast.success("Cart cleared");
      return;
    }

    // Optimistic UI update immediately
    setCart([]);
    setTotalPrice(0);
    toast.success("Cart cleared");

    try {
      await axiosClient.delete("/cart");
    } catch (err) {
      if (typeof window !== "undefined") localStorage.removeItem(GUEST_CART_KEY);
    }
  };

  return (
    <CartContext.Provider value={{ cart, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
