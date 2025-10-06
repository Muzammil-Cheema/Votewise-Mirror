import { useMemo, useState } from "react";
import Table from "./Table";

type Party = "D" | "R";
type VoterRow = { id: string; fullName: string; party: Party };

// Simple in-memory cache so each county's rows are generated once per session
const voterCache = new Map<string, VoterRow[]>();

const FIRST = [
  "Ava","Liam","Mia","Noah","Olivia","Ethan","Emma","Lucas","Sophia","Aiden",
  "Isabella","Mason","Amelia","Logan","Harper","Elijah","Evelyn","James","Abigail","Benjamin"
];
const LAST = [
  "Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Rodriguez","Martinez",
  "Hernandez","Lopez","Gonzalez","Wilson","Anderson","Thomas","Taylor","Moore","Jackson","Martin"
];

function generateVotersRandom(total = 2500, demShare = 0.5): VoterRow[] {
  // Uses Math.random() only during this one-time generation
  const rows: VoterRow[] = [];
  for (let i = 0; i < total; i++) {
    const party: Party = Math.random() < demShare ? "D" : "R";
    const first = FIRST[Math.floor(Math.random() * FIRST.length)];
    const last = LAST[Math.floor(Math.random() * LAST.length)];
    // id unique enough for display purposes
    rows.push({
      id: `rnd-${i}-${Math.floor(Math.random() * 1e9)}`,
      fullName: `${first} ${last}`,
      party,
    });
  }
  return rows;
}

export default function ActiveVoters({
  unitId,
  unitName,
  pageSize = 100,
}: {
  unitId: string;   // used as cache key (e.g., "Oklahoma::Tulsa")
  unitName: string; // e.g., "Tulsa County, Oklahoma"
  pageSize?: number;
}) {
  // Generate once per unitId, then lock via cache
  const allRows = useMemo(() => {
    if (!unitId) return [];
    const cached = voterCache.get(unitId);
    if (cached) return cached;
    const rows = generateVotersRandom(2500, 0.5);
    voterCache.set(unitId, rows);
    return rows;
  }, [unitId]);

  const [partyFilter, setPartyFilter] = useState<"ALL" | Party>("ALL");
  const rows =
    partyFilter === "ALL" ? allRows : allRows.filter((r) => r.party === partyFilter);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-slate-600">
          Registered voters — <span className="font-medium">{unitName}</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">Party:</label>
          <select
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value as any)}
            className="rounded-md border border-slate-300 px-2 py-1 text-sm"
          >
            <option value="ALL">All</option>
            <option value="D">Democratic</option>
            <option value="R">Republican</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-hidden rounded-xl border border-slate-200">
        <Table<VoterRow>
          data={rows}
          rowKey="id"
          pagination
          pageSize={pageSize}
          fields={["party","fullName"]}
          headers={{ party: "Party", fullName: "Full Name" }}
          renderers={{
            party: (v) => (
              <span className={String(v) === "D" ? "text-blue-600 font-medium" : "text-red-600 font-medium"}>
                {String(v)}
              </span>
            ),
          }}
          style={{ height: "100%" }}
        />
      </div>
    </div>
  );
}

