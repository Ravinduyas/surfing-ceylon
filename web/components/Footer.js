import NavLinks from './NavLinks';

export default function Footer() {
  return (
    <footer className="foot">
      <span className="logo-name">Surfing Ceylon</span>
      <nav className="foot-nav" aria-label="Footer"><NavLinks /></nav>
      <span>Weligama Bay · Sri Lanka · © 2026</span>
    </footer>
  );
}
