import { useEffect, useState } from "react";
import { API_BASE_URL } from "../api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Bar, Line, Pie } from "react-chartjs-2";
import "../styles/charts.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

function Charts({ datasetId, setFilteredMetrics }) {
  const [records, setRecords] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [filters, setFilters] = useState({
    user: "",
    status: "",
    retries: "",
    email_id: "",
  });

  const [aggregation, setAggregation] = useState("count");

  const [options, setOptions] = useState({
    users: [],
    statuses: [],
    retries: [],
  });

  const [loading, setLoading] = useState(true);

  

  useEffect(() => {
    if (!datasetId) return;

    fetch(`${API_BASE_URL}/datasets/${datasetId}/data/?all=true`)
      .then((res) => res.json())
      .then((data) => {
        const recs = data.records || [];
        setRecords(recs);
        setFilteredData(recs);

        setOptions({
          users: [...new Set(recs.map(r => r.user ?? "Unknown"))],
          statuses: [...new Set(recs.map(r => r.status ?? "Unknown"))],
          retries: [...new Set(recs.map(r => r.retries ?? 0))],
        });

        setLoading(false);
      });
  }, [datasetId]);

  

  const handleApply = () => {
    const result = records.filter(r =>
      (!filters.user || r.user === filters.user) &&
      (!filters.status || r.status === filters.status) &&
      (!filters.retries || r.retries === Number(filters.retries)) &&
      (!filters.email_id || String(r.email_id).includes(filters.email_id))
    );

    setFilteredData(result);

    const total = result.length;

    // const totalRetries = result.reduce((sum, r) => {
    //   const val = Number(r.retries);
    //   return sum + (isNaN(val) ? 0 : val);
    // }, 0);
    // const total = result.length;
 
const totalRetries = result.reduce((sum, r) => {
  const val = Number(r.retries);
  return sum + (isNaN(val) ? 0 : val);
}, 0);
 
/* ✅ USER CALCULATIONS */
 
const userCounts = {};
 
result.forEach((r) => {
  const user = r.user || "Unknown";
 
  if (!userCounts[user]) {
    userCounts[user] = 0;
  }
 
  userCounts[user] += 1;
});
 
const uniqueUsers = Object.keys(userCounts).length;
 
const highestUser = Object.keys(userCounts).reduce(
  (a, b) => (userCounts[a] > userCounts[b] ? a : b),
  Object.keys(userCounts)[0]
);
 
const highestUserCount = userCounts[highestUser] || 0;
 
const avgRetriesPerUser =
  uniqueUsers > 0
    ? (totalRetries / uniqueUsers).toFixed(2)
    : 0;

    if (setFilteredMetrics) {
      setFilteredMetrics({
        total_records: total,
        average_retries: total ? (totalRetries / total).toFixed(2) : 0,
        success_count: result.filter(r => r.status === "success").length,
        failed_count: result.filter(r => r.status === "failed").length,
        sent_count: result.filter(r => r.status === "sent").length,
      });
    }
  };

  

  const handleReset = () => {
    setFilters({
      user: "",
      status: "",
      retries: "",
      email_id: "",
    });

    setFilteredData(records);
    setAggregation("count");

    if (setFilteredMetrics) setFilteredMetrics(null);
  };

  

const buildAgg = (key) => {
 
  const map = {};
 
  filteredData.forEach((r) => {
 
    let keyValue = r[key];
 
    
    if (
      keyValue === null ||
      keyValue === undefined ||
      keyValue === ""
    ) {
      keyValue = "Unknown";
    }
 
    
    keyValue = String(keyValue).trim();
 
    
    if (key === "retries") {
      keyValue = Number(keyValue);
    }
 
    if (!map[keyValue]) {
      map[keyValue] = {
        count: 0,
        sum: 0,
      };
    }
 
    const retryValue = Number(r.retries);
 
    map[keyValue].count += 1;
 
    map[keyValue].sum += isNaN(retryValue)
      ? 0
      : retryValue;
  });
 
  
  const labels = Object.keys(map).filter(
    (label) =>
      label !== "undefined" &&
      label !== "null" &&
      label !== ""
  );
 
  const values = labels.map((k) => {
 
    if (aggregation === "sum") {
      return map[k].sum;
    }
 
    if (aggregation === "average") {
      return map[k].count
        ? (map[k].sum / map[k].count).toFixed(2)
        : 0;
    }
 
    return map[k].count;
  });
 
  return {
    labels,
    values,
  };
};
 

  const statusData = buildAgg("status");
  const userData = buildAgg("user");
  const retryData = buildAgg("retries");

  if (loading) return <div>Loading...</div>;

  

  const pieColors = [
    "#f2bb07", 
    "#08b6f5", 
    "#05a4f9", 
    "#9e01f3", 
    "#f2bb07", 
  ];

  

  return (
    <div className="analytics-container">

      
      <div className="records-filter-row">
        <select onChange={(e)=>setFilters({...filters,user:e.target.value})}>
          <option value="">All Users</option>
          {options.users.map(u => <option key={u}>{u}</option>)}
        </select>

        <select onChange={(e)=>setFilters({...filters,status:e.target.value})}>
          <option value="">All Status</option>
          {options.statuses.map(s => <option key={s}>{s}</option>)}
        </select>

        <select onChange={(e)=>setFilters({...filters,retries:e.target.value})}>
          <option value="">All Retries</option>
          {options.retries.map(r => <option key={r}>{r}</option>)}
        </select>

        <input
          placeholder="Email ID"
          value={filters.email_id}
          onChange={(e)=>setFilters({...filters,email_id:e.target.value})}
        />

        <select value={aggregation} onChange={(e)=>setAggregation(e.target.value)}>
          <option value="count">Count</option>
          <option value="sum">Sum</option>
          <option value="average">Average</option>
        </select>

        <button className="apply-btn" onClick={handleApply}>Apply</button>
        <button className="reset-btn" onClick={handleReset}>Reset</button>
      </div>

      
      <div className="charts-master-grid">

        
        <div className="chart-wrapper small-chart">
          <h3>Status ({aggregation.toUpperCase()})</h3>
          <Pie data={{
            labels: statusData.labels,
            datasets: [{
              data: statusData.values,
              backgroundColor: pieColors,
              

            }]
          }} 
          width={400}
          height={400}
              />
        </div>

        
        <div className="chart-wrapper small-chart">
          <h3>User ({aggregation.toUpperCase()})</h3>
          <Bar data={{
            labels: userData.labels,
            datasets: [{
               data: userData.values,
              backgroundColor: "#2baa8e",
              borderRadius: 5,
              label:`User ${aggregation.toUpperCase()}`,
            }]
          }} />
        </div>

        
        <div className="chart-wrapper small-chart">
          <h3>Retries ({aggregation.toUpperCase()})</h3>
          <Line data={{
            labels: retryData.labels,
            datasets: [{
              data: retryData.values,
              borderColor: "#6366f1",
              backgroundColor: "rgba(99,102,241,0.2)",
              fill: true,
              tension: 0.3,
              pointBackgroundColor: "#4f46e5",
              label:`Retries ${aggregation.toUpperCase()}`,
            }]
          }} />
        </div>

      </div>
      
    </div>

  
  );
}

export default Charts;
