import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const SESSION_KEY = 'margins_session_v1';
const USERS_KEY = 'margins_users_v1';

const AuthContext = createContext(null);

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors in privacy mode.
  }
}

function buildSession({
  id,
  name,
  email,
  provider = 'email',
  picture = '',
  emailVerified = true,
}) {
  return {
    id,
    name,
    email,
    provider,
    picture,
    emailVerified,
    signedInAt: new Date().toISOString(),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadJson(SESSION_KEY, null));

  useEffect(() => {
    saveJson(SESSION_KEY, user);
  }, [user]);

  const signUpWithEmail = ({ name, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const users = loadJson(USERS_KEY, []);

    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'An account with that email already exists.' };
    }

    const record = {
      id: `local-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      createdAt: new Date().toISOString(),
    };
    saveJson(USERS_KEY, [...users, record]);

    const session = buildSession({
      id: record.id,
      name: record.name,
      email: record.email,
    });
    setUser(session);
    return { ok: true, user: session };
  };

  const signInWithEmail = ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const users = loadJson(USERS_KEY, []);
    const existing = users.find((u) => u.email === cleanEmail);

    if (!existing) {
      return { ok: false, error: 'No local account found for that email. Try Create account.' };
    }
    if (existing.password !== password) {
      return { ok: false, error: 'Incorrect password for this account.' };
    }

    const session = buildSession({
      id: existing.id,
      name: existing.name,
      email: existing.email,
    });
    setUser(session);
    return { ok: true, user: session };
  };

  const signInWithGoogle = useCallback((profile) => {
    const session = buildSession({
      id: profile.sub || `google-${Date.now()}`,
      name: profile.name || profile.email,
      email: profile.email,
      provider: 'google',
      picture: profile.picture || '',
      emailVerified: Boolean(profile.email_verified ?? true),
    });
    setUser(session);
    return { ok: true, user: session };
  }, []);

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
