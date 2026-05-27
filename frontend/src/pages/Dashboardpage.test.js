import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Dashboardpage from "./Dashboardpage";


jest.mock("../api", () => ({
  API_BASE_URL: "http://mock-api.com",
}));


jest.mock("../components/Charts", () => ({ datasetId }) => (
  <div>Charts Component - {datasetId}</div>
));


global.fetch = jest.fn();

describe("Dashboardpage Component", () => {

  beforeEach(() => {
    fetch.mockClear();
  });

  const mockDatasets = [
    { id: 1, name: "Dataset 1" },
    { id: 2, name: "Dataset 2" },
  ];

  const mockMetrics = {
    metrics: {
      total_records: 100,
      success_count: 60,
      failed_count: 20,
      sent_count: 20,
      average_retries: 1.5,
    },
  };

  
  test("shows loading initially", () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockDatasets,
    });

    render(<Dashboardpage />);

    expect(screen.getByText("Loading dashboard...")).toBeInTheDocument();
  });

  
  test("renders dashboard after load", async () => {
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockDatasets,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockMetrics,
      });

    render(<Dashboardpage />);

    await waitFor(() =>
      expect(screen.getByText("📊 Data Analytics Dashboard")).toBeInTheDocument()
    );

    expect(screen.getByText("Dataset 1")).toBeInTheDocument();
  });

  
  test("renders KPI metrics correctly", async () => {
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockDatasets,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockMetrics,
      });

    render(<Dashboardpage />);

    await waitFor(() =>
      expect(screen.getByText("Total Records")).toBeInTheDocument()
    );

    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("60")).toBeInTheDocument();

    
    const values20 = screen.getAllByText("20");
    expect(values20.length).toBeGreaterThan(0);
  });

  
  test("changes dataset", async () => {
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockDatasets,
      })
      .mockResolvedValue({
        ok: true,
        json: async () => mockMetrics,
      });

    render(<Dashboardpage />);

    await waitFor(() =>
      expect(screen.getByText("Dataset 1")).toBeInTheDocument()
    );

    const select = screen.getByRole("combobox");

    fireEvent.change(select, { target: { value: "2" } });

    await waitFor(() =>
      expect(screen.getByText("Charts Component - 2")).toBeInTheDocument()
    );
  });

  
  test("shows error when API fails", async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
    });

    render(<Dashboardpage />);

    await waitFor(() =>
      expect(screen.getByText("Unable to load datasets.")).toBeInTheDocument()
    );
  });

  
  test("renders charts component", async () => {
    fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockDatasets,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockMetrics,
      });

    render(<Dashboardpage />);

    await waitFor(() =>
      expect(screen.getByText("Charts Component - 1")).toBeInTheDocument()
    );
  });

});


