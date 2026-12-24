import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { RedInkText } from '../components/RedInk';
import { useAuth } from '../context/AuthContext';
import vaseOne from '../assets/editorial-vase-1.jpg';
import vaseTwo from '../assets/editorial-vase-2.jpg';

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'M'
  );
}

function getFirstName(name = '') {
  return name.trim().split(/\s+/)[0] || 'there';
}

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function HomePage() {
  const { user, isAuthenticated, signOut } = useAuth();
  const [showJson, setShowJson] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const justSignedIn = Boolean(location.state?.justSignedIn);

  const handleSignOut = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="page-shell">
      <Header />

      <main className="home-shell">
        <section className="home-grid">
          <div className="home-copy">
            <p className={`home-eyebrow${isAuthenticated ? ' home-eyebrow--ok' : ''}`}>
              {isAuthenticated
                ? justSignedIn
                  ? 'Authentication successful · Redirected to /'
                  : 'Signed in · Active session'
                : 'OAuth test sandbox · Home'}
            </p>

            {isAuthenticated ? (
              <h1 className="home-heading">
                <RedInkText radius="1.9em">Signed in,</RedInkText>
                <br />
                <RedInkText radius="1.9em">
                  <em>{getFirstName(user.name)}.</em>
                </RedInkText>
              </h1>
            ) : (
              <h1 className="home-heading">
                <RedInkText radius="1.9em">Quiet entry,</RedInkText>
                <br />
                <RedInkText radius="1.9em">
                  <em>tested clean.</em>
                </RedInkText>
              </h1>
            )}

            <p className="home-desc">
              {isAuthenticated ? (
                <>
                  Your{' '}
                  <RedInkText radius="1.8em">
                    {user.provider === 'google' ? 'Google sign-in' : 'email sign-in'}
                  </RedInkText>{' '}
                  worked and routed back here with your session stored locally.
                </>
              ) : (
                <>
                  A small two-page React app for testing{' '}
                  <RedInkText radius="1.8em">sign-in</RedInkText> and{' '}
                  <RedInkText radius="1.8em">redirect routing</RedInkText>.
                </>
              )}
            </p>

            {isAuthenticated ? (
              <div className="home-cta-row">
                <button type="button" className="btn-primary" onClick={handleSignOut}>
                  Sign out
                </button>
                <button
                  type="button"
                  className="inline-btn ink-link ink-link--mono"
                  onClick={() => setShowJson((prev) => !prev)}
                >
                  {showJson ? 'Hide JSON' : 'View JSON'}
                </button>
              </div>
            ) : (
              <div className="home-cta-row">
                <Link to="/login" className="btn-primary">
                  Sign in
                </Link>
                <Link to="/signup" className="ink-link">
                  Create account →
                </Link>
              </div>
            )}
          </div>

          <div className="editorial-pair" aria-label="Studio photography">
            <figure className="pair-figure">
              <div className="pair-frame">
                <img
                  src={vaseOne}
                  alt="Sculptural white ceramic vessel on a warm marble plinth beside green foliage"
                  className="pair-img"
                  width={1200}
                  height={1800}
                />
              </div>
              <figcaption className="spread-caption">
                <span>
                  <span className="spread-num">01</span>
                  <RedInkText radius="2em">Travertine plinth</RedInkText>
                </span>
              </figcaption>
            </figure>

            <figure className="pair-figure">
              <div className="pair-frame">
                <img
                  src={vaseTwo}
                  alt="Matte stoneware vessels resting beside draped oatmeal linen and an open book"
                  className="pair-img"
                  width={1200}
                  height={2133}
                />
              </div>
              <figcaption className="spread-caption">
                <span>
                  <span className="spread-num">02</span>
                  <RedInkText radius="2em">Linen study</RedInkText>
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        {isAuthenticated && (
          <>
            <section className="session-band" aria-label="Active session details">
              <div className="session-user">
                {user.picture ? (
                  <img src={user.picture} alt={user.name} className="session-avatar" />
                ) : (
                  <div className="session-avatar" aria-hidden="true">
                    {getInitials(user.name)}
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div className="session-name">{user.name}</div>
                  <div className="session-mail">{user.email}</div>
                </div>
              </div>

              <div>
                <div className="session-col-label">Status</div>
                <div className="session-col-val session-col-val--ok">Verified</div>
              </div>

              <div>
                <div className="session-col-label">Provider</div>
                <div className="session-col-val">
                  {user.provider === 'google' ? 'Google' : 'Email / Local'}
                </div>
              </div>

              <div>
                <div className="session-col-label">Signed in</div>
                <div className="session-col-val">{formatTime(user.signedInAt)}</div>
              </div>
            </section>

            {showJson && (
              <section className="json-panel" aria-label="Session JSON payload">
                <div className="json-panel-head">
                  <span>Session payload</span>
                  <button
                    type="button"
                    className="inline-btn ink-link ink-link--mono"
                    onClick={() => navigator.clipboard?.writeText(JSON.stringify(user, null, 2))}
                  >
                    Copy
                  </button>
                </div>
                <pre className="json-pre">{JSON.stringify(user, null, 2)}</pre>
              </section>
            )}
          </>
        )}

        <footer className="home-footer">
          <Link to="/login" className="ink-link ink-link--mono">
            {isAuthenticated ? 'Switch account →' : 'Open sign in →'}
          </Link>
        </footer>
      </main>
    </div>
  );
}
