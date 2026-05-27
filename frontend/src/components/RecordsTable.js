import { useEffect, useState } from "react";
import { API_BASE_URL } from "../api";

function RecordsTable({ datasetId }) {
  const [records, setRecords] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (!datasetId) return;

    fetch(`${API_BASE_URL}/datasets/${datasetId}/data/?all=true`)
      .then(res => res.json())
      .then(res => {
        setRecords(res.records || []);
      });
  }, [datasetId]);

  const totalPages = Math.ceil(records.length / pageSize);
  const pagedRecords = records.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="records-table-container">

      <h3>Dataset Records</h3>

      <table className="records-table">
        <thead>
          <tr>
            <th>Email ID</th>
            <th>User</th>
            <th>Status</th>
            <th>Retries</th>
          </tr>
        </thead>

        <tbody>
          {pagedRecords.length ? (
            pagedRecords.map((item) => (
              <tr key={item.id}>
                <td>{item.email_id}</td>
                <td>{item.user}</td>
                <td>{item.status}</td>
                <td>{item.retries}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4">No data</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button
          onClick={() => setCurrentPage(prev => prev - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => setCurrentPage(prev => prev + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>

    </div>
  );
}

export default RecordsTable;