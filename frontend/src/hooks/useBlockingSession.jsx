import { useEffect, useState } from "react";

export default function useBlockingSession() {
  const [data, setData] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/v1/sessions/blocking");
        const json = await res.json();
        setData(json.rows || []);
      } catch (e) {
        console.error(e);
      }
    }

    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  return data;
}