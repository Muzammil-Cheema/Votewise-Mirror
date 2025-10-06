import { useState } from "react";
import InteractiveMap from "../MapExplorer/InteractiveMap";

// ---- mock data shared by table (keep or replace later) ----
const mockData = [
  { id: "A", unit: "County A", total: 12345, dem: 6000, rep: 5000, unaff: 1345, regRate: 0.61 },
  { id: "B", unit: "County B", total: 9876,  dem: 4000, rep: 5100, unaff: 776,  regRate: 0.45 },
  { id: "C", unit: "County C", total: 8000,  dem: 3000, rep: 4000, unaff: 1000, regRate: 0.52 },
  { id: "D", unit: "County D", total: 5600,  dem: 2200, rep: 2800, unaff: 600,  regRate: 0.73 },
  { id: "E", unit: "County E", total: 4200,  dem: 1100, rep: 2700, unaff: 400,  regRate: 0.86 },
  { id: "F", unit: "County F", total: 15000, dem: 7200, rep: 6800, unaff: 1000, regRate: 0.28 },
];

const VoterRegistration = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedCounty, setSelectedCounty] = useState<string | null>(null);

  return (
    <div className="w-screen h-screen bg-gray-950 text-white p-6 overflow-hidden flex flex-col">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-4">Voter Registration (GUI-17)</h1>

      {/* Row: map at left, table at right — fills remaining viewport height */}
      <div className="flex w-full h-[calc(100vh-8rem)] gap-6 items-stretch">
        {/* ---------------- Map Panel ---------------- */}
        <div className="flex-1 bg-gray-900 rounded-xl p-4 min-w-0 flex flex-col">
          <h2 className="text-lg font-semibold mb-3">Voter Registration Choropleth</h2>

          {/* MAP CONTAINER: fills all vertical space in this panel */}
          <div className="flex-1 relative rounded-lg bg-gray-800 overflow-hidden">
            {/* Important: make InteractiveMap root use w-full h-full */}
            <InteractiveMap
              selectedState={selectedState}
              selectedCounty={selectedCounty}
              setSelectedState={setSelectedState}
              setSelectedCounty={setSelectedCounty}
            />
          </div>

          {/* Legend under map */}
          <div className="flex justify-center gap-3 mt-3 text-xs flex-wrap">
            <Legend color="#3b82f6" label="<30%" />
            <Legend color="#60a5fa" label="30–50%" />
            <Legend color="#facc15" label="50–70%" />
            <Legend color="#f97316" label="70–85%" />
            <Legend color="#dc2626" label=">85%" />
          </div>
        </div>

        {/* ---------------- Table Panel ---------------- */}
        <div className="flex-1 bg-gray-900 rounded-xl p-4 min-w-0 flex flex-col overflow-hidden">
          <h2 className="text-lg font-semibold mb-3">Registered Voters by Unit</h2>

          {/* Scrollable table area fills the column */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-left">
                  <th>Unit</th>
                  <th>Total</th>
                  <th className="text-blue-400">Dem</th>
                  <th className="text-red-400">Rep</th>
                  <th>Unaff</th>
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
        </div>
      </div>

      {/* Details footer (optional) */}
      {selected && (
        <div className="mt-4 bg-gray-800 rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-2">
            Details for {mockData.find((u) => u.id === selected)?.unit}
          </h3>
          <p>
            Registration Rate:{" "}
            <span className="font-semibold">
              {(((mockData.find((u) => u.id === selected)?.regRate) ?? 0) * 100).toFixed(1)}%
            </span>
          </p>
          <p className="text-sm text-gray-400 mt-1">(Click another unit to update)</p>
        </div>
      )}
    </div>
  );
};

const Legend = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
    <span>{label}</span>
  </div>
);

export default VoterRegistration;