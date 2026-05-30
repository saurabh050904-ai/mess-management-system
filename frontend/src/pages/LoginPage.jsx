import { useState }        from "react";
import { useNavigate }     from "react-router-dom";
import { useAuth }         from "../context/AuthContext";

export default function LoginPage() {
  const [email,    setEmail]    = useState("admin@mess.com");
  const [password, setPassword] = useState("admin123");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      navigate("/scanner");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base flex items-center justify-center px-4">
      {/* Background grid */}
      <div className="fixed inset-0 grid-bg opacity-30 pointer-events-none" />

      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center text-3xl mx-auto mb-4">
            🍱
          </div>
          <h1 className="font-rajdhani font-bold text-3xl text-accent tracking-wide">
            MESS MANAGER
          </h1>
          <p className="text-muted text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-muted mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@mess.com"
              className="
                w-full bg-card border border-border rounded-xl
                px-4 py-3 text-sm text-white placeholder-muted
                transition-colors
              "
            />
          </div>

          <div>
            <label className="block text-sm text-muted mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="
                w-full bg-card border border-border rounded-xl
                px-4 py-3 text-sm text-white placeholder-muted
                transition-colors
              "
            />
          </div>

          {error && (
            <div className="text-sm text-danger bg-danger/10 border border-danger/30 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="
              w-full py-3 rounded-xl font-semibold text-sm text-black
              bg-accent hover:bg-accent/90 disabled:opacity-60
              transition-all duration-200
            "
          >
            {loading ? "Signing in…" : "Sign In →"}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-6 p-4 bg-card border border-border rounded-xl text-xs text-muted space-y-1">
          <div className="text-accent font-semibold mb-2">Demo Credentials</div>
          <div>Admin: admin@mess.com / admin123</div>
          <div>Warden: warden@mess.com / admin123</div>
          <div>Handler: handler@mess.com / admin123</div>
        </div>
      </div>
    </div>
  );
}
