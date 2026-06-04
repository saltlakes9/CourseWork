'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import $ from 'jquery';

type Product = {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  mainImageUrl?: string | null;
  variants?: Array<{ price: number | string }>;
};

export default function ProductSlider() {
  const productsSliderRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let canceled = false;

    fetch('/api/products')
      .then((response) => response.json())
      .then((data: Product[]) => {
        if (!canceled) {
          setProducts(data);
        }
      })
      .catch(() => {
        if (!canceled) {
          setProducts([]);
        }
      })
      .finally(() => {
        if (!canceled) {
          setIsLoading(false);
        }
      });

    return () => {
      canceled = true;
    };
  }, []);

  useEffect(() => {
    if (!productsSliderRef.current || products.length === 0) return;
    const $productsSlider = $(productsSliderRef.current);

    const loadSlider = async () => {
      // @ts-ignore
      await import('slick-carousel');

      if (!$productsSlider.hasClass('slick-initialized')) {
        // @ts-ignore
        $productsSlider.slick({
          centerMode: true,
          centerPadding: '0',
          slidesToShow: 3,
          appendArrows: '.products-slider__navigation',
          responsive: [
            {
              breakpoint: 1024,
              settings: {
                arrows: true,
                centerMode: false,
                slidesToShow: 2,
              },
            },
            {
              breakpoint: 768,
              settings: {
                arrows: true,
                centerMode: false,
                slidesToShow: 1,
              },
            },
          ],
        });
      }
    };

    loadSlider();

    return () => {
      if ($productsSlider.hasClass('slick-initialized')) {
        // @ts-ignore
        $productsSlider.slick('unslick');
      }
    };
  }, [products]);

  const fallbackImage = '/logo.png';
  const getProductImageSrc = (product: Product) =>
    product.mainImageUrl?.trim() ? product.mainImageUrl : fallbackImage;

  const displayedProducts = products.slice(0, 6);

  return (
    <section className="products" id="Catalog">
      <div className="container">
        <div className="section-title">
          <p className="section-title__label">— Smell divine</p>
          <h2 className="section-title__heading">Find the perfect one</h2>
          <p className="section-title__text">
            Celebrate love this Valentine’s Day. From luxury sets to indulgent
            treats, find something unforgettable for your loved one.
          </p>
          <button className="shop">shop</button>
        </div>
        <div className="products-slider-container">
          <div className="products-slider" ref={productsSliderRef}>
            {isLoading ? (
              <div>Loading products...</div>
            ) : displayedProducts.length === 0 ? (
              <div>No products available.</div>
            ) : (
              displayedProducts.map((product) => (
                <a key={product.id} href={`/products/${product.slug}`}>
                  <div className="products-slider__item" key={product.id}>
                    <div className="card text-center">
                      <img
                        src={getProductImageSrc(product)}
                        alt={product.name}
                        className="prod-list__pic"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.onerror = null;
                          target.src = fallbackImage;
                        }}
                      />
                      {/* <a href="#cart">
                      <img
                        src="/shopping-bag.png"
                        className="img-cart__product"
                        alt="cart"
                      />
                    </a> */}
                      <div className="card-body">
                        <h5 className="card-title">{product.name}</h5>
                        <p className="card-text">
                          {product.description ?? 'No description available.'}
                        </p>
                        <p className="card-price">
                          <span style={{ color: 'red' }}>
                            ₴{product.variants?.[0]?.price ?? 'N/A'}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </a>
              ))
            )}
          </div>
          <div className="products-slider__tools">
            <div className="products-slider__counter">1/6</div>
            <div className="products-slider__navigation" />
          </div>
        </div>
      </div>
    </section>
  );
}
