import PathBoard from '@/components/PathBoard';
import PageLink from '@/components/PageLink';
import JsonLd from '@/components/JsonLd';
import { pageMeta } from '@/lib/meta';
import ld from '@/data/spots.ld.json';
import meta from '@/data/spots.meta.json';

export const metadata = pageMeta(meta);

export default function SpotsPage() {
  return (
    <>
      <JsonLd data={ld} />
      <main>
        {/* board that rides a curved path down the page as you scroll */}
        <PathBoard route="spots" />
        <section className="page-hero">
          <p className="script">Six waves within an hour of camp</p>
          <h1 className="mega red rough">The Breaks</h1>
          <p className="intro">The south coast packs sand-bottom beach breaks and coral reefs into one short stretch of road. We check the charts each evening and pick the wave that suits your level and the tide.</p>
        </section>
      
        <section className="band over-board">
          <ol className="spot-list">
            <li className="spot-row">
              <span className="num rough">01</span>
              <div>
                <h2 className="display rough">Weligama Bay</h2>
                <p>Our home break, and one of the kindest places anywhere to learn. A wide sandy bay where the swell arrives slow and crumbly, with long whitewater for first pop-ups and gentle green waves further out.</p>
              </div>
              <dl className="facts">
                <dt>Level</dt><dd>Beginner</dd>
                <dt>Bottom</dt><dd>Sand</dd>
                <dt>Wave</dt><dd>Beach break, lefts and rights</dd>
                <dt>From camp</dt><dd>Two minutes on foot</dd>
              </dl>
            </li>
            <li className="spot-row">
              <span className="num rough">02</span>
              <div>
                <h2 className="display rough">Lazy Left</h2>
                <p>Midigama's mellow left-hander. It peels slowly over a deep reef and gives you time to think, which makes it the classic step up from the bay and a favourite with longboarders.</p>
              </div>
              <dl className="facts">
                <dt>Level</dt><dd>Improver to intermediate</dd>
                <dt>Bottom</dt><dd>Reef</dd>
                <dt>Wave</dt><dd>Long, soft left</dd>
                <dt>From camp</dt><dd>About ten minutes by tuk-tuk</dd>
              </dl>
            </li>
            <li className="spot-row">
              <span className="num rough">03</span>
              <div>
                <h2 className="display rough">Coconuts</h2>
                <p>A right-hander at the eastern end of Midigama, reached by a path through the palms. It has more push than Lazy Left and rewards a clean bottom turn.</p>
              </div>
              <dl className="facts">
                <dt>Level</dt><dd>Intermediate</dd>
                <dt>Bottom</dt><dd>Reef</dd>
                <dt>Wave</dt><dd>Right-hand reef break</dd>
                <dt>From camp</dt><dd>About ten minutes by tuk-tuk</dd>
              </dl>
            </li>
            <li className="spot-row">
              <span className="num rough">04</span>
              <div>
                <h2 className="display rough">Kabalana</h2>
                <p>Known as The Rock. An A-frame peak that breaks off a reef outcrop and picks up more swell than anywhere nearby. When the bay is flat, there is usually a wave here.</p>
              </div>
              <dl className="facts">
                <dt>Level</dt><dd>Intermediate to advanced</dd>
                <dt>Bottom</dt><dd>Reef</dd>
                <dt>Wave</dt><dd>A-frame, left and right</dd>
                <dt>From camp</dt><dd>About twenty minutes by tuk-tuk</dd>
              </dl>
            </li>
            <li className="spot-row">
              <span className="num rough">05</span>
              <div>
                <h2 className="display rough">Mirissa</h2>
                <p>A right-hand reef tucked under the headland at the western end of the beach. Faster and hollower than the bay, and best with a coach who knows where the channel is.</p>
              </div>
              <dl className="facts">
                <dt>Level</dt><dd>Intermediate</dd>
                <dt>Bottom</dt><dd>Reef</dd>
                <dt>Wave</dt><dd>Right-hand reef point</dd>
                <dt>From camp</dt><dd>About fifteen minutes by tuk-tuk</dd>
              </dl>
            </li>
            <li className="spot-row">
              <span className="num rough">06</span>
              <div>
                <h2 className="display rough">Hiriketiya</h2>
                <p>A horseshoe bay further east, ringed with jungle. Soft waves in the middle for beginners and a left point along the rocks for everybody else. This is our day-trip wave.</p>
              </div>
              <dl className="facts">
                <dt>Level</dt><dd>All levels</dd>
                <dt>Bottom</dt><dd>Sand and reef</dd>
                <dt>Wave</dt><dd>Beach break and left point</dd>
                <dt>From camp</dt><dd>About an hour by van</dd>
              </dl>
            </li>
          </ol>
        </section>
      
        <section className="band over-board split">
          <div className="copy">
            <p className="script">When to come</p>
            <h2 className="display rough">The season</h2>
            <p>Sri Lanka has two surf coasts and they take turns. From November to April the south coast gets clean swell, light offshore mornings and dry weather. That is when the camp is open.</p>
            <p>From May to October the monsoon swings round and the east coast around Arugam Bay comes alive. If your dates fall then, write to us anyway and we will point you in the right direction.</p>
          </div>
          <div className="spec">
            <div className="stat">
              <h3>South coast</h3>
              <p className="stat-sub">Weligama, Midigama, Mirissa</p>
              <div className="stat-row wide-num"><strong>Nov–Apr</strong><span>Our season. Dry, glassy mornings.</span></div>
            </div>
            <div className="stat">
              <h3>East coast</h3>
              <p className="stat-sub">Arugam Bay and around</p>
              <div className="stat-row wide-num"><strong>May–Oct</strong><span>Camp closed. The points out east are working.</span></div>
            </div>
            <div className="stat">
              <h3>Water</h3>
              <p className="stat-sub">Temperature, all year</p>
              <div className="stat-row wide-num"><strong>28<small>°C</small></strong><span>No wetsuit. Bring reef-safe sunscreen.</span></div>
            </div>
          </div>
        </section>
      
        <section className="book">
          <p className="script">Not sure which wave is yours?</p>
          <h2 className="mega red rough wide">Ask a coach</h2>
          <div className="book-actions">
            <PageLink className="btn btn-black" href="/contact">Get in touch</PageLink>
            <PageLink className="btn btn-red" href="/packages">See packages</PageLink>
          </div>
        </section>
      </main>
    </>
  );
}
