import "./App.css";
import USMap from "./components/USMap";

function App() {
	return (<div style={{ display: "flex", width: "100vw", height: "100vh" }}>
  				<div style={{ flex: 1, position: "relative" }}>
    				<USMap /> {/* This will handle zooming */}
  				</div>
  				<div style={{ flex: 1, borderLeft: "1px solid #ccc" }}>
    				{/* Right-side content will go here later */}
  				</div>
			</div>);

}

export default App;
