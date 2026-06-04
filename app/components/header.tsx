'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import Auth from './Auth';

interface User {
  id: string;
  email: string;
  name?: string;
}

export default function Header() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const { cartCount } = useCart();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }

    const handleUserLogin = () => {
      const updatedUser = localStorage.getItem('user');
      if (updatedUser) {
        try {
          setUser(JSON.parse(updatedUser));
        } catch {
          setUser(null);
        }
      }
    };

    const handleUserLogout = () => {
      setUser(null);
    };

    window.addEventListener('userLogin', handleUserLogin);
    window.addEventListener('userLogout', handleUserLogout);

    return () => {
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = search.trim();
    router.push(`/products${q ? '?search=' + encodeURIComponent(q) : ''}`);
  };

  return (
    <>
      <header className="header-baner" id="Home">
        <div className="stream_text">
          <div className="content-stream">
            <p style={{ margin: 0 }}>Free delivery from ₴1,000</p>
            <p style={{ margin: 0 }}>
              Subscribe to the newsletter and get a 10% discount
            </p>
            <p style={{ margin: 0 }}>
              Perfume miniatures as a gift with every order
            </p>
          </div>
        </div>
      </header>

      <header className="header">
        <div className="container">
          <nav className="navbar navbar-expand-lg navbar-light">
            <div className="container-fluid">
              <a href="./">
                <img src="/logo.png" className="img-fluid" alt="logo" />
              </a>

              <form onSubmit={handleSubmit} className="header-search-form">
                <input
                  type="text"
                  className="search-input"
                  name="search"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoComplete="off"
                />
              </form>

              <button
                className="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#navbarSupportedContent"
                aria-controls="navbarSupportedContent"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span className="navbar-toggler-icon"></span>
              </button>

              <div
                className="collapse navbar-collapse justify-content-end"
                id="navbarSupportedContent"
              >
                <ul className="navbar-nav mr-auto">
                  <li className="nav-item">
                    <a className="nav-link home-item scrollto" href="./">
                      Home
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link home-item scrollto"
                      href="./products"
                    >
                      Catalog
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link scrollto" href="./#How-we-work">
                      How we work
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link scrollto" href="./#Brand">
                      Brand
                    </a>
                  </li>
                </ul>
              </div>

              <Auth />

              <a href="/cart" className="cart-link">
                <img src="/shopping-bag.png" className="img-cart" alt="cart" />
                {user && cartCount > 0 && (
                  <span
                    className="cart-count-badge"
                    aria-label={`${cartCount} items in cart`}
                  >
                    {cartCount}
                  </span>
                )}
              </a>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
