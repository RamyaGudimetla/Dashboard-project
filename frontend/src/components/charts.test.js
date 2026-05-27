import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Charts from "./Charts";



jest.mock("../api", () => ({
  API_BASE_URL: "http://mock-api.com",
}));


jest.mock("react-chartjs-2", () => ({
  Bar: () => <div>Bar Chart</div>,
  Pie: () => <div>Pie Chart</div>,
  Line: () => <div>Line Chart</div>,
}));


global.fetch = jest.fn();

const mockData = {
  records: [
    { user: "Ramya", status: "success", retries: 1, email_id: "r1@mail.com" },
    { user: "Ramya", status: "failed", retries: 2, email_id: "r2@mail.com" },
    { user: "John", status: "sent", retries: 0, email_id: "j1@mail.com" },
  ],
};

describe("Charts Component", () => {

  beforeEach(() => {
    fetch.mockClear();
  });

  
  test("renders loading initially", () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockData,
    });

    render(<Charts datasetId="1" />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  
  test("fetches and renders UI after load", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockData,
    });

    render(<Charts datasetId="1" />);

    await waitFor(() =>
      expect(screen.getByText("Status (COUNT)")).toBeInTheDocument()
    );

    
    expect(screen.getByText("Ramya")).toBeInTheDocument();
    expect(screen.getByText("John")).toBeInTheDocument();
  });

  
  test("apply filters correctly", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockData,
    });

    render(<Charts datasetId="1" />);

    await waitFor(() =>
      expect(screen.getByText("Apply")).toBeInTheDocument()
    );

    const selects = screen.getAllByRole("combobox");
    const userSelect = selects[0];

    fireEvent.change(userSelect, { target: { value: "Ramya" } });
    fireEvent.click(screen.getByText("Apply"));

    expect(screen.getByText("Status (COUNT)")).toBeInTheDocument();
  });

  
  test("reset filters works", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockData,
    });

    render(<Charts datasetId="1" />);

    await waitFor(() =>
      expect(screen.getByText("Reset")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByText("Reset"));

    expect(screen.getByText("Status (COUNT)")).toBeInTheDocument();
  });

  
  test("aggregation change works", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockData,
    });

    render(<Charts datasetId="1" />);

    await waitFor(() =>
      expect(screen.getByText("Status (COUNT)")).toBeInTheDocument()
    );

    const selects = screen.getAllByRole("combobox");
    const aggregationSelect = selects[3]; 

    fireEvent.change(aggregationSelect, {
      target: { value: "sum" },
    });

    expect(screen.getByText("Status (SUM)")).toBeInTheDocument();
  });

  
  test("calls setFilteredMetrics on apply", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => mockData,
    });

    const mockSetMetrics = jest.fn();

    render(
      <Charts datasetId="1" setFilteredMetrics={mockSetMetrics} />
    );

    await waitFor(() =>
      expect(screen.getByText("Apply")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByText("Apply"));

    await waitFor(() => {
      expect(mockSetMetrics).toHaveBeenCalledTimes(1);
    });
  });

});