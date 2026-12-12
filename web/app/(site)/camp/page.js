import PathBoard from '@/components/PathBoard';
import PageLink from '@/components/PageLink';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/meta';
import ld from '@/data/camp.ld.json';
import meta from '@/data/camp.meta.json';

export const metadata = pageMeta(meta);

export default function CampPage() {
  return (
    <>
      <JsonLd data={ld} />
      <main>
        {/* board that rides a curved path down the page as you scroll */}
        <PathBoard route="camp" flip />
        <section className="page-hero">
          <p className="script">Two minutes from the sand</p>
          <h1 className="mega red rough">The Camp</h1>
          <p className="intro">A small house under the palms in Weligama, built around two surf sessions, three good meals and one long table.</p>
          <svg className="hero-obj obj-coconut" viewBox="0 0 300 380" aria-hidden="true"><use href="#coconut" /></svg>
        </section>
      
        <section className="band over-board split">
          <figure className="print wide-print">
            <svg viewBox="0 0 400 250" role="img" aria-label="Linocut of a sunset over a rolling wave"><use href="#linocut" /></svg>
            <figcaption className="script">The view from the gate, more or less</figcaption>
          </figure>
          <div className="copy">
            <p className="script">How it works</p>
            <h2 className="display rough">Slow mornings,<br />long table</h2>
            <p>We keep the camp small on purpose. A dozen guests, a handful of coaches, and a kitchen that cooks one thing well each night. You surf at dawn while the bay is glassy, eat like you earned it, sleep through the heat, and paddle out again when the light turns gold.</p>
            <p>Nobody is rushed and nobody is left on the beach. If you want a rest day, the hammocks face west.</p>
          </div>
        </section>
      
        <section className="band over-board">
          <div className="section-head">
            <p className="script">Where you sleep</p>
            <h2 className="display rough">The rooms</h2>
          </div>
          <div className="pack-grid">
            <article className="spec pack">
              <h3>Shared Room</h3>
              <p className="stat-sub">Four beds · shared bathroom</p>
              <ul>
                <li>Proper mattresses and mosquito nets</li>
                <li>Ceiling fan and sea breeze</li>
                <li>A locker for each guest</li>
              </ul>
            </article>
            <article className="spec pack featured">
              <h3>Private Double</h3>
              <p className="stat-sub">One or two guests · own bathroom</p>
              <ul>
                <li>Air conditioning</li>
                <li>Hot-water shower</li>
                <li>A small veranda facing the garden</li>
              </ul>
            </article>
            <article className="spec pack">
              <h3>Garden Cabana</h3>
              <p className="stat-sub">Two guests · set apart from the house</p>
              <ul>
                <li>Outdoor shower under the palms</li>
                <li>Air conditioning</li>
                <li>The quietest bed in camp</li>
              </ul>
            </article>
          </div>
        </section>
      
        <section className="band over-board split">
          <div className="copy">
            <p className="script">Every day, more or less</p>
            <h2 className="display rough">A day at camp</h2>
            <ul className="day">
              <li><b>06:00</b> Tea, bananas, wax up</li>
              <li><b>06:30</b> Coached session one</li>
              <li><b>09:00</b> Big Sri Lankan breakfast</li>
              <li><b>11:00</b> Video review and theory</li>
              <li><b>13:00</b> Rice and curry, then nothing at all</li>
              <li><b>16:00</b> Sunset session</li>
              <li><b>19:30</b> Dinner at the long table</li>
            </ul>
          </div>
          <div className="spec">
            <div className="stat">
              <h3>Coaching</h3>
              <p className="stat-sub">Surfers per instructor</p>
              <div className="stat-row"><strong>3<small>:1</small></strong><span>Small groups in the water, sorted by level and not by booking date.</span></div>
            </div>
            <div className="stat">
              <h3>Video</h3>
              <p className="stat-sub">Review sessions each week</p>
              <div className="stat-row"><strong>5<small>×</small></strong><span>We film your waves, then go through them together in the shade.</span></div>
            </div>
            <div className="stat">
              <h3>Sessions</h3>
              <p className="stat-sub">In the water, per day</p>
              <div className="stat-row"><strong>2<small>×</small></strong><span>Dawn and sunset, when the wind is down and the bay is quiet.</span></div>
            </div>
          </div>
        </section>
      
        <section className="band over-board food">
          <h2 className="mega mid red rough">Rice &amp; Curry</h2>
          <div className="split start">
            <p className="lead">Lunch is the main event. Rice, dhal, three or four vegetable curries, coconut sambol, and fish when the boats come in. It is cooked in the house kitchen every day and eaten with your hands if you want to do it properly.</p>
            <div className="copy">
              <p>Breakfast is string hoppers, egg hoppers, fruit and a lot of tea. Dinner is lighter and changes with what the market had. Vegetarian and vegan plates are the easy option here, not the awkward one. Tell us about allergies when you write and the kitchen will plan around them.</p>
              <p>King coconuts are cut to order, all day.</p>
            </div>
          </div>
        </section>
      
        <section className="book">
          <p className="script">Sound like your kind of week?</p>
          <h2 className="mega red rough wide">Come stay</h2>
          <div className="book-actions">
            <PageLink className="btn btn-black" href="/packages">See packages</PageLink>
            <PageLink className="btn btn-red" href="/contact">Get in touch</PageLink>
          </div>
        </section>
      </main>
    </>
  );
}
