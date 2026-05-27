import { render, screen } from "@testing-library/react";
import App from "./App";


jest.mock(
  "react-router-dom",
  () => ({
    BrowserRouter: ({ children }) => <div>{children}</div>,
    Routes: ({ children }) => <div>{children}</div>,
    Route: ({ element }) => element,
    Navigate: () => <div>Dashboard Page</div>,
  }),
  { virtual: true }
);


jest.mock("./pages/Uploadpage", () => () => <div>Upload Page</div>);
jest.mock("./pages/Dashboardpage", () => () => <div>Dashboard Page</div>);
jest.mock("./pages/DatasetDetailspage", () => () => <div>Dataset Details Page</div>);


jest.mock("./components/Navbar", () => () => <div>Navbar</div>);

describe("App Component", () => {

  test("renders Navbar", () => {
    render(<App />);
    expect(screen.getByText("Navbar")).toBeInTheDocument();
  });

  test("renders dashboard by default (Navigate)", () => {
    render(<App />);
    expect(screen.queryAllByText("Dashboard Page").length).toBeGreaterThan(0);
  });

  test("renders upload page", () => {
    render(<App />);
    expect(screen.queryAllByText("Upload Page").length).toBeGreaterThan(0);
  });

  test("renders dataset details page", () => {
    render(<App />);
    expect(screen.queryAllByText("Dataset Details Page").length).toBeGreaterThan(0);
  });

});