import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Session from "./pages/Session";
import Login from "./pages/Login";
import { Toaster } from "react-hot-toast";

function PrivateRoute({ children }) {
  const token = window.__TOKEN__;

  if (!token) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default function App() {
  const isLogin = window.__TOKEN__;

  return (
    <Router>

      <div className="min-h-screen bg-gray-100">

        {/* NAVBAR */}
        {isLogin && (
          <nav className="p-4 space-x-4 text-blue-700 font-semibold">
            <Link to="/">Dashboard</Link>
            <Link to="/sessions">Active Sessions</Link>

            <button
              className="ml-4 text-red-600"
              onClick={() => {
                window.__TOKEN__ = null;
                window.location.href = "/login";
              }}
            >
              Logout
            </button>
          </nav>
        )}

        {/* ROUTES */}
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/sessions"
            element={
              <PrivateRoute>
                <Session />
              </PrivateRoute>
            }
          />
        </Routes>

        <Toaster position="top-right" />
      </div>
    </Router>
  );
}