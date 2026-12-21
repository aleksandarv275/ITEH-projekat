import { AuthForm } from "./components/AuthForm";
import { LevelBoard } from "./components/LevelBoard";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user, loading, isAuthenticated, logout } = useAuth();

  if (loading) {
    return <p style={{ padding: 24 }}>Učitavanje sesije...</p>;
  }

  if (!isAuthenticated) {
    return <AuthForm />;
  }

  return (
    <div style={{ maxWidth: 960, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0 }}>GitRescue</h1>
          <p style={{ margin: "4px 0 0" }}>
            Ulogovan: <strong>{user?.username || user?.email}</strong>
          </p>
        </div>
        <button type="button" onClick={logout}>
          Odjavi se
        </button>
      </header>

      <LevelBoard />
    </div>
  );
}