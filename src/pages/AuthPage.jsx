import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { RedInkText } from '../components/RedInk';
import { useAuth } from '../context/AuthContext';
import vaseOne from '../assets/editorial-vase-1.jpg';
import vaseTwo from '../assets/editorial-vase-2.jpg';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Decodes a JWT payload on the client for local practice only.
// In production, always verify response.credential on your backend.
// Only for my personal practice
function decodeJwtPayload(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const bytes = Uint8Array.from(atob(padded), (ch) => ch.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function AuthPage({ initialMode = 'signin' }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const googleBtnRef = useRef(null);
  const navigate = useNavigate();
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfo('');
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
    navigate(nextMode === 'signup' ? '/signup' : '/login', { replace: true });
  };

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      setError('Missing VITE_GOOGLE_CLIENT_ID in .env (restart npm run dev after updating it).');
      return undefined;
    }

    const handleCredentialResponse = (response) => {
      if (!response?.credential) {
        setError('Google did not return a credential.');
        return;
      }

      try {
        const profile = decodeJwtPayload(response.credential);
        signInWithGoogle(profile);
        navigate('/', { state: { justSignedIn: true } });
      } catch {
        setError('Could not read the Google sign-in token.');
      }
    };

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
      });

      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: googleBtnRef.current.offsetWidth || 340,
      });
      return true;
    };

    if (initGoogleButton()) return undefined;

    const script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (!script) return undefined;

    const onLoad = () => initGoogleButton();
    script.addEventListener('load', onLoad);
    return () => script.removeEventListener('load', onLoad);
  }, [navigate, signInWithGoogle]);


  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your name to create a local test account.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < (mode === 'signup' ? 6 : 1)) {
      setError(
        mode === 'signup'
          ? 'Use at least 6 characters for your password.'
          : 'Enter your password.'
      );
      return;
    }

    setBusy(true);
    window.setTimeout(() => {
      const result =
        mode === 'signup'
          ? signUpWithEmail({ name, email, password })
          : signInWithEmail({ email, password });

      setBusy(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate('/', { state: { justSignedIn: true } });
    }, 260);
  };

  const handleForgot = () => {
    setError('');
    if (!EMAIL_PATTERN.test(email.trim())) {
      setInfo('Enter an email address above first to preview the reset message.');
      return;
    }
    setInfo(`Reset link preview prepared for ${email.trim().toLowerCase()} (sandbox only — no email sent).`);
  };

  const isSignup = mode === 'signup';

  return (
    <div className="page-shell">
      <Header />

      <main className="auth-split">
        <aside className="auth-visual" aria-label="Editorial studio image">
          <img
            src={vaseOne}
            alt="Sculptural white ceramic vessel on a warm marble plinth"
            className="auth-visual-img"
            style={{ opacity: isSignup ? 0 : 1, objectPosition: 'center 58%' }}
          />
          <img
            src={vaseTwo}
            alt="Matte stoneware vessels beside draped linen and an open book"
            className="auth-visual-img"
            style={{ opacity: isSignup ? 1 : 0, objectPosition: 'center 76%' }}
          />
          <div className="auth-visual-caption">
            <span>
              <span className="dot">●</span> {isSignup ? 'New account' : 'Returning session'}
            </span>
            <span>{isSignup ? '02 / Stoneware' : '01 / Travertine'}</span>
          </div>
        </aside>

        <section
          className="auth-pane"
          aria-label={isSignup ? 'Create account form' : 'Sign in form'}
        >
          <div className="auth-form-wrap">
            <div className="auth-switch" role="tablist">
              <button type="button" role="tab" aria-selected={!isSignup} className={`auth-switch-btn${!isSignup ? ' is-active' : ''}`}
                onClick={() => switchMode('signin')}>
                Sign in
              </button>
              <button type="button" role="tab" aria-selected={isSignup} className={`auth-switch-btn${isSignup ? ' is-active' : ''}`}
                onClick={() => switchMode('signup')}>
                Create account
              </button>
            </div>

            <h1 className="auth-title">
              <RedInkText radius="2em">
                {isSignup ? (
                  <>
                    Start <em>fresh.</em>
                  </>
                ) : (
                  <>
                    Welcome <em>back.</em>
                  </>
                )}
              </RedInkText>
            </h1>

            <p className="auth-sub">
              {isSignup
                ? 'Create a local test account stored in your browser.'
                : 'Sign in with your local account to test routing back home.'}
            </p>

            <div
              id="google-sign-in-button"
              ref={googleBtnRef}
              style={{ marginBottom: '20px', minHeight: '40px' }}
            />

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              {isSignup && (
                <div className="line-field">
                  <label htmlFor="name" className="line-label">
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    className="line-input"
                    placeholder="Maya Chen"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="line-field">
                <label htmlFor="email" className="line-label">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="line-input"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="line-field">
                <div className="line-field-head">
                  <label htmlFor="password" className="line-label">
                    Password
                  </label>
                  <button
                    type="button"
                    className="inline-btn ink-link ink-link--mono"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  className="line-input"
                  placeholder={isSignup ? 'Minimum 6 characters' : 'Your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="alert-note" role="alert">
                  {error}
                </div>
              )}
              {info && !error && (
                <div className="alert-note alert-note--info" role="status">
                  {info}
                </div>
              )}

              <button type="submit" className="btn-primary btn-block" disabled={busy}>
                {busy ? 'Checking…' : isSignup ? 'Create account' : 'Sign in'}
              </button>
            </form>

            <div className="auth-bottom">
              {!isSignup ? (
                <button type="button" className="inline-btn ink-link" onClick={handleForgot}>
                  Forgot password?
                </button>
              ) : (
                <span />
              )}
              <Link to="/" className="ink-link">
                Skip to home →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
