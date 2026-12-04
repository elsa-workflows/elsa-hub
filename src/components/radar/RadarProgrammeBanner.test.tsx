import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { RADAR_INVITE_DISMISSED_KEY, RadarProgrammeBanner } from "./RadarProgrammeBanner";

describe("RadarProgrammeBanner", () => {
  beforeEach(() => {
    window.localStorage.removeItem(RADAR_INVITE_DISMISSED_KEY);
  });

  it("links to Community Radar on non-Radar pages and persists dismissal", () => {
    const first = render(
      <MemoryRouter initialEntries={["/"]}>
        <RadarProgrammeBanner />
      </MemoryRouter>,
    );

    const link = screen.getByRole("link", { name: /Visit Community Radar/i });
    expect(link).toHaveAttribute("href", "/community/radar");

    fireEvent.click(screen.getByRole("button", { name: /Dismiss Community Radar invitation/i }));
    expect(screen.queryByRole("link", { name: /Visit Community Radar/i })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(RADAR_INVITE_DISMISSED_KEY)).toBe("1");

    first.unmount();
    render(
      <MemoryRouter initialEntries={["/features"]}>
        <RadarProgrammeBanner />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("link", { name: /Visit Community Radar/i })).not.toBeInTheDocument();
  });

  it("does not render on /community/radar", () => {
    render(
      <MemoryRouter initialEntries={["/community/radar"]}>
        <RadarProgrammeBanner />
      </MemoryRouter>,
    );

    expect(screen.queryByRole("link", { name: /Visit Community Radar/i })).not.toBeInTheDocument();
  });
});