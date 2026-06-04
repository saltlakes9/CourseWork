'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import $ from 'jquery';

export default function PromoCarousel() {
  const router = useRouter();
  const carouselRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!carouselRef.current) return;
    const $carousel = $(carouselRef.current);

    const loadSlider = async () => {
      // @ts-ignore
      await import('slick-carousel');

      // @ts-ignore
      $carousel.slick({
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        variableWidth: true,
        dots: false,
        arrows: true,
        prevArrow:
          "<button type='button' class='slick-prev pull-left'> <img src='left.svg'> </button>",
        nextArrow:
          "<button type='button' class='slick-next pull-right'><img src='right.svg'></button>",
      });
    };

    loadSlider();

    return () => {
      if ($carousel.hasClass('slick-initialized')) {
        // @ts-ignore
        $carousel.slick('unslick');
      }
    };
  }, []);

  return (
    <section className="top-banner">
      <div className="container">
        <div className="row">
          <div className="col">
            <div className="content gallery" ref={carouselRef}>
              <div className="slider single-item">
                <img
                  width="900"
                  height="600"
                  src="/baner1.webp"
                  alt="baner1"
                  className="gallery image"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.onerror = null;
                    target.src = '/logo.png';
                  }}
                />
              </div>
              <div className="slider single-item">
                <img
                  width="900"
                  height="600"
                  src="/baner2.jpg"
                  alt="baner2"
                  className="gallery image"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.onerror = null;
                    target.src = '/logo.png';
                  }}
                />
              </div>
              <div className="slider single-item">
                <img
                  width="900"
                  height="600"
                  src="/baner3.webp"
                  alt="baner3"
                  className="gallery image"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.onerror = null;
                    target.src = '/logo.png';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="slogan">
          <h1>Étoile Perfumery</h1>
          <p style={{ fontWeight: '100', marginTop: '27px' }}>
            In today's fast-paced world, we provide a haven for mental
            <br />
            and physical relaxation—the scent Oasis.
          </p>
          <button
            className="shop__slogan"
            type="button"
            onClick={() => router.push('/products')}
          >
            shop now
          </button>
        </div>
        <div className="bottom-slogan">
          <h2 style={{ textTransform: 'capitalize' }}>
            Immerse yourself in the magic of niche perfumes
          </h2>
          <p style={{ marginTop: '18px' }}>
            We believe in the magic of fragrances and their exceptional ability
            to magically awaken our
            <br />
            imaginations, forming a new reality - changing us and everything
            around us
          </p>
        </div>
      </div>
    </section>
  );
}
