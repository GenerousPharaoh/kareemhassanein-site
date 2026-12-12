import { FolioRanking } from './FolioRanking';
import s from './FolioStory.module.css';

export const folioSections = [
  { id: 'case-short', label: 'Claude API' },
  { id: 'case-learning', label: 'How Folio learns' },
];

// Illustrations of the same fictional posting as the gallery. No live model calls.
const examples = [
  {
    id: 'match',
    name: 'Job match',
    input: 'Job posting',
    excerpt: <>Plan shifts across <mark>two sites</mark> under a union agreement.</>,
    source: 'Resumé',
    evidence: <>Used weekly orders and packing times to schedule shifts at <mark>two warehouses</mark>.</>,
    output: <>Claude’s assessment <span>Fit 92 / 100</span></>,
    result: 'You planned shifts across two sites. Your resumé doesn’t say whether a union agreement applied.',
  },
  {
    id: 'edit',
    name: 'Resumé',
    input: 'Earlier suggestion',
    excerpt: 'Used weekly order volumes and the time it took to pack orders to plan staffing for shifts at each of the two warehouses.',
    source: 'Applicant’s feedback',
    evidence: <mark>Too long</mark>,
    output: 'Later suggestion',
    result: 'Scheduled shifts at two warehouses using order volumes and packing times.',
  },
  {
    id: 'letter',
    name: 'Cover letter',
    input: 'Confirmed experience',
    excerpt: 'Planned shifts at two warehouses using order volumes and packing times.',
    source: 'Letter check',
    evidence: 'Folio checks each paragraph’s sources against the facts cleared for this employer.',
    output: 'Draft excerpt',
    result: 'At Westmere Goods, I used weekly orders and packing times to work out how many people each warehouse needed on each shift.',
  },
];

function ApplicationExample() {
  return (
    <fieldset className={s.folder}>
      <legend className="sr-only">Claude API examples for a fictional job</legend>
      <div className={s.tabs}>
        {examples.map(({ id, name }, i) => (
          <label key={id}>
            <input type="radio" className="sr-only" name="folio-example" value={id}
              aria-controls={`folio-${id}`} defaultChecked={i === 0} />
            <span>{name}</span>
          </label>
        ))}
      </div>
      <div className={s.sheet}>
        <div className={s.role}>
          <span>Juneleaf Goods</span>
          <h3>Operations Planning Manager</h3>
        </div>
        <div className={s.examples}>
          {examples.map(({ id, input, excerpt, source, evidence, output, result }) => (
            <dl key={id} id={`folio-${id}`} className={s[id]}>
              <div><dt>{input}</dt><dd>{excerpt}</dd></div>
              <div><dt>{source}</dt><dd>{evidence}</dd></div>
              <div className={s.response}><dt>{output}</dt><dd>{result}</dd></div>
            </dl>
          ))}
        </div>
      </div>
    </fieldset>
  );
}

export function FolioStory() {
  return (
    <div className={`container ${s.story}`}>
      <section className={s.chapter} aria-labelledby="case-short">
        <div className={s.copy}>
          <h2 id="case-short">The Claude API</h2>
          <p>Each morning, Folio checks employers’ job boards. I connected it to Anthropic’s Claude API to compare new postings with the applicant’s confirmed work history.</p>
          <p>The API returns a structured assessment with a fit score, gaps and references to supporting facts. Folio checks those references and links each match to the original entries.</p>
          <p>Claude can also review the resumé and draft a cover letter for one qualifying role each morning. The applicant decides which edits to keep and whether to apply.</p>
        </div>
        <ApplicationExample />
      </section>
      <section className={s.chapter} aria-labelledby="case-learning">
        <div className={s.copy}>
          <h2 id="case-learning">How Folio learns</h2>
          <p>Claude’s fit score gives Folio a starting point. I built Folio to spot patterns in the jobs an applicant pursues or passes on. It can suggest moving similar roles up or down the shortlist, or hiding them.</p>
          <p>The applicant approves each rule. If they later pursue a job it pushed down or hid, Folio asks whether to keep it.</p>
          <p>Writing preferences carry over too. If the applicant marks an edit “Too long”, Folio passes that feedback to Claude on later reviews of that resumé and its tailored copies.</p>
        </div>
        <FolioRanking />
      </section>
    </div>
  );
}
