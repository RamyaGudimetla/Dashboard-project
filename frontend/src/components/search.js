import { useState } from "react";

function SearchFilter({ onApplyFilter }) {
  const [column, setColumn] = useState("status");
  const [value, setValue] = useState("");

  const applyFilter = () => {
    if (!value.trim()) {
      onApplyFilter(null); 
    } else {
      onApplyFilter({
        column,
        value
      });
    }
  };

  return (
    <div className="search-block">
      <h3>Filter Data</h3>

      <div className="search-controls">
        <select
          value={column}
          onChange={(e) => setColumn(e.target.value)}
        >
          <option value="status">Status</option>
          <option value="user">User</option>
          <option value="retries">Retries</option>
          <option value="email_id">Email ID</option>
        </select>

        <input
          placeholder="Enter value"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />

        <button onClick={applyFilter}>Apply</button>
      </div>
    </div>
  );
}

export default SearchFilter;