import Table from "./Table";
import states from "../../data/statesList";
import { randomFloat } from "../../utils";

// Compare our two chosen Democratic v. Republican states' early voting stats
interface VoterRegistrationComparisonTableItem {
    id: number,
    state: string,
    VEP: number,
    totalReg: number,
    totalRegPercent: number,
    turnout: number,
    turnoutPercent: number
}

const fakeData: VoterRegistrationComparisonTableItem[] = states
  .filter(s => s === "Massachusetts" || s === "Oklahoma")
  .map((state, i) => {
    const VEP = Math.floor(500000 + Math.random() * 2000000);
    const totalReg = Math.floor(randomFloat(0.29039851, 0.8308914) * VEP);
    const totalRegPercent = totalReg/VEP * 100;
    const turnout = Math.floor(randomFloat(0.378319075, 0.728489) * totalReg);
    const turnoutPercent = turnout/totalReg * 100

    return {
      id: i,
      state,
      VEP,
      totalReg,
      totalRegPercent,
      turnout,
      turnoutPercent
    };
  });


const VoterRegistrationComparisonTable = () => {
    return (<div className="card bg-base-200 shadow-sm m-3 overflow-auto flex flex-col">
                <figure className="flex-grow p-3 pb-0">
                    <Table
                    fields={[
                        "state",
                        "VEP",
                        "totalReg",
                        "totalRegPercent",
                        "turnout",
                        "turnoutPercent"
                    ]}
                    headers={{
                        state: "State",
                        VEP: "Voting Eligible Population",
                        totalReg: "Total Registered Voters",
                        totalRegPercent: "Voter Registration Rate",
                        turnout: "Voter Turnout Total",
                        turnoutPercent: "Voter Turnout Rate"
                    }}
                    data={fakeData}
                    rowKey={"id"}
                    pageSize={2}
                    renderers={{
                        VEP: (value: unknown) => (value as number).toLocaleString(),
                        totalReg: (value: unknown) => (value as number).toLocaleString(),
                        totalRegPercent: (value: unknown) => `${(value as number).toFixed(2)}%`,
                        turnout: (value: unknown) => (value as number).toLocaleString(),
                        turnoutPercent: (value: unknown) => `${(value as number).toFixed(2)}%`,

                    }}/>
                </figure>
                <div className="card-body flex-grow-0">
                    <h2 className="card-title"> Voter Registration Comparison</h2>
                    <p> 
                        A comparison of voter registration statistics between a Republican dominated state (Oklahoma) and a Democrat dominated state (Massachusetts). We use voter eligible population (VEP) numbers from the <a href="https://election.lab.ufl.edu/2024-general-election-turnout/">UF Election Project</a>.
                    </p>
                </div>
            </div>
    );
}


/* EAVS Columns
F1a: total votes counted
F1d: mail-in voting (will count as early)
F1f: In-person early voting 
*/
export default VoterRegistrationComparisonTable;