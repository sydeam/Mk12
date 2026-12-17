import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { FOUNDERS } from '../data/markTwelveData';
import FounderInstagramLink from './FounderInstagramLink';
import WavingHand from './WavingHand';
import './WhoWeAre.css';

// A photo in src/assets/people/ with a matching ID is included by Vite.
const photoFiles = import.meta.glob('../assets/people/*.{jpg,jpeg,png,webp,avif}', {
  eager: true, query: '?url', import: 'default',
});
const photos = Object.fromEntries(Object.entries(photoFiles).map(([path, url]) => [
  path.split('/').pop().replace(/\.[^.]+$/, ''), url,
]));

const founders = [
  { id: 'founder-01', ...FOUNDERS.founder, role: 'Founder'},
  { id: 'founder-02', ...FOUNDERS.coFounder, role: 'Co-founder'},
];

const team = [
  { id: 'team-lead', name: 'Vamshi', role: 'Team Lead', line: 'Makes sure our chaos has a deadline.' },
  { id: 'photography-01', name: 'Rajesh', role: 'Director of Photography', line: 'Sees a frame in absolutely everything.' },
  { id: 'photography-02', name: 'Hari', role: 'Director of Photography', line: 'Because good lighting is non-negotiable.' },
  { id: 'editor-01', name: 'Shiva', role: 'Video Editor', line: 'Makes hours of footage worth 30 seconds.' },
  { id: 'editor-02', name: 'Lokesh', role: 'Video Editor', line: 'Knows that “one last change” is never the last.' },
  { id: 'content-writer', name: 'Srujan', role: 'Content Writer', line: 'Gets paid to overthink every word.' },
  // { id: 'performance-marketer', name: 'Rajesh', role: 'Performance Marketer', line: 'Likes numbers. Especially when they go up.' },
  { id: 'social-media-manager', name: 'Manikanta', role: 'Social Media Manager', line: 'Keeps the feed moving when the algorithm changes its mind.' },
  { id: 'website-developer', name: 'Ayman', role: 'Website Developer', line: 'Makes it work on the phone you forgot to test.' },
  // { id: 'venkatesh', name: 'Venkatesh', role: 'Creative Explorer (Intern)', line: 'Trying a bit of everything. Finding his thing.' },
];

const principles = [
  ["Good ideas don't need designations.", "The intern could have a better idea than the founder. And we'd rather use the better idea."],
  ["Pretty isn't enough.", "If it looks great but does nothing for your business, we're not done yet."],
  ["We won't agree with you on everything.", "You're paying us for our expertise, not our ability to nod."],
  ['Your money needs a purpose.', "We'd rather tell you not to spend than make you spend on something you don't need."],
  ["We don't do things just because everyone else is doing them.", "Your business isn't a copy of someone else's. Why should your marketing be?"],
];

const nextPages = [
  { label: 'What We Do', heading: 'WE WEAR A LOT OF HATS.', line: 'Find out which ones your business needs.', cta: 'Explore Our Services', slug: 'what-we-do' },
  { label: "What We've Made", heading: 'MARK MADE.', line: "Here's what happens when clients say yes to our ideas.", cta: 'See Our Work', slug: 'what-weve-made' },
  { label: 'Say Hello', heading: 'YOUR TURN.', line: "We've told you about us. Tell us about you.", cta: 'Say Hello' },
];

const titleStyle = 'font-display about-title';
const primaryAction = 'about-action rounded-full bg-accent text-on-accent hover:bg-accent/90';
const studioPhoto = `${import.meta.env.BASE_URL}about/studio.webp`;
const portraitPlaceholder = `${import.meta.env.BASE_URL}about/portrait-placeholder.webp`;

function AboutHero() {
  return (
    <section className="page-hero" aria-labelledby="about-title">
      <div className="about-wrap">
        <p className="hero-kicker">A little about us.</p>
        <h1 id="about-title" className="font-display hero-title">Who Let Us <span className="text-accent-text">Do This?</span></h1>
        <div className="hero-copy mx-auto max-w-2xl space-y-3 text-balance text-muted">
          <p className="font-bold text-fg">Well, nobody. We just decided to.</p>
          <p>A bunch of people who take creativity personally, your business seriously and themselves a little less seriously.</p>
          <p>We're Mark twelve, a creative and digital marketing agency based in Hyderabad.</p>
        </div>
        <a href="#founders" className={`${primaryAction} mt-7`}>Get to Know Us <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
}

function PeopleGrid({ people, featured = false }) {
  const grid = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      Array.from(grid.current.children).forEach((tile, index) => {
        const portrait = tile.querySelector('.about-portrait');
        const image = portrait.querySelector('img');
        const shutters = portrait.querySelectorAll('i');
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: tile, start: 'top 94%', once: true },
          defaults: { ease: 'power3.out' },
          delay: (index % (featured ? 2 : 4)) * 0.065,
        });
        timeline
          .from(portrait, { y: 22, rotation: (index % 2 ? 1 : -1) * (featured ? 2 : 1), duration: .85 }, 0)
          .from(image, { scale: 1.13, duration: 1.05 }, 0)
          .fromTo(shutters, { scaleX: 1, scaleY: 1 }, {
            ...(featured ? { scaleX: 0 } : { scaleY: 0 }),
            duration: .72, ease: 'power3.inOut', stagger: .045,
          }, .03);
      });
    }, grid);
    return () => media.revert();
  }, [featured]);
  return (
    <ul ref={grid} className={`about-people ${featured ? 'about-founders' : 'about-team'}`}>
      {people.map(person => (
        <PersonTile key={person.id} person={person} featured={featured} />
      ))}
    </ul>
  );
}

function PersonTile({ person, featured }) {
  const { id, role, name, instagram, line } = person;
  const [failedPhoto, setFailedPhoto] = useState(null);
  const portrait = photos[id];
  const hasPortrait = portrait && failedPhoto !== portrait;
  const src = hasPortrait ? portrait : (featured ? studioPhoto : portraitPlaceholder);
  return (
    <li className="about-person">
      <div className="about-portrait">
        <div className={`about-portrait-crop ${featured && !hasPortrait ? 'about-director-chair' : ''}`}>
          <img src={src} alt="" loading="lazy" decoding="async" onError={src === portrait ? () => setFailedPhoto(src) : undefined} />
        </div>
        <div className="about-shutters" aria-hidden="true"><i /><i /><i /></div>
      </div>
      <div className="about-person-caption">
        <p className="font-mono-meta text-xs text-accent-text">{featured ? role : name || '[Name]'}</p>
        <h3>{featured ? name : role}</h3>
        {instagram && <FounderInstagramLink {...instagram} />}
        {line && <p className="mt-2 text-sm leading-relaxed text-muted">{line}</p>}
      </div>
    </li>
  );
}

function Founders() {
  return (
    <section id="founders" tabIndex={-1} className="about-block about-founders-section" aria-labelledby="founders-title">
      <p className="about-kicker">Meet the Founders</p>
      <h2 id="founders-title" className={titleStyle}>TWO PEOPLE. TOO MANY IDEAS.</h2>
      <p className="about-body mt-4">
        The two responsible for everything you've seen so far. <strong className="font-bold text-fg">The good stuff, especially.</strong>
      </p>
      <PeopleGrid people={founders} featured />
      {/* <div className="mt-7 text-center text-base font-medium sm:text-lg">
        <p>Do we always agree? No.</p>
        <p>Does that stop us from making good stuff? Also, no.</p>
      </div> */}
    </section>
  );
}

function Team() {
  return (
    <section className="about-block about-team-section" aria-labelledby="team-title">
      <p className="about-kicker">Meet the Team</p>
      <h2 id="team-title" className={titleStyle}>THESE PEOPLE MAKE US LOOK GOOD.</h2>
      <p className="mt-4 text-lg font-semibold">And they'll probably make your business <span className="text-accent-text">look good too</span>.</p>
      <p className="about-body mt-2">
        The creative minds behind the work, the ideas and the occasional office{' '}
        <span className="whitespace-nowrap">chaos. <span aria-hidden="true">😵‍💫</span></span>
      </p>
      <PeopleGrid people={team} />
      <p className="mt-8 text-center text-lg font-semibold tracking-tight sm:text-2xl">Different personalities. Different talents. <span className="text-accent-text">One Mark.</span></p>
    </section>
  );
}

export default function WhoWeAre({ onOpenSayHello }) {
  return (
    <main className="about-page">
      <AboutHero />
      <Founders />
      <Team />
      <section className="about-block" aria-labelledby="principles-title">
        <h2 id="principles-title" className={titleStyle}>A FEW THINGS WE DON'T COMPROMISE ON.</h2>
        <ol className="about-principles">
          {principles.map(([heading, detail], i) => (
            <li key={heading}>
              <span className="font-mono-meta text-sm text-accent-text">0{i + 1}.</span>
              <h3 className="text-lg font-bold leading-tight tracking-tight sm:text-2xl">{heading}</h3>
              <p className="text-sm leading-relaxed text-muted sm:text-base">{detail}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="about-block about-closing" aria-labelledby="about-contact-title">
        <h2 id="about-contact-title" className={titleStyle}>ENOUGH ABOUT US. <span className="text-accent-text">WHAT ABOUT YOU?</span></h2>
        <p className="about-body mt-4">Your business, your big plans, that one idea you've been sitting on. We'd love to hear about it.</p>
        <button type="button" onClick={onOpenSayHello} className={`${primaryAction} mt-6`}>Let's Talk About You <span aria-hidden="true">↗</span></button>
        <p className="mt-8 text-center font-mono-meta text-xs leading-relaxed text-muted">
          (P.S. You don't need a marketing brief to start a conversation. <span aria-hidden="true">😄</span>)
        </p>
        <nav aria-label="Explore Mark 12" className="about-next">
          <ul>
            {nextPages.map(({ label, heading, line, cta, slug }) => (
              <li key={label}>
                <div>
                  <p className="font-mono-meta text-xs text-accent-text">{label}</p>
                  <h3 className="font-display mt-2 text-base !leading-tight sm:text-lg">{heading}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted">{line}</p>
                {slug ? (
                  <a className="about-next-link" href={`${import.meta.env.BASE_URL}${slug}/`}>
                    {cta} <span className="text-accent-text" aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <button className="about-next-link" type="button" onClick={onOpenSayHello}>
                    {cta} <WavingHand /> <span className="text-accent-text" aria-hidden="true">↗</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </main>
  );
}
