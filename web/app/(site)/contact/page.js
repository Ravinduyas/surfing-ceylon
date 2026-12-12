import EnquiryForm from '@/components/EnquiryForm';
import PathBoard from '@/components/PathBoard';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/meta';
import ld from '@/data/contact.ld.json';
import meta from '@/data/contact.meta.json';

export const metadata = pageMeta(meta);

export default function ContactPage() {
  return (
    <>
      <JsonLd data={ld} />
      <main>
        {/* board that rides a curved path down the page as you scroll */}
        <PathBoard route="contact" />
        <section className="page-hero">
          <p className="script">We reply between sessions</p>
          <h1 className="mega red rough">Say Hello</h1>
          <p className="intro">Questions about dates, levels, rooms or what to pack. Write to us however suits you and a real person at camp will answer within a day.</p>
          <svg className="hero-obj obj-coconut left" viewBox="0 0 300 380" aria-hidden="true"><use href="#coconut" /></svg>
        </section>
      
        <section className="band over-board split start">
          <div className="copy">
            <p className="script">Find us</p>
            <h2 className="display rough">Surfing<br />Ceylon</h2>
            <ul className="contact-list">
              <li><b>WhatsApp</b><a href="https://wa.me/">+94 00 000 0000</a></li>
              <li><b>Email</b><a href="mailto:hello@surfingceylon.example">hello@surfingceylon.example</a></li>
              <li><b>Instagram</b><a href="https://www.instagram.com/">@surfingceylon</a></li>
              <li><b>Address</b><span>Beach Road, Weligama,<br />Southern Province, Sri Lanka</span></li>
              <li><b>Open</b><span>November to April, every day</span></li>
            </ul>
          </div>
      
          <EnquiryForm />
        </section>
      
        <section className="band over-board">
          <div className="section-head">
            <p className="script">From Colombo to the bay</p>
            <h2 className="display rough">Getting here</h2>
          </div>
          <div className="pack-grid">
            <article className="spec pack">
              <h3>By car</h3>
              <p className="stat-sub">Roughly 2.5 to 3 hours from the airport</p>
              <ul>
                <li>The Southern Expressway runs most of the way</li>
                <li>We can send a driver to meet your flight</li>
                <li>Boards fit on the roof</li>
              </ul>
            </article>
            <article className="spec pack featured">
              <h3>By train</h3>
              <p className="stat-sub">Colombo Fort to Weligama on the coast line</p>
              <ul>
                <li>Slow, cheap and one of the prettiest rides on the island</li>
                <li>Sit on the right-hand side for the sea</li>
                <li>Camp is a short tuk-tuk from the station</li>
              </ul>
            </article>
            <article className="spec pack">
              <h3>By bus</h3>
              <p className="stat-sub">Expressway buses to Matara, then local</p>
              <ul>
                <li>The budget option</li>
                <li>Change at Matara for Weligama</li>
                <li>Tell us when you arrive and we will meet you</li>
              </ul>
            </article>
          </div>
        </section>
      
        <section className="book">
          <p className="script">Board waxed, kettle on.</p>
          <h2 className="mega red rough">See you soon</h2>
        </section>
      </main>
    </>
  );
}
