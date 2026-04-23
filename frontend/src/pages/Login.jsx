import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import oemImg from "../assets/oem.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok) throw new Error();

      const data = await res.json();

      // 🔥 LƯU MEMORY (reload là mất)
      window.__TOKEN__ = data.token;

      toast.success("Login success");
      navigate("/");
    } catch {
      toast.error("Sai tài khoản hoặc mật khẩu");
    }
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">

      {/* HEADER XANH */}
      <div className="h-[45vh] bg-gradient-to-r from-blue-600 to-blue-700 flex items-center justify-center relative">
        <div className="text-white text-center">
          <h1 className="text-3xl font-bold">Enterprise Manager</h1>
          <p className="text-xl opacity-90">Cloud Control</p>
        </div>

        <div className="absolute bottom-0 w-full h-10 bg-white/40"></div>
      </div>

      {/* LOGO TRÒN */}
      <div className="absolute left-1/2 top-[45vh] transform -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="w-48 h-48 bg-white rounded-full shadow-lg flex items-center justify-center">
          <img src={oemImg} alt="OEM" className="w-24" />
        </div>
      </div>

      {/* FORM */}
      <div className="flex justify-center mt-28">
        <div className="bg-white p-8 rounded-xl shadow-lg w-[320px]">

          <input
            placeholder="User Name"
            className="w-full mb-3 px-3 py-2 border rounded"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full mb-4 px-3 py-2 border rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}