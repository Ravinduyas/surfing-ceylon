import BookingEngine from '@/components/booking/BookingEngine';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/meta';
import ld from '@/data/book.ld.json';
import meta from '@/data/book.meta.json';

export const metadata = pageMeta(meta);

export default function BookPage() {
  return (
    <>
      <JsonLd data={ld} />
      <main>
        <h1 className="sr-only">Book your stay at Surfing Ceylon</h1>
        <BookingEngine />
      </main>
    </>
  );
}
