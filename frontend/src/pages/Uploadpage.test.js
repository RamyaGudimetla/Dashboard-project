import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Uploadpage from "./Uploadpage";


jest.mock("../api", () => ({
  API_BASE_URL: "http://mock-api.com",
}));


const mockNavigate = jest.fn();

jest.mock(
  "react-router-dom",
  () => ({
    useNavigate: () => mockNavigate,
  }),
  { virtual: true }
);


global.fetch = jest.fn();

describe("Uploadpage Component", () => {

  beforeEach(() => {
    fetch.mockClear();
    mockNavigate.mockClear();
  });

  
  test("shows error when no file selected", () => {
    render(<Uploadpage />);

    fireEvent.click(screen.getByText("Upload File"));

    expect(
      screen.getByText("Please select a file before uploading.")
    ).toBeInTheDocument();
  });

  
  test("shows error for invalid file type", () => {
    render(<Uploadpage />);

    const file = new File(["test"], "test.txt", {
      type: "text/plain",
    });

    const fileInput = document.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByText("Upload File"));

    expect(
      screen.getByText("Only CSV and Excel files are allowed.")
    ).toBeInTheDocument();
  });

  
  test("shows error for large file", () => {
    render(<Uploadpage />);

    const bigFile = new File(
      ["x".repeat(6 * 1024 * 1024)], 
      "file.csv",
      { type: "text/csv" }
    );

    const fileInput = document.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: { files: [bigFile] },
    });

    fireEvent.click(screen.getByText("Upload File"));

    expect(
      screen.getByText("File size should be less than 5MB.")
    ).toBeInTheDocument();
  });

  
  test("uploads file successfully", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        successful_rows: 10,
        skipped_rows: 0,
        duplicate: false,
      }),
    });

    render(<Uploadpage />);

    const file = new File(["data"], "file.csv", {
      type: "text/csv",
    });

    const fileInput = document.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByText("Upload File"));

    await waitFor(() =>
      expect(screen.getByText(/Upload successful/i)).toBeInTheDocument()
    );
  });

  
  test("shows warning for duplicate file", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        duplicate: true,
        saved_name: "file_copy.csv",
        successful_rows: 5,
        skipped_rows: 1,
      }),
    });

    render(<Uploadpage />);

    const file = new File(["data"], "file.csv", {
      type: "text/csv",
    });

    const fileInput = document.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByText("Upload File"));

    await waitFor(() =>
      expect(
        screen.getByText(/Duplicate detected/i)
      ).toBeInTheDocument()
    );
  });

  
  test("shows API error", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Upload failed." }),
    });

    render(<Uploadpage />);

    const file = new File(["data"], "file.csv", {
      type: "text/csv",
    });

    const fileInput = document.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: { files: [file] },
    });

    fireEvent.click(screen.getByText("Upload File"));

    await waitFor(() =>
      expect(screen.getByText("Upload failed.")).toBeInTheDocument()
    );
  });

  
  test("navigates back to dashboard", () => {
    render(<Uploadpage />);

    fireEvent.click(screen.getByText("← Back"));

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });

});