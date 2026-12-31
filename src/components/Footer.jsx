import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <h2 className="footer__title">Masco Operations Portal</h2>
            <p className="footer__text">
              Serverless React + Firebase web application for browsing and
              managing Masco industrial products, architectural hardware, and
              field service records.
            </p>
          </div>

          <div>
            <h3 className="footer__title">Navigation</h3>
            <ul className="footer__list">
              <li>
                <Link to="/">Home Overview</Link>
              </li>
              <li>
                <Link to="/catalog">Product Catalog</Link>
              </li>
              <li>
                <Link to="/manage">Create / Manage Record</Link>
              </li>
              <li>
                <Link to="/auth">Account &amp; Sign In</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__title">Platform</h3>
            <ul className="footer__list">
              <li>React 18 + Vite</li>
              <li>Firebase Auth &amp; Firestore</li>
              <li>Hosted on Netlify (SPA)</li>
              <li>Web Engineering (2221)</li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>&copy; {year} Masco Case Study Portal</span>
          <span>Accessible &bull; Responsive &bull; Serverless</span>
        </div>
      </div>
    </footer>
  );
}
