const mockVoters = [
  { name: "Jane Doe", party: "D" },
  { name: "John Smith", party: "R" },
  { name: "Alex Lee", party: "U" },
];

const VoterListDrawer = () => {
  return (
    <div className="bg-gray-900 text-white rounded-xl p-4">
      <h2 className="text-lg font-semibold mb-3">Registered Voters (GUI-19)</h2>
      <p className="text-gray-400 text-sm mb-2">List preview for selected EAVS unit.</p>
      <ul className="text-sm space-y-1">
        {mockVoters.map((v, i) => (
          <li key={i} className="flex justify-between">
            <span>{v.name}</span>
            <span className={
              v.party === "D" ? "text-blue-400" : v.party === "R" ? "text-red-400" : "text-gray-400"
            }>{v.party}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default VoterListDrawer;