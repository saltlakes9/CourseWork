'use client';

import Link from 'next/link';
import styles from './success.module.scss';

export default function SuccessPage() {
  return (
    <div className={styles.successContainer}>
      <div className={styles.successContent}>
        <div className={styles.checkmark}>✓</div>
        <h1 className={styles.successTitle}>Order Successful!</h1>
        <p className={styles.successText}>
          Thank you for your purchase. Your order has been received.
        </p>
        <p className={styles.orderInfo}>
          You will receive a confirmation email shortly.
        </p>
        <Link href="/products" className={styles.continueLink}>
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
