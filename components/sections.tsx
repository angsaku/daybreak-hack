import { Fragment } from "react";
import Landmarks from "./Landmarks";
import { Icon, Rise, Scramble, SectionHead, vars } from "./ui";
import {
  communityPartners, criteria, faqs, footerLinks, heroMeta, heroWords, judges, navLinks,
  stages, stats, timeline, tracks, typerLines,
} from "@/lib/content";

export function Nav() {
  return (
    <>
      <header className="nav" id="nav" data-zone="night">
        <a className="brand" href="#top" aria-label="Daybreak Hack, back to top">
          <Icon id="i-logo" />
          Daybreak
        </a>
        <ul className="nav-links">
          {navLinks.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
        </ul>
        <div className="clock" id="clock" title="Event clock: scroll to sunrise" aria-hidden="true">
          <svg viewBox="0 0 40 22">
            <path className="arc" d="M4 20 A16 16 0 0 1 36 20" />
            <circle className="body" id="clock-body" cx="4" cy="20" r="3.2" />
          </svg>
          <span id="clock-time">18:00</span>
        </div>
        <a className="btn btn-primary btn-sm magnet" href="#register">Register</a>
        <button className="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-panel" aria-label="Open menu">
          <Icon id="i-menu" />
        </button>
      </header>
      <nav className="nav-panel" id="nav-panel" data-zone="night" aria-label="Mobile">
        {navLinks.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        <a href="#register">Register your team</a>
      </nav>
    </>
  );
}

export function Hero() {
  return (
    <section className="hero" id="top" data-zone="night">
      <div className="sky" aria-hidden="true">
        <div className="aurora" id="aurora"><span className="a1" /><span className="a2" /><span className="a3" /></div>
        <div className="stars" />
        <div className="stars twinkle" />
      </div>

      <div className="container hero-inner" id="hero-inner">
        <h1 className="h1">
          {heroWords.map((w, i) => (
            <Fragment key={w}><span className="w"><span className="w-i" style={vars({ "--i": i })}>{w}</span></span>{" "}</Fragment>
          ))}
          <span className="w"><span className="w-i" style={vars({ "--i": heroWords.length })}><span className="grad">dawn.</span></span></span>
        </h1>
        <div className="hero-stagger">
          <p className="lead" style={vars({ "--i": 1 })}>
            Daybreak is a 12-hour hackathon for 400 builders. Doors open at 18:00, code freezes at 05:30, and you demo what you made as the sun comes up.
          </p>
        </div>
        <div className="hero-actions hero-stagger">
          <a className="btn btn-primary magnet" href="#register" style={vars({ "--i": 2 })}>Register your team <Icon id="i-arrow" /></a>
          <a className="btn btn-ghost" href="#tracks" style={vars({ "--i": 3 })}>See the tracks</a>
        </div>
        <dl className="hero-meta hero-stagger">
          {heroMeta.map((m, i) => (
            <div key={m.term} style={vars({ "--i": i + 4 })}><dt>{m.term}</dt><dd>{m.value}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Hook() {
  return (
    <section className="hook" data-zone="night" aria-label="Daybreak in numbers">
      <Landmarks />
      <div className="container">
        <div className="stats">
          {stats.map((s, i) => (
            <div className="stat reveal" key={i} style={vars({ "--d": i })}>
              <span className="stat-num" data-count={s.count} data-prefix={s.prefix} data-suffix={s.suffix}>
                {(s.prefix ?? "") + s.count + (s.suffix ?? "")}
              </span>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Stages() {
  return (
    <section className="stages-section" id="stages" data-zone="night">
      <div className="container">
        <SectionHead
          eyebrow="Six stages"
          title="From sign-up to Demo Day in six stages."
          lead="Daybreak is open to students and working professionals. Every registration is reviewed, the best decks earn one of 30 places for the night, and the finals happen on Demo Day."
        />
        <ol className="stages" id="stages-list">
          {stages.map((s, i) => (
            <li
              key={s.title}
              className={`stage${s.key ? " stage-key" : ""} reveal`}
              style={vars({ "--d": i, "--c": s.colour, "--nc": s.nodeColour })}
              data-start={s.start}
              data-end={s.end}
            >
              <span className="stage-node mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <p className="stage-date mono">{s.date}</p>
              <h3 className="stage-title">{s.title}</h3>
              <p className="stage-text">
                {s.link ? <>{s.link.before}<a className="link" href={s.link.href}>{s.link.label}</a>{s.link.after}</> : s.text}
              </p>
              <span className="stage-status mono" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Tracks() {
  return (
    <section className="tracks" id="tracks" data-zone="night">
      <div className="container">
        <SectionHead
          eyebrow="Tracks"
          title="Pick a problem worth losing sleep over."
          lead="Every team picks one track when they register. Mentors for each track stay up with you all night."
        />
        <div className="bento">
          {tracks.map((t, i) => (
            <article key={t.cls} className={`card spot ${t.cls} reveal`} style={vars({ "--d": i })}>
              <div className="card-icon"><Icon id={t.icon} /></div>
              <h3 className="h3">{t.title}</h3>
              <p>{t.text}</p>
              {t.terminal && (
                <>
                  <div className="terminal" aria-hidden="true">
                    <div className="dots"><i /><i /><i /></div>
                    <div id="typer" data-lines={JSON.stringify(typerLines)} />
                  </div>
                  <p className="sr-only">Example terminal output: an agent runs, drafts a plan, passes tests and deploys.</p>
                </>
              )}
              {t.tags && (
                <div className="track-tags">{t.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Prizes() {
  return (
    <section className="prizes" id="prizes" data-zone="night">
      <div className="container">
        <SectionHead
          eyebrow="Prizes"
          title="$50,000 for the teams who ship."
          lead="A working demo is the only entry requirement for judging. Pitch decks are optional and won't win on their own."
        />
        <div className="prize-grid">
          <article className="card spot prize-main reveal" style={vars({ "--d": 0 })}>
            <div><span className="tag tag-dot">Grand prize</span></div>
            <div>
              <div className="prize-amount"><small>$</small>20,000</div>
              <p style={{ marginTop: 14, maxWidth: "40ch" }}>
                For the best project across all tracks, plus six months of mentoring and a demo slot at the closing showcase.
              </p>
            </div>
          </article>
          <div className="prize-side">
            <article className="card spot reveal" style={vars({ "--d": 1 })}>
              <div className="prize-row"><h3 className="h3">Track winners</h3><strong>5 × $5k</strong></div>
              <p style={{ marginTop: 8 }}>One winner in each of the five tracks.</p>
            </article>
            <article className="card spot reveal" style={vars({ "--d": 2 })}>
              <div className="prize-row"><h3 className="h3">People&apos;s choice</h3><strong>$5k</strong></div>
              <p style={{ marginTop: 8 }}>Voted by everyone still awake at 06:00.</p>
              <div className="perks"><span className="tag">cloud credits</span><span className="tag">hardware kits</span><span className="tag">breakfast</span></div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Sunrise() {
  return (
    <section className="sunrise" id="sunrise" aria-labelledby="sunrise-title">
      <div className="container" data-zone="night">
        <SectionHead
          eyebrow="05:30 · Code freeze"
          title="By sunrise, you'll have shipped something real."
          titleId="sunrise-title"
          lead="Twelve hours is enough to build a working product, if you stop planning and start building at 19:30."
        />
      </div>
      <div className="sun-stage" aria-hidden="true">
        <div className="sun-halo" />
        <div className="sun" id="sun" />
        <div className="horizon" />
      </div>
      <p className="sunrise-caption" aria-hidden="true">06:00 · first light</p>
    </section>
  );
}

export function Schedule() {
  return (
    <section className="schedule" id="schedule" data-zone="day">
      <div className="container schedule-grid">
        <SectionHead
          eyebrow="Schedule"
          title="One night, from doors to demos."
          lead="Food every few hours, mentors on rotation, and a quiet room if you need to rest for twenty minutes."
        />
        <ol className="timeline" id="timeline">
          {timeline.map((t) => (
            <li key={t.time} className={`reveal${t.key ? " key" : ""}`}>
              <time>{t.time}</time>
              <div><h3>{t.title}</h3><p>{t.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Judges() {
  return (
    <section className="judges" id="judges" data-zone="day">
      <div className="container">
        <div className="judges-head">
          <SectionHead
            eyebrow="Judges · 06:00"
            title="Six people who'll watch your demo at sunrise."
            lead="Each track has a lead judge who has shipped in that field. All six score every finalist on the same four criteria."
          />
          <div className="criteria card reveal" style={vars({ "--d": 1 })}>
            <h3 className="criteria-title">How projects are scored</h3>
            <ol className="criteria-list">
              {criteria.map((c) => (
                <li key={c.label} style={vars({ "--w": c.weight })}>
                  <div className="criteria-row"><span>{c.label}</span><span className="mono">{`${Math.round(c.weight * 100)}%`}</span></div>
                  <span className="bar" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </div>
        </div>
        <ul className="judge-grid">
          {judges.map((j, i) => (
            <li key={j.name} className="card spot judge reveal" style={vars({ "--d": i, "--a1": j.a1, "--a2": j.a2 })}>
              <span className="avatar" aria-hidden="true">{j.initials}</span>
              <div>
                <h3 className="judge-name">{j.name}</h3>
                <p className="judge-role">{j.role}</p>
              </div>
              <span className="tag">{j.tag}</span>
            </li>
          ))}
        </ul>
        <p className="judges-note">Judges shown are fictional placeholders for this concept page.</p>
      </div>
    </section>
  );
}

const strokeMark = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" } as const;

export function Sponsors() {
  return (
    <section className="sponsors" id="sponsors" data-zone="day">
      <div className="container">
        <SectionHead
          eyebrow="Sponsors"
          title="The people keeping the lights on all night."
          lead="Sponsors fund the prizes, the food and the venue, and their engineers mentor teams through the night."
        />

        <div className="tier reveal">
          <p className="tier-label mono">Presenting sponsor</p>
          <a className="sponsor sponsor-xl" href="#sponsors" aria-label="Lumen Cloud (fictional presenting sponsor)">
            <span className="mark mark-lumen" aria-hidden="true">
              <svg {...strokeMark}><circle cx="16" cy="16" r="6" /><path d="M16 3v4M16 25v4M3 16h4M25 16h4" /></svg>
              lumen<b>cloud</b>
            </span>
            <span className="sponsor-blurb">Cloud credits for every team and a $20k grand prize.</span>
          </a>
        </div>

        <div className="tier reveal" style={vars({ "--d": 1 })}>
          <p className="tier-label mono">Gold</p>
          <ul className="sponsor-grid sponsor-grid-4">
            <li><a className="sponsor" href="#sponsors" aria-label="Halcyon AI (fictional)"><span className="mark mark-halcyon" aria-hidden="true"><svg {...strokeMark}><path d="M5 20c4-8 18-8 22 0" /><path d="M9 25c3-4 11-4 14 0" /></svg>Halcyon</span></a></li>
            <li><a className="sponsor" href="#sponsors" aria-label="Gridline Labs (fictional)"><span className="mark mark-grid" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="5" y="5" width="22" height="22" rx="3" /><path d="M5 16h22M16 5v22" /></svg>GRIDLINE</span></a></li>
            <li><a className="sponsor" href="#sponsors" aria-label="Lintas Pay (fictional)"><span className="mark mark-lintas" aria-hidden="true"><svg {...strokeMark} strokeWidth={2.6}><path d="M6 22 14 10l5 7 7-9" /></svg>lintas<i>pay</i></span></a></li>
            <li><a className="sponsor" href="#sponsors" aria-label="Kopi Studio (fictional)"><span className="mark mark-kopi" aria-hidden="true"><svg {...strokeMark}><path d="M7 13h15v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7Z" /><path d="M22 15h2a3 3 0 0 1 0 6h-2M12 5v4M17 5v4" /></svg>kopi studio</span></a></li>
          </ul>
        </div>

        <div className="tier reveal" style={vars({ "--d": 2 })}>
          <p className="tier-label mono">Community partners</p>
          <ul className="sponsor-grid sponsor-grid-6">
            {communityPartners.map((p) => (
              <li key={p.name}><span className="sponsor sponsor-sm"><span className={`mark mark-sm${p.mono ? " mono" : ""}`}>{p.name}</span></span></li>
            ))}
          </ul>
        </div>

        <div className="sponsor-cta card spot reveal">
          <div>
            <h3 className="h3">Sponsor Daybreak 2027</h3>
            <p>Meet 30 shortlisted teams of students and professionals, set a track challenge, and put your mentors in the room for the night.</p>
          </div>
          <a className="btn btn-primary magnet" href="#sponsors">Get the sponsor deck <Icon id="i-arrow" /></a>
        </div>
        <p className="judges-note">Sponsors shown are fictional placeholders for this concept page.</p>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq" id="faq" data-zone="day">
      <div className="container faq-grid">
        <SectionHead eyebrow="FAQ" title="Questions before you commit a night." />
        <div className="faq-list reveal">
          {faqs.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}<span className="plus" aria-hidden="true"><svg><use href="#i-plus" /></svg></span></summary>
              <p className="answer">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="cta" id="register" data-zone="day">
      <div className="container">
        <div className="cta-card reveal">
          <p className="eyebrow" style={{ justifyContent: "center" }}><Scramble text="Registration closes 28 Feb 2027" /></p>
          <Rise text="Spend one night building. Leave with something you shipped." />
          <p className="lead">400 spots, free entry. Register solo or as a team of 2–4.</p>
          <div className="cta-actions">
            <a className="btn btn-primary magnet" href="#register">Register your team <Icon id="i-arrow" /></a>
            <a className="btn btn-ghost" href="#register">Volunteer as a mentor</a>
          </div>
          <p className="cta-note">Registration links are placeholders on this concept page.</p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer" data-zone="day">
      <div className="container">
        <div className="footer-top">
          <a className="brand" href="#top" aria-label="Daybreak Hack, back to top">
            <Icon id="i-logo" />
            Daybreak
          </a>
          <ul className="footer-links">
            {footerLinks.map((l) => <li key={l.label}><a className="link" href={l.href}>{l.label}</a></li>)}
          </ul>
        </div>
        <div className="footer-bottom">
          <p>Concept page. Daybreak Hack is a fictional event; names, dates and prizes are placeholders.</p>
          <span className="made-it" id="made-it"><Icon id="i-sun" />06:00. You made it to sunrise.</span>
        </div>
      </div>
    </footer>
  );
}
