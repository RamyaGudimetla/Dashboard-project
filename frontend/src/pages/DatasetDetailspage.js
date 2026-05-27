import { useEffect, useState } from "react";
import { API_BASE_URL } from "../api";
import "../styles/dataset.css";

function DatasetDetailspage() {

  const [datasets, setDatasets] = useState([]);
  const [data, setData] = useState([]);
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [selectedDatasetId, setSelectedDatasetId] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  
  const [userFilter, setUserFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [retryFilter, setRetryFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");

  
  const [users, setUsers] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [retriesList, setRetriesList] = useState([]);
  const [emails, setEmails] = useState([]);

  const [error, setError] = useState(null);

  
  useEffect(() => {
    fetch(`${API_BASE_URL}/datasets/`)
      .then((res) => res.json())
      .then((res) => {
        
        const sorted = [...res].sort((a, b) => a.id - b.id);
        setDatasets(sorted);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load datasets.");
      });
  }, []);

  
  const loadDatasetDetails = (id) => {
    fetch(`${API_BASE_URL}/datasets/${id}/data/?all=true`)
      .then((res) => res.json())
      .then((res) => {
        const records = res.records;
        setData(records);

        
        setUsers([...new Set(records.map(r => r.user).filter(Boolean))].sort());
        setStatuses([...new Set(records.map(r => r.status).filter(Boolean))].sort());

        setRetriesList(
          [...new Set(
            records
              .map(r => r.retries)
              .filter(v => v !== null && v !== undefined)
          )].sort((a, b) => a - b)
        );

        setEmails(
          [...new Set(records.map(r => r.email_id).filter(Boolean))]
            .sort((a, b) => a - b)
        );
      });

    fetch(`${API_BASE_URL}/datasets/${id}/`)
      .then((res) => res.json())
      .then(setDatasetInfo);

    setSelectedDatasetId(id);
  };

  
  const handleView = (id) => {
    setShowDetails(true);
    loadDatasetDetails(id);
  };

  
  const handleDelete = (id) => {
    if (!window.confirm("Delete this dataset?")) return;

    fetch(`${API_BASE_URL}/datasets/${id}/delete/`, {
      method: "DELETE",
    }).then((res) => {
      if (res.ok) {
        setDatasets(prev => prev.filter(d => d.id !== id));
      }
    });
  };

  
  const handleApply = () => {
    if (!selectedDatasetId) return;

    fetch(`${API_BASE_URL}/datasets/${selectedDatasetId}/data/?all=true`)
      .then((res) => res.json())
      .then((res) => {

        let filtered = res.records;

        if (userFilter) {
          filtered = filtered.filter(item => item.user === userFilter);
        }

        if (statusFilter) {
          filtered = filtered.filter(item => item.status === statusFilter);
        }

        if (retryFilter !== "") {
          filtered = filtered.filter(
            item => String(item.retries) === String(retryFilter)
          );
        }

        if (emailFilter) {
  filtered = filtered.filter(
    item => String(item.email_id) === String(emailFilter)
  );
}


        setData(filtered);
      });
  };

  const handleReset = () => {
    setUserFilter("");
    setStatusFilter("");
    setRetryFilter("");
    setEmailFilter("");

    if (selectedDatasetId) {
      loadDatasetDetails(selectedDatasetId);
    }
  };

  return (
    <div className="dataset-page">

      
      {!showDetails && (
        <div className="dataset-list-card">
          <h1>Datasets</h1>

          <table className="dataset-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {datasets.map(dataset => (
                <tr key={dataset.id}>
                  <td>{dataset.id}</td>
                  <td>{dataset.name}</td>
                  <td>
                    <button className="view-btn" onClick={() => handleView(dataset.id)}>
                      View
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(dataset.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      
      {showDetails && (
        <>
          <button className="back-btn" onClick={() => setShowDetails(false)}>
            ← Back
          </button>

          {datasetInfo && (
            <div className="summary-grid">
             

    <div className="summary-card">
      <h4>ID</h4>
      <p>{datasetInfo.dataset.id}</p>
    </div>

    <div className="summary-card">
      <h4>Name</h4>
      <p>{datasetInfo.dataset.name}</p>
    </div>

    <div className="summary-card">
      <h4>Total</h4>
      <p>{datasetInfo.total_records}</p>
    </div>
    
<div className="summary-card">
  <h4>Uploaded At</h4>
  <p>
    {new Date(datasetInfo.dataset.uploaded_at).toLocaleString()}
  </p>
</div>


  
              <div>ID: {datasetInfo.dataset.id}</div>
              <div>Name: {datasetInfo.dataset.name}</div>
              <div>Total: {datasetInfo.total_records}</div>
            </div>
          )}

          
          <div className="filter-box">
            <h3>Search Filters</h3>

            <div className="filter-row">

              <select value={userFilter} onChange={e => setUserFilter(e.target.value)}>
                <option value="">All Users</option>
                {users.map(u => <option key={u}>{u}</option>)}
              </select>

              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                {statuses.map(s => <option key={s}>{s}</option>)}
              </select>

              <select value={retryFilter} onChange={e => setRetryFilter(e.target.value)}>
                <option value="">All Retries</option>
                {retriesList.map(r => <option key={r}>{r}</option>)}
              </select>

              <input
                type="number"
                placeholder="Email ID"
                value={emailFilter}
                onChange={e => setEmailFilter(e.target.value)}
                className="email-input"
              />

              <button className="apply-btn" onClick={handleApply}>Apply</button>
              <button className="apply-btn" onClick={handleReset}>Reset</button>

            </div>
          </div>

          
          <table className="details-table">
            <thead>
              <tr>
                <th>Email ID</th>
                <th>User</th>
                <th>Status</th>
                <th>Retries</th>
              </tr>
            </thead>

            <tbody>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <tr key={index}>
                    <td>{item.email_id}</td>
                    <td>{item.user}</td>
                    <td>
                      <span className={`status-pill status-${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.retries}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="no-data">No data</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}

    </div>
  );
}

export default DatasetDetailspage;