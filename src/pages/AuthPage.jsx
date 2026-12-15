import React, { useState } from "react";
import { api } from "../api.js";

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const r = mode === "register" ? await api.register(username, password) : await api.login(username, password);
      onAuth(r);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth">
      <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
      <section className="auth-hero">
        <div className="brand-row"><div className="logo-mark" /><span className="brand-name">Vibely</span></div>
        <h1>Your feed,<br /><span className="grad">your vibe.</span></h1>
        <p className="lead">Start with a fresh mix. Every like and skip teaches Vibely what you love, and every video tells you exactly why it's there.</p>
        <ul className="features">
          <li><span>🧊</span><div><b>Fresh mix for new users</b><small>No forced setup, we learn as you scroll</small></div></li>
          <li><span>⚡</span><div><b>Adapts in real time</b><small>Old likes fade, new ones take over</small></div></li>
          <li><span>🔥</span><div><b>Live trending</b><small>Built from what everyone's liking right now</small></div></li>
          <li><span>ⓘ</span><div><b>Explainable ranking</b><small>See the score behind every video</small></div></li>
        </ul>
      </section>

      <form className="auth-card glass" onSubmit={submit}>
        <div className="seg">
          <button type="button" className={mode === "register" ? "on" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button>
          <button type="button" className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button>
        </div>
        <h2>{mode === "register" ? "Join Vibely" : "Welcome back"}</h2>
        <label>Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. touqeer" autoComplete="username" maxLength={20} />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 4 characters" autoComplete={mode === "register" ? "new-password" : "current-password"} />
        </label>
        {error && <div className="form-error">{error}</div>}
        <button className="btn primary big" disabled={busy}>{busy ? "Please wait…" : mode === "register" ? "Create account →" : "Sign in →"}</button>
        <p className="muted small center">{mode === "register" ? "Already have an account? " : "New here? "}
          <a onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(""); }}>{mode === "register" ? "Sign in" : "Create one"}</a>
        </p>
      </form>
    </div>
  );
}
