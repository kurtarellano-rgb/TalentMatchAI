import { api, type User } from "./api/work";

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

type LoginProps = {
  onLogin: (user: User) => void;
};

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [creating, toggle] = useState(false);
  const [success, message] = useState("");
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const address = email.trim();
    setError("");
    message("");
    setIsLoading(true);
    try {
      if (creating) {
        if (values.confirm !== password) throw Error("Passwords do not match.");
        await api("/auth/register", {
          firstName: values.firstName,
          lastName: values.lastName,
          invitation: values.invitation,
          email: address,
          password,
        });
        toggle(false);
        setPassword("");
        setShowPassword(false);
        message("Account created. Sign in with your new password.");
      } else
        onLogin(await api<User>("/auth/login", { email: address, password }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <div className="brand-mark">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span>KensAI</span>
        </div>

        <div className="login-brand-content">
          <span className="login-eyebrow">AI-ASSISTED RECRUITMENT</span>
          <h1>
            Smarter recruitment.
            <br />
            Better decisions.
          </h1>
          <p>
            Streamline applicant screening, discover potential talent, and make
            more informed recruitment decisions.
          </p>
        </div>

        <span className="login-brand-footer">KensAI Recruitment Platform</span>
      </section>

      <section className="login-form-panel">
        <div className="login-form-container">
          <div className="login-heading">
            <span className="login-welcome">
              {creating ? "HR REGISTRATION" : "WELCOME BACK"}
            </span>
            <h2>{creating ? "Create account" : "Sign in to KensAI"}</h2>
            <p>
              {creating
                ? "Use the signup code supplied by your HR team."
                : "Enter your credentials to access your HR workspace."}
            </p>
          </div>

          {success && <p role="status">{success}</p>}
          <form onSubmit={handleLogin}>
            {creating && (
              <div className="hr-names">
                {["firstName", "lastName"].map((n, i) => (
                  <label key={n}>
                    {i ? "Last" : "First"} name
                    <div className="login-input">
                      <input
                        name={n}
                        required
                        maxLength={100}
                        autoComplete={i ? "family-name" : "given-name"}
                      />
                    </div>
                  </label>
                ))}
              </div>
            )}
            <label htmlFor="email">Work email</label>
            <div className="login-input">
              <Mail size={18} />
              <input
                id="email"
                required
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />
            </div>

            <label htmlFor="password">
              Password {creating && "(15–64 characters)"}
            </label>
            <div className="login-input">
              <LockKeyhole size={18} />
              <input
                id="password"
                required
                minLength={creating ? 15 : 1}
                maxLength={64}
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={creating ? "new-password" : "current-password"}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {creating && (
              <>
                <label htmlFor="confirm">Confirm password</label>
                <div className="login-input">
                  <input
                    id="confirm"
                    name="confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                  />
                </div>
                <label htmlFor="invitation">HR signup code</label>
                <div className="login-input">
                  <input
                    id="invitation"
                    name="invitation"
                    type="password"
                    autoComplete="off"
                    required
                  />
                </div>
              </>
            )}
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="login-submit" disabled={isLoading}>
              {isLoading
                ? "Please wait…"
                : creating
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>
          <button
            className="hr-toggle"
            disabled={isLoading}
            onClick={() => {
              toggle(!creating);
              setError("");
              message("");
              setPassword("");
              setShowPassword(false);
            }}
          >
            {creating ? "Back to sign in" : "Create account"}
          </button>

          <p className="login-access-note">
            <LockKeyhole size={14} />
            Authorized HR personnel only
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
