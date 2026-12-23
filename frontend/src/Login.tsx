
import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

type LoginProps = {
  onLogin: () => void;
};

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setIsLoading(true);

    // Temporary mock authentication for frontend demonstration.
    setTimeout(() => {
      if (email === 'hr@kensai.com' && password === 'kensai123') {
        onLogin();
      } else {
        setError('Invalid email or password. Please try again.');
      }

      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <div className="brand-mark">
            <span /><span /><span /><span />
          </div>
          <span>KensAI</span>
        </div>

        <div className="login-brand-content">
          <span className="login-eyebrow">AI-ASSISTED RECRUITMENT</span>
          <h1>Smarter recruitment.<br />Better decisions.</h1>
          <p>
            Streamline applicant screening, discover potential talent,
            and make more informed recruitment decisions.
          </p>
        </div>

        <span className="login-brand-footer">
          KensAI Recruitment Platform
        </span>
      </section>

      <section className="login-form-panel">
        <div className="login-form-container">
          <div className="login-heading">
            <span className="login-welcome">WELCOME BACK</span>
            <h2>Sign in to KensAI</h2>
            <p>Enter your credentials to access your HR workspace.</p>
          </div>

          <form onSubmit={handleLogin}>
            <label htmlFor="email">Work email</label>
            <div className="login-input">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />
            </div>

            <label htmlFor="password">Password</label>
            <div className="login-input">
              <LockKeyhole size={18} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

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
