import { portfolioSlug, projectPath, workProjects } from '../data/workProjects';
import './SelectedWork.css';

const base = import.meta.env.BASE_URL;
const workUrl = `${base}${portfolioSlug}/`;
const actionStyle = 'work-action rounded-full bg-accent px-6 py-3 text-sm font-bold text-on-accent transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-main';

function coverUrl({ slug }) {
  return `${base}work/${slug}.webp`;
}

export function WorkIndex() {
  return (
    <main className="work-page">
      <header className="page-hero">
        <div className="work-wrap">
          <p className="hero-kicker">Selected work</p>
          <h1 className="font-display hero-title">Mark <span className="text-accent-text">Made.</span></h1>
          {/* <p className="work-cover-note">Project covers are illustrative.</p> */}
        </div>
      </header>
      <div className="work-wrap work-grid">
        {workProjects.map(project => {
          const titleId = `work-card-${project.slug}`;
          const date = project.date && !project.date.startsWith('[') ? project.date : 'Date TBD';
          return (
            <article key={project.slug}>
              <a className="work-card" href={`${base}${projectPath(project.slug)}/`} aria-labelledby={titleId}>
                <div className="work-card-cover" data-cover-position={project.coverPosition}>
                  <img src={coverUrl(project)} alt="" width="1086" height="1448" loading="lazy" decoding="async" />
                  <span className="work-card-arrow" aria-hidden="true">↗</span>
                </div>
                <div className="work-card-copy">
                  <h2 id={titleId}>{project.client}</h2>
                  <span>{date}</span>
                  <p>{project.industry}</p>
                </div>
              </a>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function DetailField({ label, children }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}

export function ProjectStudy({ project }) {
  const next = workProjects[(workProjects.indexOf(project) + 1) % workProjects.length];
  return (
    <main className="work-page project-page">
      <article>
        <header className="page-hero project-hero">
          <div className="work-wrap">
            <a className="project-back" href={workUrl}><span aria-hidden="true">←</span> All work</a>
            <p className="hero-kicker">{project.client}</p>
            <h1 className="font-display hero-title">{project.title}</h1>
            <div className="hero-copy project-intro">
              {project.intro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </header>
        <div className="work-wrap">
          <figure className="project-cover">
            <img src={coverUrl(project)} alt="" width="1086" height="1448" fetchPriority="high" decoding="async" />
            <figcaption className="work-cover-note">Illustrative cover</figcaption>
          </figure>

          <dl className="project-facts">
            <DetailField label="Client">{project.client}</DetailField>
            <DetailField label="Industry">{project.industry}</DetailField>
            <DetailField label="Services">
              <ul>{project.services.map(service => <li key={service}>{service}</li>)}</ul>
            </DetailField>
            <DetailField label="Date">{project.date && !project.date.startsWith('[') ? project.date : 'To be confirmed'}</DetailField>
            {project.detail && (
              <DetailField label={project.detail.label}>
                {project.detail.value.startsWith('[') ? 'To be confirmed' : project.detail.value}
              </DetailField>
            )}
          </dl>

          {project.chapters.map(chapter => (
            <section key={chapter.title} className="project-chapter">
              <p className="work-kicker">{chapter.label}</p>
              <h2 className="project-section-title font-display">{chapter.title}</h2>
              <div className="project-prose">
                {chapter.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}

          <section className="project-outcome">
            <h2 className="project-section-title font-display">{project.outcome.title}</h2>
            {project.outcome.metrics ? (
              <dl className="project-metrics">
                {project.outcome.metrics.map(({ value, label }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value.startsWith('[') ? 'To be confirmed' : value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="project-prose">
                {project.outcome.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            )}
          </section>
          <p className="project-closing">{project.closing}</p>
        </div>
      </article>
      <nav className="work-wrap project-navigation" aria-label="More work">
        <a className={actionStyle} href={workUrl}><span aria-hidden="true">←</span> All work</a>
        <a className={actionStyle} href={`${base}${projectPath(next.slug)}/`} aria-label={`Next project: ${next.client}`}>
          Next project <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </main>
  );
}
