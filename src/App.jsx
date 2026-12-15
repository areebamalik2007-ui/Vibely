import React, { useEffect, useState } from "react";
import AuthPage from "./pages/AuthPage.jsx";
import InterestsPage from "./pages/InterestsPage.jsx";
import FeedPage from "./pages/FeedPage.jsx";
import { api } from "./api.js";

const KEY = "feedsense_session";
const readSession = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

export default function App() {
  const [session, setSession] = useState(readSession);
  const [checking, setChecking] = useState(Boolean(readSession()));

  const save = (s) => {
    setSession(s);
    try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch {}
  };

  // make sure a stored session still exists on the server
  useEffect(() => {
    if (!session) return;
    api.profile(session.userId)
      .catch((e) => { if (e.status === 404) save(null); })
      .finally(() => setChecking(false));
  }, []);

  if (checking) return <div className="splash"><div className="logo-mark big" /></div>;
  if (!session) return <AuthPage onAuth={(s) => save({ ...s, onboarding: s.isNew })} />;
  if (session.onboarding) return <InterestsPage session={session} onDone={() => save({ ...session, onboarding: false })} />;
  return <FeedPage session={session} onLogout={() => save(null)} />;
}
