'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import styles from './cart.module.scss';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  name?: string;
}

export default function CartPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { items, removeFromCart, cartCount } = useCart();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  // Redirect to login if not authenticated
  if (!isLoading && !user) {
    return (
      <div className={styles.requiresLoginContainer}>
        <div className={styles.requiresLoginContent}>
          <h1>Login Required</h1>
          <p>You need to be logged in to view your cart.</p>
          <Link href="/" className={styles.loginLink}>
            Go to Home & Login
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div className={styles.cartContainer}>Loading...</div>;
  }

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items,
          userId: user?.id,
        }),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        window.location.href = data.url;
      } else {
        alert('Failed to create checkout session. Please try again.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className={styles.emptyCart}>
        <div className={styles.emptyCartContent}>
          <h1>Your Cart is Empty</h1>
          <p>Add some products to get started!</p>
          <Link href="/products" className={styles.continueShoppingBtn}>
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.cartContainer}>
      <div className="container">
        <h1 className={styles.title}>Shopping Cart</h1>

        <div className={styles.cartContent}>
          <div className={styles.cartItems}>
            {items.map((item) => (
              <div key={item.id} className={styles.cartItem}>
                <div className={styles.itemImage}>
                  {item.image && <img src={item.image} alt={item.name} />}
                </div>

                <div className={styles.itemDetails}>
                  <h3 className={styles.itemName}>{item.name}</h3>
                  <p className={styles.itemPrice}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                  <p className={styles.itemQuantity}>
                    Quantity: {item.quantity} × ${item.price.toFixed(2)}
                  </p>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className={styles.removeBtn}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className={styles.cartSummary}>
            <h2>Order Summary</h2>
            <div className={styles.summaryRow}>
              <span>Subtotal:</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping:</span>
              <span className={styles.free}>FREE</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Tax:</span>
              <span>$0.00</span>
            </div>
            <div className={styles.divider}></div>
            <div className={styles.summaryRow + ' ' + styles.total}>
              <span>Total:</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className={styles.checkoutBtn}
            >
              {isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
            </button>
            <Link href="/products" className={styles.continueShoppingLink}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
