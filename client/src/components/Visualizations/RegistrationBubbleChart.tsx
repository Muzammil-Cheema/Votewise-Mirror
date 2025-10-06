const RegistrationBubbleChart = () => {
  return (
    <div className="bg-gray-900 text-white rounded-xl p-4 h-96 flex flex-col items-center justify-center">
      <h2 className="text-lg font-semibold mb-2">Bubble Chart (GUI-18)</h2>
      <p>Placeholder bubble chart comparing party dominance by census block.</p>
      <div className="flex gap-3 mt-4">
        <div className="w-6 h-6 bg-blue-500 rounded-full" />
        <div className="w-6 h-6 bg-red-500 rounded-full" />
      </div>
    </div>
  );
};

export default RegistrationBubbleChart;