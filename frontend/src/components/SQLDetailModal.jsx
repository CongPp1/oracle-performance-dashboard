import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import PlanTable from "./PlanTable";
import PlanTree from "./PlanTree";

export default function SQLDetailModal({ sqlId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("table"); // "table" hoặc "tree"

  useEffect(() => {
    if (!sqlId) return;
    setLoading(true);

    fetch(`http://127.0.0.1:8000/api/v1/sql/${sqlId}`)
      .then((res) => res.json())
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sqlId]);

  return (
    <Dialog.Root open={!!sqlId} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-[5%] left-1/2 -translate-x-1/2 w-[85%] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-lg p-6">
          <Dialog.Title className="text-xl font-bold text-blue-700 mb-4">
            SQL Detail — {sqlId}
          </Dialog.Title>

          {loading && (
            <p className="text-gray-500 italic mt-4">Đang tải chi tiết SQL...</p>
          )}

          {!loading && data && (
            <div className="space-y-6">
              {/* SQL TEXT */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">🧾 SQL Text:</h3>
                {data.sql_text ? (
                  <SyntaxHighlighter
                    language="sql"
                    style={vscDarkPlus}
                    customStyle={{
                      borderRadius: "10px",
                      padding: "1em",
                      fontSize: "0.85rem",
                    }}
                  >
                    {data.sql_text}
                  </SyntaxHighlighter>
                ) : (
                  <p className="text-gray-400 italic">Không có SQL text</p>
                )}
              </div>

              {/* VIEW SWITCHER */}
              <div className="flex items-center justify-between mt-4 mb-2">
                <h3 className="font-semibold text-gray-700">
                  📊 Execution Plan:
                </h3>
                <div className="flex gap-2">
                  <button
                    className={`px-3 py-1 rounded-lg text-sm ${
                      viewMode === "table"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                    onClick={() => setViewMode("table")}
                  >
                    Table
                  </button>
                  <button
                    className={`px-3 py-1 rounded-lg text-sm ${
                      viewMode === "tree"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                    onClick={() => setViewMode("tree")}
                  >
                    Tree
                  </button>
                </div>
              </div>

              {/* EXECUTION PLAN VIEW */}
              {viewMode === "table" ? (
                <PlanTable plan={data.plan_tree} />
              ) : (
                <PlanTree plan={data.plan_tree} />
              )}
            </div>
          )}

          <Dialog.Close asChild>
            <button className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Đóng
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
