import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";
import "../styles/upload.css";

function Uploadpage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); 

  const navigate = useNavigate();

  const handleUpload = async () => {
    

    if (!file) {
      setMessageType("error");
      setMessage("Please select a file before uploading.");
      return;
    }

    
    if (!file.name.endsWith(".csv") && !file.name.endsWith(".xlsx")) {
      setMessageType("error");
      setMessage("Only CSV and Excel files are allowed.");
      return;
    }

    
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setMessageType("error");
      setMessage("File size should be less than 5MB.");
      return;
    }

    

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setMessage("");
      setMessageType("");

      const response = await fetch(`${API_BASE_URL}/upload/`, {
        method: "POST",
        body: formData,
      });

      let data;

      
      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid response from server");
      }

      console.log("Upload Response:", data);

      

      if (response.ok) {

        if (data.duplicate) {
          setMessageType("warning");
          setMessage(`⚠️ Duplicate detected. Saved as ${data.saved_name}`);
        } else {
          setMessageType("success");
          setMessage(`✅ Upload successful.`);
        }

        
        if (data.successful_rows !== undefined) {
          setMessage(prev =>
            `${prev} ${data.successful_rows} records saved`
          );
        }

        if (data.skipped_rows > 0) {
          setMessage(prev =>
            `${prev}, ${data.skipped_rows} rows skipped`
          );
        }

        setFile(null);

      } else {
        
        setMessageType("error");
        setMessage(data.error || "Upload failed.");
      }

    } catch (error) {
      
      console.error("UPLOAD ERROR:", error);
      setMessageType("error");
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">

      
      <button className="back-btn" onClick={() => navigate("/dashboard")}>
        ← Back
      </button>

      <div className="upload-card">

        <h1>Upload Dataset</h1>

        <p className="upload-subtitle">
          Upload CSV or Excel files and create dashboard-ready datasets.
        </p>

        
        <div className="upload-box">
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        {file && (
          <div className="selected-file">
            Selected file: <strong>{file.name}</strong>
          </div>
        )}

        
        <button
          className="upload-btn"
          onClick={handleUpload}
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload File"}
        </button>

        
        {message && (
          <div className={`upload-message ${messageType}`}>
            {message}
          </div>
        )}

      </div>
    </div>
  );
}

export default Uploadpage;