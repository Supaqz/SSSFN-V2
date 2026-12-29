import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("SSSFN React scaffold", () => {
  it("renders the migration landing page without production services", () => {
    render(<App />);
    expect(screen.getByText("เตรียมโครงสร้าง React + Vite + TypeScript")).toBeInTheDocument();
    expect(screen.getByText("Scaffold only")).toBeInTheDocument();
    expect(screen.getByText(/ยังไม่เชื่อมต่อ Backend, Firebase, Pusher/)).toBeInTheDocument();
  });

  it("changes the selected section when a navigation item is clicked", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "กิจกรรม" }));
    expect(screen.getByRole("heading", { name: "กิจกรรม" })).toBeInTheDocument();
  });
});
