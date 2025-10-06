// src/components/MapExplorer/RegionDetails.tsx
import { Undo2 } from "lucide-react";
import { Bar } from "react-chartjs-2";
import { Link } from "react-router";
import { useState } from "react";
import ActiveVoters from "../Visualizations/ActiveVoters";

interface RegionDetailsProps {
  selectedState: string | null;
  selectedCounty: string | null;
  setSelectedState: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedCounty: React.Dispatch<React.SetStateAction<string | null>>;
}

const RegionDetails = ({
  selectedState,
  selectedCounty,
  setSelectedState,
  setSelectedCounty,
}: RegionDetailsProps) => {
  const [showOkVoters, setShowOkVoters] = useState(false);

  const isOklahoma = (selectedState ?? "").trim().toLowerCase() === "oklahoma";

  const exitRegionDetails = () => {
    setSelectedState(null);
    setSelectedCounty(null);
    setShowOkVoters(false);
  };

  const unitReady = isOklahoma && !!selectedCounty;
  const unitId = unitReady ? `Oklahoma::${selectedCounty}` : "";
  const unitName = unitReady ? `${selectedCounty} County, Oklahoma` : "";

  return (
    <div
      className={`${
        selectedState ? "" : "-translate-x-full"
      } transition-transform duration-500 ease-in-out absolute top-0 left-0 w-auto h-full z-[450] p-4 bg-base-300 flex flex-col gap-4`}
    >
      {/* Header */}
      <div className="w-full font-bold flex items-center">
        <div className="flex-1 text-start">
          <Undo2 className="cursor-pointer" onClick={exitRegionDetails} />
        </div>
        <div className="flex-1 text-center whitespace-nowrap">
          {selectedCounty ? `${selectedCounty} County, ` : ""}
          {selectedState}
        </div>
        <div className="flex-1 text-end" />
      </div>

      {/* Oklahoma-only toggle buttons */}
      {isOklahoma && (
        <div className="flex gap-2">
          {!showOkVoters ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowOkVoters(true)}
            >
              Show Registered Voter Information
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowOkVoters(false)}
            >
              Back to Summary
            </button>
          )}
        </div>
      )}

      {/* VIEW SWITCH: graphs (default) OR voter list (when toggled) */}
      {!showOkVoters ? (
        <>
          <div className="flex flex-col gap-2">
            <h3 className="font-bold">Voting History</h3>
            <Bar
              style={{ minWidth: "512px" }}
              data={{
                labels: ["2016", "2020", "2024"],
                datasets: [
                  {
                    label: "Dem",
                    data: [Math.random() * 100, Math.random() * 100, Math.random() * 100],
                    backgroundColor: "rgba(54, 162, 235, 0.7)",
                  },
                  {
                    label: "Rep",
                    data: [Math.random() * 100, Math.random() * 100, Math.random() * 100],
                    backgroundColor: "rgba(255, 99, 132, 0.7)",
                  },
                ],
              }}
              options={{ responsive: true, scales: { y: { beginAtZero: true, max: 100 } } }}
            />
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-bold">Turnout History</h3>
            <Bar
              style={{ minWidth: "512px" }}
              data={{
                labels: ["2016", "2020", "2024"],
                datasets: [
                  {
                    label: "Turnout %",
                    data: [Math.random() * 100, Math.random() * 100, Math.random() * 100],
                    backgroundColor: "rgba(150, 150, 150, 0.7)",
                  },
                ],
              }}
              options={{ responsive: true, scales: { y: { beginAtZero: true, max: 100 } } }}
            />
          </div>
        </>
      ) : (
        <>
          {!selectedCounty && (
            <div className="rounded-md border border-dashed p-3 text-sm text-slate-600 bg-base-200">
              Click a county on the map to view its registered voters.
            </div>
          )}

          {unitReady && (
            <div className="flex flex-col gap-2">
              <h3 className="font-bold">Registered Voters</h3>
              <div className="h-[48vh] min-w-[512px]">
                <ActiveVoters unitId={unitId} unitName={unitName} />
              </div>
            </div>
          )}
        </>
      )}

      {/* Footer */}
      {selectedState && (
        <div className="mt-auto flex flex-col gap-2">
          <Link to={`/state/${encodeURIComponent(selectedState)}`}>
            <button type="button" className="btn btn-primary w-full">
              Full {selectedState} Report
            </button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default RegionDetails;
