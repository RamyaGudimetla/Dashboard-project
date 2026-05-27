import { useEffect, useState } from "react";
import { API_BASE_URL } from "../api";

function Datatable({ datasetId }) {
  const [records, setRecords] = useState([]);
 
  useEffect(() => {
    if (!datasetId) return;
    fetch(`${API_BASE_URL}/datasets/${datasetId}/data/`)
      .then((res) => res.json())
      .then((data) => setRecords(data.records));
  }, [datasetId]);
 
  return (
    <table border="1">
      <thead>
        <tr>
          <th>Email ID</th>
          <th>User</th>
          <th>Status</th>
          <th>Retries</th>
        </tr>
      </thead>
      <tbody>
        {records.map((item) => (
          <tr key={item.id}>
            <td>{item.email_id}</td>
            <td>{item.user}</td>
            <td>{item.status}</td>
            <td>{item.retries}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
 
export default Datatable;
 