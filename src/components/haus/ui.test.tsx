import type { ReactNode } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AvailabilityLink, BookingLink } from "./ui";
import { BOOKING_URL } from "@/lib/site";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
afterEach(cleanup);

describe("Accommodation action destinations", () => {
  it("opens availability in the current language without a new tab", () => {
    const { getByRole } = render(<><AvailabilityLink lang="de">DE</AvailabilityLink><AvailabilityLink lang="en">EN</AvailabilityLink><AvailabilityLink lang="ro">RO</AvailabilityLink></>);
    expect(getByRole("link", { name: "DE" })).toHaveAttribute("href", "/verfuegbarkeit");
    expect(getByRole("link", { name: "EN" })).toHaveAttribute("href", "/en/availability");
    expect(getByRole("link", { name: "RO" })).toHaveAttribute("href", "/ro/disponibilitate");
    expect(getByRole("link", { name: "RO" })).not.toHaveAttribute("target");
  });
  it("keeps final booking and messaging actions on the official listing in a new tab", () => {
    const { getByRole } = render(<BookingLink lang="ro">Booking.com</BookingLink>);
    expect(getByRole("link")).toHaveAttribute("href", BOOKING_URL);
    expect(getByRole("link")).toHaveAttribute("target", "_blank");
    expect(getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
  });
});