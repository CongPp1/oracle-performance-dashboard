import { useEffect, useRef, useState } from "react";
import Tree from "react-d3-tree";

export default function PlanTree({ plan }) {
  const treeContainer = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 600 });

  useEffect(() => {
    if (treeContainer.current) {
      const { offsetWidth, offsetHeight } = treeContainer.current;
      setDimensions({ width: offsetWidth, height: offsetHeight });
    }
  }, []);

  if (!plan || Object.keys(plan).length === 0) {
    return <p className="text-gray-500 italic">No Execution Plan</p>;
  }

  // Convert Oracle node → D3 format
  const convertNode = (node) => ({
    name: node.operation || "?",
    attributes: {
      Options: node.options || "-",
      Object: node.object_name || "-",
      Cost: node.cost || "-",
      Rows: node.cardinality || "-",
    },
    children: node.children ? node.children.map(convertNode) : [],
  });

  const treeData = [convertNode(plan)];

  return (
    <div
      ref={treeContainer}
      style={{
        width: "100%",
        height: "600px",
        background: "#f9fafb",
        border: "1px solid #e5e7eb",
        borderRadius: "0.75rem",
        boxShadow: "0 1px 6px rgba(0,0,0,0.1)",
      }}
    >
      <Tree
        data={treeData}
        orientation="horizontal"
        translate={{ x: 150, y: dimensions.height / 2 }}
        pathFunc="step"
        zoomable
        zoom={0.9}
        separation={{ siblings: 2.2, nonSiblings: 3 }} // 👈 tăng khoảng cách
        renderCustomNodeElement={({ nodeDatum }) => (
          <g>
            {/* Box của mỗi node */}
            <rect
              width="200"
              height="85"
              x="-100"
              y="-40"
              rx="10"
              ry="10"
              fill="#ffffff"
              stroke="#2563eb"
              strokeWidth="1.5"
              filter="drop-shadow(0 2px 3px rgba(0,0,0,0.1))"
            />
            {/* Operation */}
            <text
              fill="#1e3a8a"
              x="0"
              y="-15"
              textAnchor="middle"
              fontSize="12"
              fontWeight="bold"
            >
              {nodeDatum.name}
            </text>
            {/* Options */}
            {nodeDatum.attributes.Options !== "-" && (
              <text
                fill="#334155"
                x="0"
                y="3"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
              >
                {nodeDatum.attributes.Options}
              </text>
            )}
            {/* Object */}
            <text fill="#475569" x="0" y="20" textAnchor="middle" fontSize="10">
              Object: {nodeDatum.attributes.Object}
            </text>
            {/* Cost + Rows */}
            <text fill="#475569" x="0" y="33" textAnchor="middle" fontSize="10">
              Cost: {nodeDatum.attributes.Cost} | Rows:{" "}
              {nodeDatum.attributes.Rows}
            </text>
          </g>
        )}
        styles={{
          links: {
            stroke: "#93c5fd",
            strokeWidth: 2,
          },
        }}
      />
    </div>
  );
}
