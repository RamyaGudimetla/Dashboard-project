import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";

function DatasetList() {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE_URL}/datasets/`)
      .then((res) => res.json())
      .then((data) => {
        setDatasets(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching datasets:", error);
        setLoading(false);
      });
  }, []);

  const handleView = (id) => {
    navigate(`/dataset/${id}`);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this dataset?")) {
      fetch(`${API_BASE_URL}/datasets/${id}/delete/`, { method: "DELETE" })
        .then(() => {
          setDatasets(datasets.filter((d) => d.id !== id));
          alert("Dataset deleted successfully");
        })
        .catch((error) => {
          console.error("Error deleting dataset:", error);
          alert("Failed to delete dataset");
        });
    }
  };

  if (loading) {
    return <div className="loading-state">Loading datasets...</div>;
  }

  if (datasets.length === 0) {
    return (
      <div className="empty-state">
        <p>No datasets available. Please upload a dataset first.</p>
      </div>
    );
  }

  return (
    <div className="dataset-list-container">
      <table className="dataset-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {datasets.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.name}</td>
              <td>
                <button
                  className="btn btn-primary"
                  onClick={() => handleView(item.id)}
                >
                  View
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DatasetList;
 