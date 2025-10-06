import { useState } from "react";

// -------------------------------------------------------
// Shared mock data (counties with registration + party info)
// -------------------------------------------------------
const mockData = [
  { id: "A", unit: "County A", total: 12345, dem: 6000, rep: 5000, unaff: 1345, regRate: 0.61 },
  { id: "B", unit: "County B", total: 9876,  dem: 4000, rep: 5100, unaff: 776,  regRate: 0.45 },
  { id: "C", unit: "County C", total: 8000,  dem: 3000, rep: 4000, unaff: 1000, regRate: 0.52 },
  { id: "D", unit: "County D", total: 5600,  dem: 2200, rep: 2800, unaff: 600,  regRate: 0.73 },
  { id: "E", unit: "County E", total: 4200,  dem: 1100, rep: 2700, unaff: 400,  regRate: 0.86 },
  { id: "F", unit: "County F", total: 15000, dem: 7200, rep: 6800, unaff: 1000, regRate: 0.28 },
];

// helper to map registration rate → color
const getColor = (r: number) => {
  if (r < 0.3) return "#3b82f6"; // blue
  if (r < 0.5) return "#60a5fa";
  if (r < 0.7) return "#facc15";
  if (r < 0.85) return "#f97316";
  return "#dc2626"; // red
};

// -------------------------------------------------------
// Main component
// -------------------------------------------------------
const VoterRegistration = () => {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="p-6 flex flex-col gap-6 bg-gray-950 text-white min-h-screen">
      <h1 className="text-2xl font-bold">Voter Registration (GUI-17)</h1>

      {/* ---------- Choropleth Mock ---------- */}
      <div className="bg-gray-900 rounded-xl p-4 flex flex-col items-center">
        <h2 className="text-lg font-semibold mb-3">Voter Registration Choropleth</h2>
        <div className="relative w-full max-w-lg h-80 bg-gray-800 rounded-lg grid grid-cols-3 gap-2 p-2">
          {mockData.map((u) => (
            <div
              key={u.id}
              onClick={() => setSelected(u.id)}
              style={{ backgroundColor: getColor(u.regRate) }}
              className={`flex items-center justify-center text-sm font-semibold cursor-pointer transition-transform rounded ${
                selected === u.id ? "ring-2 ring-yellow-400 scale-105" : "hover:scale-105"
              }`}
            >
              {u.unit.split(" ")[1]}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-3 mt-4 text-xs">
          <Legend color="#3b82f6" label="<30%" />
          <Legend color="#60a5fa" label="30–50%" />
          <Legend color="#facc15" label="50–70%" />
          <Legend color="#f97316" label="70–85%" />
          <Legend color="#dc2626" label=">85%" />
        </div>
      </div>

      {/* ---------- Registration Table ---------- */}
      <div className="bg-gray-900 rounded-xl p-4 h-96 overflow-y-auto">
        <h2 className="text-lg font-semibold mb-3">Registered Voters by Unit</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700 text-left">
              <th>Unit</th><th>Total</th><th className="text-blue-400">Dem</th><th className="text-red-400">Rep</th><th>Unaff</th>
            </tr>
          </thead>
          <tbody>
            {mockData.map((r) => (
              <tr
                key={r.id}
                onClick={() => setSelected(r.id)}
                className={`border-b border-gray-800 cursor-pointer ${
                  selected === r.id ? "bg-gray-800" : "hover:bg-gray-900"
                }`}
              >
                <td>{r.unit}</td>
                <td>{r.total.toLocaleString()}</td>
                <td className="text-blue-400">{r.dem.toLocaleString()}</td>
                <td className="text-red-400">{r.rep.toLocaleString()}</td>
                <td>{r.unaff.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- Tooltip / Info ---------- */}
      {selected && (
        <div className="bg-gray-800 rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-2">Details for {mockData.find(u => u.id === selected)?.unit}</h3>
          <p>
            Registration Rate:{" "}
            <span className="font-semibold">
              {(mockData.find(u => u.id === selected)?.regRate! * 100).toFixed(1)}%
            </span>
          </p>
          <p className="text-sm text-gray-400 mt-1">(Click another unit to update)</p>
        </div>
      )}
    </div>
  );
};

// Small legend helper component
const Legend = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <div className="w-4 h-4 rounded" style={{ backgroundColor: color }}></div>
    <span>{label}</span>
  </div>
);

export default VoterRegistration;