"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { products, type Product } from "../data/products";
import { getProductTotalPrice } from "../data/products/pricing";

type CartItem = Product & { quantity: number; variantName?: string };

const MINIMUM_ORDER_VALUE = 400;
const FREE_SHIPPING_THRESHOLD = 850;
const MINIMUM_SHIPPING_CHARGE = 80;
const MAXIMUM_SHIPPING_CHARGE = 100;

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hasHydratedCart, setHasHydratedCart] = useState(false);
  const [isRecordingCheckout, setIsRecordingCheckout] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("threads-of-calm-cart");
      setCart(savedCart
        ? (JSON.parse(savedCart) as CartItem[]).map((item) => {
          const currentProduct = products.find((product) => product.id === item.id);
          return currentProduct ? { ...currentProduct, ...item } : item;
        })
        : []);
    } catch {
      localStorage.removeItem("threads-of-calm-cart");
      setCart([]);
    } finally {
      setHasHydratedCart(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedCart) return;
    localStorage.setItem("threads-of-calm-cart", JSON.stringify(cart));
  }, [cart, hasHydratedCart]);

  const changeQuantity = (product: CartItem, change: number) => {
    setCart((items) => items
      .map((item) => item.id === product.id && item.variantName === product.variantName
        ? { ...item, ...product, quantity: item.quantity + change }
        : item)
      .filter((item) => item.quantity > 0));
  };

  const cartTotal = cart.reduce((total, item) => total + getProductTotalPrice(item, item.quantity), 0);
  const shippingCharge = cartTotal >= FREE_SHIPPING_THRESHOLD
    ? 0
    : Math.round(
      MAXIMUM_SHIPPING_CHARGE
      - ((Math.max(cartTotal, MINIMUM_ORDER_VALUE) - MINIMUM_ORDER_VALUE)
        / (FREE_SHIPPING_THRESHOLD - MINIMUM_ORDER_VALUE))
      * (MAXIMUM_SHIPPING_CHARGE - MINIMUM_SHIPPING_CHARGE),
    );
  const orderTotal = cartTotal + shippingCharge;
  const checkoutMessage = encodeURIComponent(
      `${customerName.trim() ? `Hi! My name is ${customerName.trim()}. I’d like to order:` : "Hi! I’d like to order:"}\n${cart.map((item) => `${item.quantity} × ${item.name} — ₹${getProductTotalPrice(item, item.quantity)}`).join("\n")}\n\nSubtotal: ₹${cartTotal}\nShipping: ${shippingCharge === 0 ? "Free" : `₹${shippingCharge}`}\nTotal: ₹${orderTotal}`,
  );
  const recordCheckout = async (name: string) => {
    setIsRecordingCheckout(true);
    setCheckoutStatus("Saving your checkout to the order sheet...");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, items: cart.map(({ id, quantity }) => ({ id, quantity })) }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(typeof result.error === "string" ? result.error : "The order sheet could not be updated.");
      }

      setCheckoutStatus("Checkout saved to the order sheet. WhatsApp has opened in a new tab; send the message there to place your order.");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "The order sheet could not be updated.";
      setCheckoutStatus(`Could not save this checkout to the order sheet: ${reason} WhatsApp is still open; please send your order there.`);
    } finally {
      setIsRecordingCheckout(false);
    }
  };

  return (
    <main>
      <nav className="nav cart-page-nav">
        <Link className="brand" href="/" aria-label="Threads of Calm home">
          <img src="/logo.png" alt="Threads of Calm logo" />
        </Link>
        <div className="links">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/about">About Us</Link>
        </div>
        <Link className="whatsapp" href="/shop">Continue shopping</Link>
      </nav>

      <section className="cart-page">
        <div className="cart-page-heading">
          <p className="eyebrow">YOUR HANDMADE FINDS</p>
          <h1>Your basket</h1>
          <p>Review your pieces before placing your order.</p>
        </div>

        {!hasHydratedCart ? (
          <p className="cart-page-loading" role="status">Loading your basket...</p>
        ) : cart.length === 0 ? (
          <div className="cart-page-empty">
            <p>Your basket is empty for now.</p>
            <Link className="cart-page-continue" href="/shop">Browse handmade pieces</Link>
          </div>
        ) : (
          <div className="cart-page-layout">
            <div className="cart-page-items">
              {cart.map((item) => (
                <article className="cart-page-item" key={`${item.id}-${item.variantName ?? "default"}`}>
                  <Link className="cart-page-image" href={`/product/${item.id}`} aria-label={`View ${item.name}`}>
                    <Image src={item.image} alt={item.name} fill sizes="(max-width: 600px) 25vw, 140px" />
                  </Link>
                  <div className="cart-page-item-info">
                    <p className="product-detail-category">{item.category}</p>
                    <h2><Link href={`/product/${item.id}`}>{item.name}</Link></h2>
                    <p className="cart-page-unit-price">{item.price} each</p>
                    <div className="cart-page-item-actions">
                      <div className="quantity-control" aria-label={`Quantity for ${item.name}`}>
                        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item, 1)}>+</button>
                      </div>
                      <button className="cart-remove" type="button" onClick={() => changeQuantity(item, -item.quantity)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <strong className="cart-page-line-total">₹{getProductTotalPrice(item, item.quantity)}</strong>
                </article>
              ))}
            </div>

            <aside className="cart-page-summary">
              <h2>Order summary</h2>
              <div><span>Items</span><strong>{cart.reduce((count, item) => count + item.quantity, 0)}</strong></div>
              <div className="cart-page-subtotal"><span>Subtotal</span><strong>₹{cartTotal}</strong></div>
              <div><span>Shipping</span><strong>{shippingCharge === 0 ? "Free" : `₹${shippingCharge}`}</strong></div>
              <div className="cart-page-total"><span>Total</span><strong>₹{orderTotal}</strong></div>
              {cartTotal < MINIMUM_ORDER_VALUE && (
                <p className="cart-page-minimum-order" role="status">
                  Minimum order value is ₹{MINIMUM_ORDER_VALUE}. You can still place your order on WhatsApp.
                </p>
              )}
              {cartTotal >= MINIMUM_ORDER_VALUE && cartTotal < FREE_SHIPPING_THRESHOLD && (
                <p>Free shipping on orders of ₹{FREE_SHIPPING_THRESHOLD} or more.</p>
              )}
              <label className="cart-customer-name">
                Your name
                <input
                  type="text"
                  name="customerName"
                  autoComplete="name"
                  maxLength={100}
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  aria-describedby="cart-customer-name-note"
                />
              </label>
              <p id="cart-customer-name-note" className="cart-customer-name-note">
                If provided, your name will be saved with this checkout and included in your WhatsApp message.
              </p>
              <a
                className="cart-checkout"
                href={`https://wa.me/9040710818?text=${checkoutMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  if (isRecordingCheckout) {
                    event.preventDefault();
                    return;
                  }
                  const name = customerName.trim().replace(/\s+/g, " ");
                  void recordCheckout(name);
                }}
              >
                Place order on WhatsApp →
              </a>
              {checkoutStatus && <p className="cart-checkout-status" role="status">{checkoutStatus}</p>}
              <Link className="cart-page-continue" href="/shop">Continue shopping</Link>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}