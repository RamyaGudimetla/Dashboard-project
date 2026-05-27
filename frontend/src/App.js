import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Uploadpage from "./pages/Uploadpage";
import Dashboardpage from "./pages/Dashboardpage";
import DatasetDetailspage from "./pages/DatasetDetailspage";

import Navbar from "./components/Navbar";
import "./styles/layout.css";
import "./styles/charts.css";

function App() {
  return (
    <Router>
      <div className="main-section">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboardpage />} />
          <Route path="/upload" element={<Uploadpage />} />
          <Route path="/datasets" element={<DatasetDetailspage />} />
          <Route path="/dataset/:id" element={<DatasetDetailspage />} />
        
          
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  );
}
export default App;
