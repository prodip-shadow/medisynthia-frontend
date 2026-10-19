'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axiosClient from "../api/axiosClient";
import { toast } from "react-hot-toast";

const CartContext = createContext();

const GUEST_CART_KEY = "medisynthia_guest_cart";

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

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

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (product) => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("accessToken");

    // Guest cart fallback
    if (!token) {
      const current = getGuestCart();
      const pId = product.productId || product._id;
      const existingIdx = current.findIndex(
        (it) => (it.productId || it._id) === pId || it._id === pId
      );

      let updated;
      if (existingIdx > -1) {
        updated = [...current];
        updated[existingIdx].quantity += product.quantity || 1;
      } else {
        const newItem = {
          _id: pId || `guest_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          productId: pId,
          name: product.name || product.productName || "Medicine",
          price: Number(product.price || product.productPrice || 0),
          image: product.image || product.productImgUrl || "",
          quantity: product.quantity || 1,
        };
        updated = [...current, newItem];
      }

      saveGuestCart(updated);
      toast.success(`${product.name || "Item"} added to cart!`);
      return;
    }
    
    try {
      const res = await axiosClient.post("/cart", {
        productId: product.productId || product._id,
        quantity: product.quantity || 1
      });
      if (res.data.success) {
        setCart(res.data.cart.items);
        setTotalPrice(res.data.cart.totalPrice);
        toast.success(`${product.name || "Item"} added to cart!`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        // Fallback to guest
        const current = getGuestCart();
        const pId = product.productId || product._id;
        const newItem = {
          _id: pId || `guest_${Date.now()}`,
          productId: pId,
          name: product.name || product.productName || "Medicine",
          price: Number(product.price || product.productPrice || 0),
          image: product.image || product.productImgUrl || "",
          quantity: product.quantity || 1,
        };
        saveGuestCart([...current, newItem]);
        toast.success(`${product.name || "Item"} added to cart!`);
      } else if (err.response?.status === 404) {
        toast.error("Cart service not available");
      } else {
        toast.error("Failed to add to cart");
      }
    }
  };

  const removeFromCart = async (itemId) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      const current = getGuestCart();
      const updated = current.filter((it) => it._id !== itemId && it.productId !== itemId);
      saveGuestCart(updated);
      toast.success("Item removed from cart");
      return;
    }

    try {
      const res = await axiosClient.delete(`/cart/item/${itemId}`);
      if (res.data.success) {
        setCart(res.data.cart.items);
        setTotalPrice(res.data.cart.totalPrice);
        toast.success("Item removed from cart");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        const current = getGuestCart();
        const updated = current.filter((it) => it._id !== itemId && it.productId !== itemId);
        saveGuestCart(updated);
        toast.success("Item removed from cart");
      } else {
        toast.error("Failed to remove item");
      }
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      const current = getGuestCart();
      const updated = current.map((it) => {
        if (it._id === itemId || it.productId === itemId) {
          return { ...it, quantity };
        }
        return it;
      });
      saveGuestCart(updated);
      return;
    }

    try {
      const res = await axiosClient.put(`/cart/item/${itemId}`, { quantity });
      if (res.data.success) {
        setCart(res.data.cart.items);
        setTotalPrice(res.data.cart.totalPrice);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        const current = getGuestCart();
        const updated = current.map((it) => {
          if (it._id === itemId || it.productId === itemId) {
            return { ...it, quantity };
          }
          return it;
        });
        saveGuestCart(updated);
      } else {
        toast.error("Failed to update quantity");
      }
    }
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

    try {
      const res = await axiosClient.delete("/cart");
      if (res.data.success) {
        setCart([]);
        setTotalPrice(0);
        toast.success("Cart cleared");
      }
    } catch (err) {
      if (typeof window !== "undefined") localStorage.removeItem(GUEST_CART_KEY);
      setCart([]);
      setTotalPrice(0);
      toast.success("Cart cleared");
    }
  };

  return (
    <CartContext.Provider value={{ cart, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
