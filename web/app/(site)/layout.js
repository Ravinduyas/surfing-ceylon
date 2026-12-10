import Chrome from '@/components/Chrome';
import Footer from '@/components/Footer';
import Motion from '@/components/Motion';

// The five site pages: header, side rail and menu, the page, footer, and the page number.
export default function SiteLayout({ children }) {
  return (
    <>
      <Chrome />
      {children}
      <Footer />
      <Motion />
    </>
  );
}
