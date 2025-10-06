const RegistrationComparison = () => {
  const mockData = [
    { state: "Massachusetts", regRate: "44.5%", turnout: "56.9%" },
    { state: "Oklahoma", regRate: "35.6%", turnout: "53.1%" },
  ];

  return (
    <div className="bg-gray-900 text-white rounded-xl p-4">
      <h2 className="text-lg font-semibold mb-3">Registration Comparison (GUI-21)</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700">
            <th>State</th><th>Registration Rate</th><th>Turnout</th>
          </tr>
        </thead>
        <tbody>
          {mockData.map((r, i) => (
            <tr key={i} className="border-b border-gray-800">
              <td>{r.state}</td><td>{r.regRate}</td><td>{r.turnout}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RegistrationComparison;