import Rider from '@/components/Rider';
import PageLink from '@/components/PageLink';
import { BASE } from '@/lib/pages';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/meta';
import ld from '@/data/home.ld.json';
import meta from '@/data/home.meta.json';

export const metadata = pageMeta(meta);

export default function HomePage() {
  return (
    <>
      <JsonLd data={ld} />
      <Rider />
      
      <main id="top">
      
        {/* 1 · HERO */}
        <section className="hero">
          <h1 className="mega red rough">Sri Lanka<br />Surf Camp</h1>
          <p className="script hero-note">scroll down, the water's warm&nbsp;↓</p>
        </section>
      
        {/* 2 · THE CAMP */}
        <section className="tri camp" id="camp">
          <div className="col-l">
            <p className="script">Weligama Bay, south coast</p>
            <h2 className="display rough">Surfing<br />Ceylon</h2>
            <p>Ceylon is the old name for this island, and the waves are older still. We are a small surf camp a two-minute barefoot walk from the sand at Weligama, where the bay bends the Indian Ocean swell into long, friendly lines. Two coached sessions a day, video review in the shade, rice and curry at one long table, and nowhere you need to be after that.</p>
            <PageLink className="btn btn-black" href="/camp">See the camp</PageLink>
          </div>
          <div className="col-c"></div>
          <div className="col-r">
            <div className="spec">
              <div className="stat">
                <h3>Water</h3>
                <p className="stat-sub">Year-round temperature</p>
                <div className="stat-row"><strong>28<small>°C</small></strong><span>Boardshorts and rash vests. The wetsuit stays at home. <PageLink href="/camp">Read more<span className="sr-only"> about the surf camp</span></PageLink></span></div>
              </div>
              <div className="stat">
                <h3>Swell</h3>
                <p className="stat-sub">Typical wave height, in feet</p>
                <div className="stat-row"><strong>2–5<small>ft</small></strong><span>Soft rollers inside the bay, punchier reef a tuk-tuk away. <PageLink href="/spots">Read more<span className="sr-only"> about south coast surf spots</span></PageLink></span></div>
              </div>
              <div className="stat">
                <h3>Coaching</h3>
                <p className="stat-sub">Surfers per instructor</p>
                <div className="stat-row"><strong>3<small>:1</small></strong><span>Small groups, so your coach actually sees your waves. <PageLink href="/packages">Read more<span className="sr-only"> about surf coaching packages</span></PageLink></span></div>
              </div>
            </div>
          </div>
        </section>
      
        {/* 3 · SALTWATER */}
        <section className="salt" id="saltwater">
          <h2 className="mega red rough wide">Saltwater</h2>
          <div className="tri">
            <div className="col-l">
              <figure className="print">
                <svg viewBox="0 0 400 250" role="img" aria-label="Linocut of a sunset over a rolling wave"><use href="#linocut" /></svg>
                <figcaption className="script">Dawn patrol, most mornings</figcaption>
              </figure>
            </div>
            <div className="col-c"></div>
            <div className="col-r prose">
              <p className="lead">Mornings are glassy, afternoons are for hammocks, and the second session catches the gold light. You paddle out a beginner on Monday and ride green waves by Friday.</p>
              <h3>A day at camp</h3>
              <ul className="day">
                <li><b>06:00</b> Tea, bananas, wax up</li>
                <li><b>06:30</b> Coached session one</li>
                <li><b>09:00</b> Big Sri Lankan breakfast</li>
                <li><b>11:00</b> Video review and theory</li>
                <li><b>13:00</b> Rice and curry, then nothing at all</li>
                <li><b>16:00</b> Sunset session</li>
                <li><b>19:30</b> Dinner at the long table</li>
              </ul>
              <p>Never stood on a board? Good. About half our guests arrive that way. Already surfing? We will take you to the reefs at Midigama and get you working on turns.</p>
              <p className="more"><PageLink className="btn btn-black" href="/camp">Life at camp</PageLink></p>
            </div>
          </div>
        </section>
      
        {/* 4 · SPOTS */}
        <section className="spots" id="spots">
          <h2 className="sr-only">Surf spots</h2>
          <article className="splat s1">
            <svg viewBox="0 0 400 400" aria-hidden="true"><use href="#splat" /></svg>
            <div className="splat-txt">
              <h3>Weligama Bay</h3>
              <p>Sand bottom, soft rollers and room for everybody. Where first waves happen.</p>
            </div>
          </article>
          <article className="splat s2">
            <svg viewBox="0 0 400 400" aria-hidden="true"><use href="#splat" /></svg>
            <div className="splat-txt">
              <h3>Midigama</h3>
              <p>Lazy Left peels slow and long over the reef. Ten minutes by tuk-tuk.</p>
            </div>
          </article>
          <article className="splat s3">
            <svg viewBox="0 0 400 400" aria-hidden="true"><use href="#splat" /></svg>
            <div className="splat-txt">
              <h3>Mirissa</h3>
              <p>A right-hand reef tucked under the headland. Faster, hollower, and best on a mid tide with a coach who knows the channel.</p>
            </div>
          </article>
          <PageLink className="btn btn-black spots-more" href="/spots">All the breaks</PageLink>
          <svg className="coconut" id="coconut" viewBox="0 0 300 380" aria-hidden="true"><use href="#coconut" /></svg>
        </section>
      
        {/* 5 · QUIVER */}
        <section className="quiver" id="quiver">
          <p className="script">Pick your stick:</p>
          <h2 className="display rough">The Quiver</h2>
          <ul className="lineup">
            <li><svg style={{ "--h": ".86" }} viewBox="0 0 220 600"><use href="#foamie" /></svg><b>Foamie</b><span>8'0 · first waves</span></li>
            <li><svg style={{ "--h": ".8" }} viewBox="0 0 200 600"><use href="#minimal" /></svg><b>Mini-mal</b><span>7'6 · finding trim</span></li>
            <li className="slot-li"><div className="slot" id="slot"><svg viewBox="0 0 220 640"><use href="#board" /></svg></div><b>Longboard</b><span>9'2 · cross-stepping</span></li>
            <li><svg style={{ "--h": ".6" }} viewBox="0 0 220 480"><use href="#fish" /></svg><b>Fish</b><span>5'10 · small-day fun</span></li>
            <li><svg style={{ "--h": ".68" }} viewBox="0 0 180 560"><use href="#shortboard" /></svg><b>Shortboard</b><span>6'1 · turns</span></li>
          </ul>
          <p className="quiver-note">Board hire is included in every package. Swap as often as you like.</p>
        </section>
      
        {/* 6 · PACKAGES */}
        <section className="packages" id="packages">
          <p className="script">Season: November to April</p>
          <h2 className="display rough">Stay a while</h2>
          <div className="pack-grid">
            <article className="spec pack">
              <h3>The Dip</h3>
              <p className="stat-sub">3 nights · 4 sessions</p>
              <strong className="price">$290</strong>
              <ul>
                <li>Shared room, breakfast daily</li>
                <li>Four coached surf sessions</li>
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
                <li>Shared or private room, breakfast and dinner</li>
                <li>Ten coached sessions with video review</li>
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
                <li>Two reef trips and a whale-watching morning</li>
                <li>Yoga three evenings a week</li>
              </ul>
              <a className="btn btn-black" href={BASE + "/book?package=salty"} target="_blank" rel="noopener">Book two weeks</a>
            </article>
          </div>
        </section>
      
        {/* 7 · CONTACT */}
        <section className="book">
          <p className="script">Your board is waxed.</p>
          <h2 className="mega red rough wide">Paddle out</h2>
          <p className="book-copy">Tell us your dates and how much you have surfed. We reply within a day, usually between sessions.</p>
          <div className="book-actions">
            <PageLink className="btn btn-black" href="/contact">Get in touch</PageLink>
            <PageLink className="btn btn-red" href="/packages">See packages</PageLink>
          </div>
        </section>
      </main>
    </>
  );
}
