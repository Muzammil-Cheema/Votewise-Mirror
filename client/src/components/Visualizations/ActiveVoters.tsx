import { useMemo, useState } from "react";
import Table from "./Table";

type Party = "D" | "R";
type VoterRow = { id: string; fullName: string; party: Party };

function xmur3(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Ava","Liam","Mia","Noah","Olivia","Ethan","Emma","Lucas","Sophia","Aiden",
  "Isabella","Mason","Amelia","Logan","Harper","Elijah","Evelyn","James","Abigail","Benjamin"];
const LAST = ["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Rodriguez","Martinez",
  "Hernandez","Lopez","Gonzalez","Wilson","Anderson","Thomas","Taylor","Moore","Jackson","Martin"];
const pick = <T,>(rng: () => number, arr: T[]) => arr[Math.floor(rng() * arr.length) % arr.length];

function generateVoters(seedKey: string, total = 2500, demShare = 0.5): VoterRow[] {
  const seed = xmur3(seedKey)();
  const rng = mulberry32(seed);
  const rows: VoterRow[] = [];
  for (let i = 0; i < total; i++) {
    const party: Party = rng() < demShare ? "D" : "R";
    rows.push({
      id: `${seedKey}-${i}`,
      fullName: `${pick(rng, FIRST)} ${pick(rng, LAST)}`,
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
  unitId: string;   // seed for dummy data (we’ll pass "Oklahoma::<County>")
  unitName: string; // e.g., "Tulsa County, Oklahoma"
  pageSize?: number;
}) {
  const [partyFilter, setPartyFilter] = useState<"ALL" | Party>("ALL");

  const allRows = useMemo(() => generateVoters(unitId, 2500, 0.5), [unitId]);
  const rows = partyFilter === "ALL" ? allRows : allRows.filter(r => r.party === partyFilter);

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
