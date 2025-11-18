import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Session from "./pages/Session";

export default function App() {
  return (
    <Router>
      <div className="p-4 bg-gray-100 min-h-screen">
        {/* 🔹 Thanh menu điều hướng */}
        <nav className="mb-4 space-x-4 text-blue-700 font-semibold">
          <Link to="/">Dashboard</Link>
          <Link to="/sessions">Active Sessions</Link>
        </nav>

        {/* 🔹 Định nghĩa các route */}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sessions" element={<Session />} />
        </Routes>
      </div>
    </Router>
  );
}
