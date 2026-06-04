export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>Customer Service</h3>
          <ul>
            <li>
              <a href="#">Shipping & Returns</a>
            </li>
            <li>
              <a href="#">FAQ</a>
            </li>
            <li>
              <a href="#">Contact</a>
            </li>
            <li>
              <a href="#">Cookie Policy</a>
            </li>
            <li>
              <a href="#">Privacy Policy</a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Where to Find Us</h3>
          <ul>
            <li>
              <a href="#">Our Boutiques</a>
            </li>
            <li>
              <a href="#">Body Spa</a>
            </li>
            <li>
              <a href="#">Hotels</a>
            </li>
            <li>
              <a href="#">Airports</a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Our Brand</h3>
          <ul>
            <li>
              <a href="#">About Us</a>
            </li>
            <li>
              <a href="#">Jobs</a>
            </li>
            <li>
              <a href="#">Press Enquiries</a>
            </li>
            <li>
              <a href="#">Promotions</a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Choose Your Country & Language</h3>
          <form>
            <label htmlFor="country">Country</label>
            <select id="country">
              <option className="netherlands">Netherlands</option>
            </select>
            <label htmlFor="language">Language</label>
            <select id="language">
              <option>English</option>
              <option>Українська</option>
              <option>Duetcsh</option>
            </select>
            <button type="submit">Continue</button>
          </form>
        </div>
      </div>
      <div className="footer-social">
        <p>Need Help? You Can Call Us</p>
        <p>+31 (0)202415948</p>
        <div className="social-icons">
          <a href="https://www.facebook.com/?locale=uk_UA">
            <img src="/facebook.png" alt="Facebook" />
          </a>
          <a href="https://www.instagram.com/">
            <img src="/social.png" alt="Instagram" />
          </a>
          <a href="https://uk.pinterest.com/">
            <img src="/pinterest.png" alt="Pinterest" />
          </a>
        </div>
      </div>
    </footer>
  );
}
