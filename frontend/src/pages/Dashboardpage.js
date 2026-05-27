import { useEffect, useState } from "react"; 
import Charts from "../components/Charts"; 
import { API_BASE_URL } from "../api"; 
import "../styles/dashboard.css"; 
import RecordsTable from "../components/RecordsTable";

function Dashboardpage() {
const [datasets, setDatasets] = useState([]); const [datasetId, setDatasetId] = useState(""); const [realtimeMetrics, setRealtimeMetrics] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(null); const [filteredMetrics, setFilteredMetrics] = useState(null);
/* ================= KPI CALCULATIONS ================= */
const total = filteredMetrics?.total_records ?? realtimeMetrics?.metrics?.total_records ?? 0;
const success = filteredMetrics?.success_count ?? realtimeMetrics?.metrics?.success_count ?? 0;
const failed = filteredMetrics?.failed_count ?? realtimeMetrics?.metrics?.failed_count ?? 0;
const sent = filteredMetrics?.sent_count ?? realtimeMetrics?.metrics?.sent_count ?? 0;
const successPercent = total ? ((success / total) * 100).toFixed(1) : 0;
const failurePercent = total ? ((failed / total) * 100).toFixed(1) : 0;
const sentPercent = total ? ((sent / total) * 100).toFixed(1) : 0;
const totalRetries = filteredMetrics?.total_retries ?? realtimeMetrics?.metrics?.total_retries ?? 0;
const avgRetries = filteredMetrics?.average_retries ?? realtimeMetrics?.metrics?.average_retries ?? 0;
const highRetryRecords = filteredMetrics?.high_retry_records ?? realtimeMetrics?.metrics?.high_retry_records ?? 0;

useEffect(() => {
fetch(`${API_BASE_URL}/datasets/`)
  .then((res) => {
    if (!res.ok) throw new Error("Failed to load datasets");
    return res.json();
  })
  .then((data) => {
 
    setDatasets(data);
 
    if (data.length > 0) {
      setDatasetId(data[0].id);
    }
 
    setLoading(false);
 
  })
  .catch((error) => {
 
    console.error(error);
    setError("Unable to load datasets.");
    setLoading(false);
 
  });
}, []);
/* ================= LOAD METRICS ================= */
useEffect(() => {
if (!datasetId) return;
 
fetch(`${API_BASE_URL}/datasets/${datasetId}/metrics/`)
  .then((res) => res.json())
  .then((data) => {
 
    setRealtimeMetrics(data);
 
  })
  .catch((error) => console.error(error));
}, [datasetId]);
/* ================= DATASET CHANGE ================= */
const handleDatasetChange = (e) => {
setDatasetId(e.target.value);
};
/* ================= LOADING ================= */
if (loading && datasets.length === 0) {
return (
 
  <div className="dashboard-container">
 
    <div className="loading-state">
 
      <div className="spinner"></div>
      <p>Loading dashboard...</p>
 
    </div>
 
  </div>
 
);
}
/* ================= ERROR ================= */
if (error) {
return (
 
  <div className="dashboard-container">
 
    <div className="loading-state">
 
      <div className="error-icon">⚠️</div>
      <p>{error}</p>
 
    </div>
 
  </div>
 
);
}
/* ================= UI ================= */
return (
<div className="dashboard-container">
 
  {/* ================= HERO ================= */}
 
  <div className="dashboard-hero">
 
    <div className="hero-content">
 
      <h1>📊 Data Analytics Dashboard</h1>
      <p>Real-time insights and analytics platform</p>
 
    </div>
 
    <div className="hero-actions">
 
      <select
        className="dataset-selector"
        value={datasetId}
        onChange={handleDatasetChange}
      >
 
        <option value="">-- Select Dataset --</option>
 
        {datasets.map((ds) => (
 
          <option key={ds.id} value={ds.id}>
            {ds.name}
          </option>
 
        ))}
 
      </select>
 
    </div>
 
  </div>
 
  {/* ================= KPI GRID ================= */}
 
  {realtimeMetrics && (
 
    <div className="kpi-grid">
 
      {/* Total Records */}
 
      <div className="kpi-card total">
 
        <div className="kpi-content">
 
          <h4>Total Records</h4>
          <h2>{total}</h2>
 
        </div>
 
      </div>
 
      {/* Success */}
 
      <div className="kpi-card success">
 
        <div className="kpi-content">
 
          <h4>Success</h4>
          <h2>{success} ({successPercent}%)</h2>
 
        </div>
 
      </div>
 
      {/* Failed */}
 
      <div className="kpi-card failed">
 
        <div className="kpi-content">
 
          <h4>Failed</h4>
          <h2>{failed} ({failurePercent}%)</h2>
 
        </div>
 
      </div>
 
      {/* Sent */}
 
      <div className="kpi-card sent">
 
        <div className="kpi-content">
 
          <h4>Sent</h4>
          <h2>{sent} ({sentPercent}%)</h2>
 
        </div>
 
      </div>
 
      {/* Total Retries */}
 
      <div className="kpi-card retries">
 
        <div className="kpi-content">
 
          <h4>Total Retries</h4>
          <h2>{totalRetries}</h2>
 
        </div>
 
      </div>
 
      {/* Average Retries */}
 
      <div className="kpi-card avg">
 
        <div className="kpi-content">
 
          <h4>Average Retries</h4>
          <h2>{avgRetries}</h2>
 
        </div>
 
      </div>
 
  
      {/* High Retry Records */}
 
      <div className="kpi-card high-retry">
 
        <div className="kpi-content">
 
          <h4>High Retry Records</h4>
          <h2>{highRetryRecords}</h2>
 
        </div>
 
      </div>

      <div className="kpi-card highest-user">
 
        <div className="kpi-content">
 
          <h4>Highest Records User</h4>
          <h2>{filteredMetrics?.highest_records_user??realtimeMetrics?.metrics?.highest_records_user??"N/A"}</h2>
 
       
 
 
        </div>
 
      </div>
 
     
    </div>
 
  )}
 
  {/* ================= CHARTS ================= */}
 
  {datasetId ? (
 
    <div className="charts-section">
 
      <Charts
        datasetId={datasetId}
        setFilteredMetrics={setFilteredMetrics}
      />
 
    </div>
 
  ) : (
 
    <div className="empty-state">
 
      <div className="empty-icon">📭</div>
 
      <h3>No Dataset Selected</h3>
 
      <p>Select a dataset to view analytics</p>
 
    </div>
 
  )}
 
</div>
);
}
export default Dashboardpage;