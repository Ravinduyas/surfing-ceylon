import Chrome from '@/components/Chrome';

// The booking page opens in its own tab and shows only the engine: no footer, page number or "Book now".
export default function BookLayout({ children }) {
  return (
    <>
      <Chrome bookButton={false} />
      {children}
    </>
  );
}
