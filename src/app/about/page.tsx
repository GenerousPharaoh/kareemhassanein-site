import Link from 'next/link';
import { DisplayTitle } from '@/components/ui/DisplayTitle';
import { Disclosure } from '@/components/ui/Disclosure';
import { CaseChips } from '@/components/pages/CaseChips';
import { CloseBand } from '@/components/pages/CloseBand';
import { Process } from '@/components/pages/Process';
import { enter } from '@/components/pages/enter';
import { ProfileData } from '@/components/site/StructuredData';
import { pageMeta } from '@/lib/meta';
import styles from './page.module.css';

export const metadata = pageMeta({
  title: 'About my web design and marketing work',
  description:
    'I’m Kareem Hassanein, a web designer and digital marketer in Burlington, Ontario. I’ve worked in healthcare for 13 years, across different roles.',
  path: '/about',
});

const FACTS = [
  { term: 'Experience', lines: ['13 years in healthcare', 'Across different roles'] },
  { term: 'Education', lines: ['MSc Physiotherapy, Robert Gordon University', 'BSc Kinesiology, McMaster University'] },
  { term: 'Based in', lines: ['Burlington, Ontario'] },
];

const PROCESS = [
  {
    name: 'Planning',
    text: 'I ask what you’d like people to do and what happens today. That might mean watching someone use your store or checking a lead report against your inbox. I give you a short list of priorities and a fixed price for each.',
  },
  {
    name: 'Design',
    text: 'I show you different layout directions, then build a working preview of the one you prefer. You can open it yourself and tell me what feels awkward or what is missing.',
    link: { href: '/ai', label: 'How I use AI' },
  },
  {
    name: 'Revisions',
    text: 'As you try the preview, you tell me what to adjust, clarify or reorder. I update the live preview and test the flow end to end on a phone and a computer before launch.',
  },
  {
    name: 'After launch',
    text: 'Once the work is live, I verify that enquiries, bookings or sales are counted properly. When I manage your site or campaigns, I report where results come from and what to improve next.',
  },
];

const QUESTIONS = [
  {
    q: 'Can I start with an idea?',
    a: 'Yes. For a website, I like to see the work, photographs or products you want people to remember. For an app, I’ll ask you to show me how you do the job today. That gives me enough to suggest what to try first.',
    cases: ['travel-journal', 'folio'],
  },
  {
    q: 'How do you find the cause of a problem?',
    a: 'Tax Relief Counsel asked about its website. The larger problem was in the ad account, where most of the reported conversions were clicks on the consultation button. At PhysioMax, bookings had never reached Analytics, and the gap was inside the booking system, not the website.',
    cases: ['tax-relief-counsel', 'physiomax'],
  },
  {
    q: 'How do you make changes to a live site?',
    a: 'For Techniques Combat, I worked on a copy of the owner’s Shopify theme. The owner could preview the updates while the existing store stayed open.',
    cases: ['techniques-combat'],
  },
  {
    q: 'Will I have to manage you?',
    a: 'No. You choose between rendered designs instead of imagining them, and you get a short update every week until handover. Endorphins’ owner and agency got one briefing and every account stayed in the clinic’s name.',
    cases: ['endorphins', 'tax-relief-counsel'],
  },
];

export default function AboutPage() {
  return (
    <>
      <ProfileData path="/about" />
      <div className={`paper ${styles.opening}`} data-theme="light">
      <section className={`container ${styles.hero}`} aria-labelledby="about-title">
        <div className={styles.heroCopy}>
          <p className="t-label" data-enter style={enter(0)}>
            About
          </p>
          <DisplayTitle id="about-title" className={`t-h1 ${styles.title}`}>
            <span className={styles.titleLine}>Kareem</span>{' '}
            <span className={styles.titleLine}>Hassanein</span>
          </DisplayTitle>
          <p className={`t-lede ${styles.lede}`} data-enter style={enter(2)}>
            I design and build websites and apps, and manage <Link href="/services#search-and-ads">search and advertising</Link> for businesses across Canada and the US. You work directly with me.
          </p>
        </div>
        <dl className={styles.facts}>
          {FACTS.map((f) => (
            <div key={f.term} className={styles.fact}>
              <dt className="t-label">{f.term}</dt>
              {f.lines.map((line, i) => (
                <dd key={line} className={i === 0 ? styles.factMain : styles.factSub}>
                  {line}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </section>
      </div>

      <section className={`container ${styles.whySection}`} aria-labelledby="why-title">
        <div className={styles.why}>
          <div className={styles.whyHead} data-reveal>
            <p className="t-label">What I learned in healthcare</p>
            <h2 id="why-title" className={`t-h2 ${styles.whyTitle}`}>
              Where to spend the ad budget
            </h2>
          </div>
          <div className={styles.whyBody} data-reveal>
            <p>
              I’ve had to find new patients and make room for them in my own schedule. At <Link href="/work/endorphins#case-shipped">Endorphins</Link>, the massage ads were bringing in patients, but there were few appointments left to offer. I shifted part of the budget to physiotherapy, where there were openings.
            </p>
            <p>
              I ask the same question when I work with another business. If more people get in touch tomorrow, which orders or enquiries would you most like to take on?
            </p>
            <p className={styles.whyAside}>
              I also volunteer as a mentor for Lab2Market Validate at McMaster University,
              supporting Canadian researchers who are taking health innovations to market.
            </p>
          </div>
        </div>
      </section>

      <Process topics={PROCESS} />

      <section className={`section sheet-up ${styles.hireBand}`} aria-labelledby="hire-title">
        <div className={`container ${styles.hire}`}>
        <div className={styles.hireHead} data-reveal>
          <h2 id="hire-title" className="t-h2">
            Why owners hire me
          </h2>
        </div>
        <div className={styles.rows}>
          {QUESTIONS.map((item) => (
            <Disclosure key={item.q} title={item.q}>
              <div className={styles.answer}>
                <p>{item.a}</p>
                <CaseChips slugs={item.cases} label={`Cases for: ${item.q}`} />
              </div>
            </Disclosure>
          ))}
        </div>
        </div>
      </section>

      <CloseBand line="Tell me about your business and what you want to build or improve." track="about-close" />
    </>
  );
}
