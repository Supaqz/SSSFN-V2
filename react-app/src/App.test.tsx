import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("SSSFN React compatibility shell", () => {
  it("loads the preserved SSSFN runtime from the same origin", () => {
    render(<App />);
    const frame = screen.getByTitle("ระบบบริการนักศึกษา SSSFN");
    expect(frame).toHaveAttribute("src", "/legacy/index.html");
    expect(frame).toHaveAttribute("allow", expect.stringContaining("camera"));
    expect(screen.getByRole("link", { name: "เปิดระบบในแท็บใหม่" })).toHaveAttribute(
      "href",
      "/legacy/index.html",
    );
  });
});
