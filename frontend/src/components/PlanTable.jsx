import React from "react";

export default function PlanTable({ plan }) {
  if (!plan || Object.keys(plan).length === 0) {
    return <p className="text-gray-500 italic">No Execution Plan</p>;
  }

  // Flatten cây plan thành danh sách
  const flattenPlan = (node, depth = 0, result = []) => {
    if (!node) return result;
    result.push({
      id: node.id,
      parent_id: node.parent_id,
      operation: `${"— ".repeat(depth)}${node.operation || "?"} ${
        node.options || ""
      }`.trim(),
      object_name: node.object_name || "",
      cardinality: node.cardinality || "",
      cost: node.cost || "",
    });
    if (node.children && node.children.length > 0) {
      node.children.forEach((child) => flattenPlan(child, depth + 1, result));
    }
    return result;
  };

  const rows = flattenPlan(plan);

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-xl bg-white shadow-sm">
      <table className="w-full text-sm border-collapse">
        <thead className="bg-blue-50 text-gray-700">
          <tr>
            <th className="p-2 text-left">ID</th>
            <th className="p-2 text-left">Parent</th>
            <th className="p-2 text-left">Operation</th>
            <th className="p-2 text-left">Object</th>
            <th className="p-2 text-right">Rows</th>
            <th className="p-2 text-right">Cost</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className="hover:bg-blue-50 border-t border-gray-100 transition"
            >
              <td className="p-2">{r.id}</td>
              <td className="p-2">{r.parent_id ?? "-"}</td>
              <td className="p-2 font-mono text-gray-800">{r.operation}</td>
              <td className="p-2 text-gray-700">{r.object_name}</td>
              <td className="p-2 text-right">{r.cardinality}</td>
              <td className="p-2 text-right">{r.cost}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
