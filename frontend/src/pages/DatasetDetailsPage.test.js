import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import DatasetDetailspage from "./DatasetDetailspage";


jest.mock("../api", () => ({
  API_BASE_URL: "http://mock-api.com",
}));


global.fetch = jest.fn();


global.confirm = jest.fn(() => true);

describe("DatasetDetailspage Component", () => {

  beforeEach(() => {
    fetch.mockClear();
  });

  const mockDatasets = [
    { id: 1, name: "Dataset A" },
    { id: 2, name: "Dataset B" },
  ];

  const mockRecords = {
    records: [
      { email_id: "1", user: "Ramya", status: "success", retries: 1 },
      { email_id: "2", user: "John", status: "failed", retries: 2 },
    ],
  };

  const mockDatasetInfo = {
    dataset: {
      id: 1,
      name: "Dataset A",
      uploaded_at: new Date().toISOString(),
    },
    total_records: 2,
  };

  
  test("renders dataset list", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockDatasets,
    });

    render(<DatasetDetailspage />);

    await waitFor(() =>
      expect(screen.getByText("Dataset A")).toBeInTheDocument()
    );

    expect(screen.getByText("Dataset B")).toBeInTheDocument();
  });

  
  test("view loads details", async () => {
    fetch
      .mockResolvedValueOnce({ json: async () => mockDatasets })
      .mockResolvedValueOnce({ json: async () => mockRecords })
      .mockResolvedValueOnce({ json: async () => mockDatasetInfo });

    render(<DatasetDetailspage />);

    await waitFor(() =>
      expect(screen.getByText("Dataset A")).toBeInTheDocument()
    );

    fireEvent.click(screen.getAllByText("View")[0]);

    
    await waitFor(() =>
      expect(
        screen.getAllByRole("cell", { name: "Ramya" }).length
      ).toBeGreaterThan(0)
    );
  });

  
  test("reset reloads data", async () => {
    fetch
      .mockResolvedValueOnce({ json: async () => mockDatasets })
      .mockResolvedValueOnce({ json: async () => mockRecords })
      .mockResolvedValueOnce({ json: async () => mockDatasetInfo })
      
      .mockResolvedValueOnce({ json: async () => mockRecords })
      .mockResolvedValueOnce({ json: async () => mockDatasetInfo });

    render(<DatasetDetailspage />);

    await waitFor(() =>
      expect(screen.getByText("Dataset A")).toBeInTheDocument()
    );

    fireEvent.click(screen.getAllByText("View")[0]);

    await waitFor(() =>
      expect(
        screen.getAllByRole("cell", { name: "Ramya" }).length
      ).toBeGreaterThan(0)
    );

    fireEvent.click(screen.getByText("Reset"));

    await waitFor(() =>
      expect(
        screen.getAllByRole("cell", { name: "Ramya" }).length
      ).toBeGreaterThan(0)
    );
  });


  
  test("back button returns to list", async () => {
    fetch
      .mockResolvedValueOnce({ json: async () => mockDatasets })
      .mockResolvedValueOnce({ json: async () => mockRecords })
      .mockResolvedValueOnce({ json: async () => mockDatasetInfo });

    render(<DatasetDetailspage />);

    await waitFor(() =>
      expect(screen.getByText("Dataset A")).toBeInTheDocument()
    );

    fireEvent.click(screen.getAllByText("View")[0]);

    await waitFor(() =>
      expect(screen.getByText("Reset")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByText("← Back"));

    expect(screen.getByText("Datasets")).toBeInTheDocument();
  });

});