import PathBoard from '@/components/PathBoard';
import PageLink from '@/components/PageLink';
import { BASE } from '@/lib/pages';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/meta';
import ld from '@/data/packages.ld.json';
import meta from '@/data/packages.meta.json';

export const metadata = pageMeta(meta);

export default function PackagesPage() {
  return (
    <>
      <JsonLd data={ld} />
      <main>
        {/* board that rides a curved path down the page as you scroll */}
        <PathBoard route="packages" flip />
        <section className="page-hero">
          <p className="script">Season: November to April</p>
          <h1 className="mega red rough">Packages</h1>
          <p className="intro">Three ways to stay. Each one covers your bed, your board, your coaching and most of your meals, so the only thing left to decide is which wave.</p>
        </section>
      
        <section className="band over-board">
          <div className="pack-grid">
            <article className="spec pack">
              <h3>The Dip</h3>
              <p className="stat-sub">3 nights · 4 sessions</p>
              <strong className="price">$290</strong>
              <ul>
                <li>Shared room</li>
                <li>Breakfast daily</li>
                <li>Four coached surf sessions</li>
                <li>One video review</li>
                <li>Board and rash vest</li>
              </ul>
              <a className="btn btn-black" href={BASE + "/book?package=dip"} target="_blank" rel="noopener">Book the dip</a>
            </article>
            <article className="spec pack featured">
              <p className="script tag">most popular</p>
              <h3>The Full Week</h3>
              <p className="stat-sub">7 nights · 10 sessions</p>
              <strong className="price">$590</strong>
              <ul>
                <li>Shared or private room</li>
                <li>Breakfast and dinner daily</li>
                <li>Ten coached surf sessions</li>
                <li>Video review five days a week</li>
                <li>Reef trip to Midigama</li>
                <li>Airport pick-up from Colombo</li>
              </ul>
              <a className="btn btn-red" href={BASE + "/book?package=week"} target="_blank" rel="noopener">Book the week</a>
            </article>
            <article className="spec pack">
              <h3>Stay Salty</h3>
              <p className="stat-sub">14 nights · 20 sessions</p>
              <strong className="price">$1,050</strong>
              <ul>
                <li>Everything in the full week, twice</li>
                <li>Two reef trips</li>
                <li>Day trip to Hiriketiya</li>
                <li>A whale-watching morning</li>
                <li>Yoga three evenings a week</li>
              </ul>
              <a className="btn btn-black" href={BASE + "/book?package=salty"} target="_blank" rel="noopener">Book two weeks</a>
            </article>
          </div>
          <p className="fine">Prices are per person in US dollars, in a shared room. Private rooms and cabanas cost a little more: the booking page shows the exact figure for your dates.</p>
        </section>
      
        <section className="band split start">
          <div className="copy">
            <p className="script">Whichever you pick</p>
            <h2 className="display rough">In every package</h2>
            <ul className="ticks">
              <li>A board matched to your level, swapped whenever you like</li>
              <li>Rash vest, wax, leash and reef-safe zinc</li>
              <li>Coaching in groups of three surfers to one instructor</li>
              <li>Surf theory: tides, wind, etiquette and how to read a line-up</li>
              <li>Drinking water, tea and king coconuts all day</li>
              <li>Wi-Fi that works well enough to send a photo home</li>
            </ul>
          </div>
          <div className="copy">
            <p className="script">Add what you fancy</p>
            <h2 className="display rough">Extras</h2>
            <ul className="price-list">
              <li><span>Single surf lesson, 90 minutes</span><b>$25</b></li>
              <li><span>Board hire, per day</span><b>$8</b></li>
              <li><span>Private coaching session</span><b>$45</b></li>
              <li><span>Yoga class</span><b>$8</b></li>
              <li><span>Whale-watching morning from Mirissa</span><b>$40</b></li>
              <li><span>Airport transfer, each way</span><b>$70</b></li>
            </ul>
          </div>
        </section>
      
        <section className="band narrow">
          <div className="section-head">
            <p className="script">Before you ask</p>
            <h2 className="display rough">Good to know</h2>
          </div>
          <details className="faq">
            <summary>I have never surfed. Is that a problem?</summary>
            <p>No. About half our guests arrive as complete beginners. Weligama Bay has a sand bottom and slow, forgiving waves, and your first sessions are in waist-deep water with a coach beside you.</p>
          </details>
          <details className="faq">
            <summary>What should I pack?</summary>
            <p>Swimwear, a hat, light clothes, reef-safe sunscreen and a long-sleeved top for the evenings. We supply boards, rash vests and everything else you need in the water. Leave the wetsuit at home.</p>
          </details>
          <details className="faq">
            <summary>How do I get to camp from the airport?</summary>
            <p>Colombo's Bandaranaike airport is roughly two and a half to three hours away by car on the Southern Expressway. An airport pick-up is included in the week and two-week packages, and we can arrange one for shorter stays.</p>
          </details>
          <details className="faq">
            <summary>Do I need a visa?</summary>
            <p>Most visitors need an Electronic Travel Authorisation before they fly. Rules change, so check the official Sri Lankan immigration site for your passport well ahead of your trip.</p>
          </details>
          <details className="faq">
            <summary>Can I come on my own?</summary>
            <p>Yes, and most people do. One long dinner table tends to sort out the rest.</p>
          </details>
          <details className="faq">
            <summary>What if the waves are flat or too big?</summary>
            <p>That is what the tuk-tuks are for. There are six breaks within an hour, facing different directions, and one of them is nearly always working at a size that suits you.</p>
          </details>
        </section>
      
        <section className="book">
          <p className="script">Tell us your dates.</p>
          <h2 className="mega red rough wide">Paddle out</h2>
          <p className="book-copy">Pick your dates and a bed online, or write to us with when you would like to come. We reply within a day.</p>
          <div className="book-actions">
            <a className="btn btn-red" href={BASE + "/book"} target="_blank" rel="noopener">Book online</a>
            <PageLink className="btn btn-black" href="/contact">Get in touch</PageLink>
          </div>
        </section>
      </main>
    </>
  );
}
