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

export default function ProductSliderSecond() {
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
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true,
          arrows: true,
          responsive: [
            {
              breakpoint: 1024,
              settings: {
                slidesToShow: 2,
              },
            },
            {
              breakpoint: 768,
              settings: {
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
    <section className="products-sec" id="set">
      <div className="section-title">
        <p className="section-title__label">— Set deals</p>
      </div>
      <div className="gallery-sec" ref={productsSliderRef}>
        {isLoading ? (
          <div>Loading products...</div>
        ) : displayedProducts.length === 0 ? (
          <div>No products available.</div>
        ) : (
          displayedProducts.map((product) => (
            <a key={product.id} href={`/products/${product.slug}`}>
              <div className="products-slider__item">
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
                    <p>{product.description ?? 'No description available.'}</p>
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
    </section>
  );
}
