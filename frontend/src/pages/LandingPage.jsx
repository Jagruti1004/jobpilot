import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightOutlined,
  AppstoreOutlined,
  LinkOutlined,
  FileTextOutlined,
  LineChartOutlined,
  CheckCircleFilled,
  ThunderboltFilled,
  StarFilled,
} from '@ant-design/icons';
import { Brand } from '../components/Brand.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import './LandingPage.css';

const BOARD = [
  { title: 'Saved', color: '#9ca3af', cards: [['Design Engineer', 'Figma'], ['UI Engineer', 'Notion']] },
  { title: 'Applied', color: '#3b82f6', cards: [['Frontend Engineer', 'Vercel', '91%'], ['React Developer', 'Shopify', '84%']] },
  { title: 'Interviewing', color: '#f59e0b', cards: [['Product Engineer', 'Linear', 'Round 2']] },
  { title: 'Offer', color: '#22c55e', cards: [['Frontend Engineer', 'Atlassian', '🎉']] },
];

const STEPS = [
  {
    n: '01',
    title: 'Upload your resume',
    text: 'Drop in a PDF and JobPilot builds your skills profile automatically.',
  },
  {
    n: '02',
    title: 'Paste job links',
    text: 'AI extracts the company, role and required skills — no copy-paste marathons.',
  },
  {
    n: '03',
    title: 'Follow your plan',
    text: 'See where you match, what you’re missing and exactly what to do this week.',
  },
];

const PLAN = ['Add TypeScript project to GitHub', 'Follow up with Linear recruiter', 'Apply to 3 best-fit roles'];

// Reveal-on-scroll: adds .is-visible to .lp-reveal elements as they enter the viewport
const useReveal = () => {
  useEffect(() => {
    const els = document.querySelectorAll('.lp-reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
};

export const LandingPage = () => {
  const { user } = useAuth();
  useReveal();

  return (
    <div className="lp">
      {/* ---------- Nav ---------- */}
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <Link to="/" aria-label="JobPilot home">
            <Brand />
          </Link>
          <nav className="lp-nav-links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
          </nav>
          <div className="lp-nav-actions">
            {user ? (
              <Link to="/board" className="lp-btn lp-btn-primary">
                Open dashboard <ArrowRightOutlined />
              </Link>
            ) : (
              <>
                <Link to="/login" className="lp-btn lp-btn-ghost">
                  Log in
                </Link>
                <Link to="/register" className="lp-btn lp-btn-primary lp-hide-sm">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="lp-hero">
        <div className="lp-hero-bg" aria-hidden="true">
          <span className="lp-blob lp-blob-1" />
          <span className="lp-blob lp-blob-2" />
          <span className="lp-blob lp-blob-3" />
          <span className="lp-grid" />
        </div>

        <div className="lp-container lp-hero-inner">
          <div className="lp-pill lp-fade-up">
            <ThunderboltFilled /> AI-powered job search copilot
          </div>
          <h1 className="lp-title lp-fade-up" style={{ animationDelay: '80ms' }}>
            Land your next role,
            <br />
            <span className="lp-gradient-text">on autopilot.</span>
          </h1>
          <p className="lp-subtitle lp-fade-up" style={{ animationDelay: '160ms' }}>
            JobPilot tracks every application on one board, reads job posts for you, and tells you exactly how your
            resume stacks up — with a clear plan for what to do next.
          </p>
          <div className="lp-cta-row lp-fade-up" style={{ animationDelay: '240ms' }}>
            <Link to={user ? '/board' : '/login'} className="lp-btn lp-btn-primary lp-btn-lg">
              {user ? 'Open dashboard' : 'Log in'} <ArrowRightOutlined />
            </Link>
            {!user && (
              <Link to="/register" className="lp-btn lp-btn-outline lp-btn-lg">
                Create free account
              </Link>
            )}
          </div>

          {/* Product mock */}
          <div className="lp-mock-wrap lp-fade-up" style={{ animationDelay: '360ms' }}>
            <div className="lp-mock">
              <div className="lp-mock-bar">
                <span />
                <span />
                <span />
                <div className="lp-mock-url">jobpilot.app/board</div>
              </div>
              <div className="lp-mock-board">
                {BOARD.map((col) => (
                  <div key={col.title} className="lp-mock-col">
                    <div className="lp-mock-col-title">
                      <i style={{ background: col.color }} />
                      {col.title}
                      <em>{col.cards.length}</em>
                    </div>
                    {col.cards.map(([role, company, tag]) => (
                      <div key={role + company} className="lp-mock-card">
                        <b>{role}</b>
                        <span>{company}</span>
                        {tag && <small>{tag}</small>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="lp-float lp-float-1">
              <div className="lp-ring" style={{ '--p': 91 }}>
                <span>91%</span>
              </div>
              <div>
                <b>Resume match</b>
                <span>Frontend Engineer · Vercel</span>
              </div>
            </div>
            <div className="lp-float lp-float-2">
              <span className="lp-float-icon">
                <LinkOutlined />
              </span>
              <div>
                <b>Job link parsed</b>
                <span>React · TypeScript · GraphQL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Pipeline strip ---------- */}
      <section className="lp-strip">
        <div className="lp-container lp-strip-inner lp-reveal">
          {['Saved', 'Applied', 'In Contact', 'Interviewing', 'Offer'].map((s, i, arr) => (
            <span key={s} className="lp-strip-item">
              {s}
              {i < arr.length - 1 && <ArrowRightOutlined className="lp-strip-arrow" />}
            </span>
          ))}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head lp-reveal">
            <span className="lp-eyebrow">Features</span>
            <h2>Everything your job search needs. Nothing it doesn’t.</h2>
            <p>Stop juggling spreadsheets, bookmarks and sticky notes. JobPilot keeps it all in one calm place.</p>
          </div>

          <div className="lp-bento">
            <article className="lp-feature lp-feature-wide lp-reveal">
              <div className="lp-feature-icon">
                <AppstoreOutlined />
              </div>
              <h3>One board for every application</h3>
              <p>Drag roles from Saved to Offer. See your whole pipeline at a glance and never lose a lead.</p>
              <div className="lp-mini-board" aria-hidden="true">
                {BOARD.slice(0, 3).map((col) => (
                  <div key={col.title}>
                    <i style={{ background: col.color }} />
                    <span className="lp-skel" />
                    <span className="lp-skel lp-skel-short" />
                  </div>
                ))}
              </div>
            </article>

            <article className="lp-feature lp-reveal">
              <div className="lp-feature-icon">
                <LinkOutlined />
              </div>
              <h3>Paste a link, skip the typing</h3>
              <p>AI reads the job post and fills in company, role and skills for you.</p>
              <div className="lp-paste" aria-hidden="true">
                <span className="lp-typing">linkedin.com/jobs/view/frontend-eng…</span>
              </div>
            </article>

            <article className="lp-feature lp-reveal">
              <div className="lp-feature-icon">
                <FileTextOutlined />
              </div>
              <h3>Resume-aware matching</h3>
              <p>Upload once. Every role gets a match score and a list of the skills you’re missing.</p>
              <div className="lp-chips" aria-hidden="true">
                <span className="ok">React</span>
                <span className="ok">Node.js</span>
                <span className="miss">TypeScript</span>
                <span className="ok">CSS</span>
                <span className="miss">GraphQL</span>
              </div>
            </article>

            <article className="lp-feature lp-feature-wide lp-feature-dark lp-reveal">
              <div className="lp-feature-icon">
                <LineChartOutlined />
              </div>
              <h3>Know exactly what to fix</h3>
              <p>
                Callback health, best-fit roles, application pattern issues — and a personalised 7-day action plan.
              </p>
              <ul className="lp-plan" aria-hidden="true">
                {PLAN.map((p, i) => (
                  <li key={p} className={i === 0 ? 'done' : ''}>
                    <CheckCircleFilled /> {p}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head lp-reveal">
            <span className="lp-eyebrow">How it works</span>
            <h2>From scattered to sorted in three steps</h2>
          </div>
          <div className="lp-steps">
            {STEPS.map((s, i) => (
              <div key={s.n} className="lp-step lp-reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                <span className="lp-step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-cta lp-reveal">
            <div className="lp-cta-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <StarFilled key={i} />
              ))}
            </div>
            <h2>Ready to take the controls?</h2>
            <p>Your next offer is a few well-planned applications away.</p>
            <div className="lp-cta-row">
              <Link to={user ? '/board' : '/login'} className="lp-btn lp-btn-white lp-btn-lg">
                {user ? 'Open dashboard' : 'Log in'} <ArrowRightOutlined />
              </Link>
              {!user && (
                <Link to="/register" className="lp-btn lp-btn-glass lp-btn-lg">
                  Sign up free
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <Brand size={24} fontSize={15} />
          <span>© {new Date().getFullYear()} JobPilot. Built for job seekers.</span>
        </div>
      </footer>
    </div>
  );
};
