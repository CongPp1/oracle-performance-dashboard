import React, { useState } from "react";
import ConfirmModal from "./ConfirmModal";
import toast from "react-hot-toast";

function Node({ node, onSelectSql }) {
  const [expanded, setExpanded] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleKill = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/v1/sessions/kill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sid: node.sid,
          serial: node.serial,
        }),
      });

      const json = await res.json();

      if (json.error) {
        toast.error("Kill failed");
      } else {
        toast.success(`Killed SID ${node.sid}`);
      }
    } catch {
      toast.error("Error killing session");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="ml-4 border-l pl-3 mt-2">
      <div
        className={`p-2 rounded flex justify-between items-center
        ${
          node.is_blocker
            ? "bg-red-50 border border-red-400"
            : "hover:bg-gray-100"
        }`}
      >
        {/* LEFT */}
        <div onClick={() => setExpanded(!expanded)} className="cursor-pointer">
          <span className="font-mono font-semibold">SID {node.sid}</span>{" "}
          - {node.username}

          {node.is_blocker && (
            <span className="ml-2 text-red-600 font-bold">🔥 BLOCKER</span>
          )}
        </div>

        {/* RIGHT BUTTONS */}
        <div className="flex gap-2">

          {/* SQL BUTTON */}
          {node.sql_id && (
            <div className="relative group">
              <button
                className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                onClick={() => onSelectSql(node.sql_id)}
              >
                🔍
              </button>

              <div className="absolute bottom-full mb-1 hidden group-hover:block text-xs bg-black text-white px-2 py-1 rounded">
                View SQL
              </div>
            </div>
          )}

          {/* KILL BUTTON */}
          <div className="relative group">
            <button
              className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition disabled:opacity-50"
              onClick={() => setShowConfirm(true)}
              disabled={loading}
            >
              {loading ? "..." : "💣"}
            </button>

            <div className="absolute bottom-full mb-1 hidden group-hover:block text-xs bg-black text-white px-2 py-1 rounded">
              Kill Session
            </div>
          </div>
        </div>
      </div>

      {/* CHILDREN */}
      {expanded &&
        node.children.map((c, i) => (
          <Node key={i} node={c} onSelectSql={onSelectSql} />
        ))}

      {/* MODAL */}
      <ConfirmModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleKill}
        title={`Kill session ${node.sid}?`}
      />
    </div>
  );
}

export default function BlockingTree({ data, onSelectSql }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm">
      <h2 className="text-lg font-semibold text-red-600 mb-3">
        Blocking Session Tree
      </h2>

      {data.map((n, i) => (
        <Node key={i} node={n} onSelectSql={onSelectSql} />
      ))}
    </div>
  );
}