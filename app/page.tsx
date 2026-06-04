'use client';

import { useEffect, useState } from 'react';
import ProductSlider from './components/products-slider';
import ProductSliderSecond from './components/products-slider-second';
import PromoCarousel from './components/promo-carousel';

export default function Home() {
  const [counts, setCounts] = useState({ products: 0, clients: 0, years: 0 });

  useEffect(() => {
    const targets = { products: 50000, clients: 10000, years: 5 };
    const duration = 2000;
    let animationFrame = 0;
    const startTime = performance.now();

    const tick = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1);
      setCounts({
        products: Math.floor(targets.products * progress),
        clients: Math.floor(targets.clients * progress),
        years: Math.floor(targets.years * progress),
      });

      if (progress < 1) {
        animationFrame = requestAnimationFrame(tick);
      }
    };

    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  const formatNumber = (value: number) =>
    value.toLocaleString('en-US').replace(/,/g, ' ');

  return (
    <>
      <PromoCarousel />
      <ProductSlider />
      <div className="overlay">
        <div className="threebottles" />
        <div className="slogan-overlay">
          <h1 style={{ fontWeight: '400' }}>DUO&TRIO</h1>
          <h5 style={{ fontWeight: '100', marginTop: '18px' }}>
            SETS OF BEST-SELLING FRAGRANCES WITH A BENEFIT OF UP TO 20%
          </h5>
          <button className="shop__slogan">View all</button>
        </div>
      </div>
      <section className="clients" id="Brand">
        <div className="container">
          <div className="section-title">
            <p className="section-title__label">— About Brand</p>
          </div>
          <div className="stats">
            <div className="stats__item">
              <h3 className="prod-counter">{formatNumber(counts.products)}</h3>
              <img src="/perfume.png" alt="" className="stats__icon" />
              <h3>Selled Products</h3>
            </div>
            <div className="stats__item">
              <h3 className="clients-counter">
                {formatNumber(counts.clients)}
              </h3>
              <img src="/customers.png" alt="" className="stats__icon" />
              <h3>Clients</h3>
            </div>
            <div className="stats__item">
              <h3 className="year-counter">{formatNumber(counts.years)}</h3>
              <img src="/calendar.png" alt="" className="stats__icon" />
              <h3>Years of work</h3>
            </div>
          </div>
          <div className="hero-brand">
            <div className="hero" />
            <div className="hero-text">
              <p>
                «My name is Igor Nekrasov, I am the founder of Étoile Perfumery
                — a brand that combines craftsmanship, imagination and deep
                emotions in every drop of fragrance.
                <br />
                Étoile Perfumery was born in 2020 in Vinnytsia, Ukraine. My goal
                was to create fragrances that not only attract, but leave a mark
                on the soul, inspire and
                <br />
                reveal the best in every person. I gathered a team of talented
                like-minded people,
                <br />
                and together we began to build a brand that combines high
                quality, creativity and
                <br />
                impeccable style.»
              </p>
            </div>
          </div>
        </div>
      </section>
      <ProductSliderSecond />
      <section className="gift">
        <div className="video">
          <video controls={true}>
            <source src="/video.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="content">
          <p>Exclusively for Members</p>
          <h2>Your gift this month</h2>
          <p>
            Enjoy the perfect duo for healthy, nourished hair. The
            <br />
            revitalising scrub and recovery hair mask are yours when
            <br />
            you spend €45 or more.*
          </p>
          <a href="#" className="btn">
            Get Yours Now
          </a>
        </div>
      </section>
      <div className="service-container" id="How-we-work">
        <h2>EXCLUSIVE ONLINE SERVICES</h2>
        <div className="services">
          <div className="service-box">
            <img
              src="https://img.icons8.com/ios/50/000000/delivery.png"
              alt="Shipping"
            />
            <h3>FREE SHIPPING</h3>
            <p>when ordering from ₴1,000</p>
          </div>
          <div className="service-box">
            <img
              src="https://img.icons8.com/ios/50/000000/gift.png"
              alt="Present"
            />
            <h3>PERFUME MINIATURES AS A GIFT</h3>
            <p>to each order</p>
          </div>
        </div>
      </div>
      <section className="stay-up-to-date">
        <h2>Stay up to date</h2>
        <p>
          Sign up for the latest Étoile Perfumery news and exclusive offers.
          Étoile Perfumery will
          <br />
          use your personal data as described in our 
            <a href="#" style={{ color: '#a9a9a9', textDecoration: 'underline', marginLeft:"5px"}}>
             Privacy Policy
          </a>
          .
        </p>
        <form action="#" method="post">
          <input
            type="email"
            name="email"
            placeholder="Your e-mail address"
            required={true}
          />
          <button type="submit">Subscribe</button>
        </form>
      </section>
    </>
  );
}
