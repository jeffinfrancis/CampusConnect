// EventCard.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import EventCard from "./EventCard";
import type { Event } from "../../types";

// Builds a valid event and lets each test override only what it cares about.
// "as Event" covers any extra required fields in your type that the card doesn't use.
const makeEvent = (overrides: Partial<Event> = {}): Event =>
  ({
    _id: "evt123",
    title: "Welcome Week Mixer",
    description: "Meet students from every program.",
    category: "Social",
    status: "Upcoming",
    eventDate: "2030-09-08T12:00:00", // far future, midday avoids timezone date shifts
    venue: "Student Centre",
    capacity: 150,
    ...overrides,
  }) as Event;

const pastEvent = () => makeEvent({ eventDate: "2020-01-15T12:00:00" });

describe("EventCard", () => {
  it("renders the event details", () => {
    render(<EventCard event={makeEvent()} />);

    expect(
      screen.getByRole("heading", { name: "Welcome Week Mixer" })
    ).toBeInTheDocument();
    expect(screen.getByText("Meet students from every program.")).toBeInTheDocument();
    expect(screen.getByText("Social")).toBeInTheDocument();
    expect(screen.getByText("Upcoming")).toBeInTheDocument();
    expect(screen.getByText("Student Centre")).toBeInTheDocument();
    expect(screen.getByText("Capacity: 150")).toBeInTheDocument();
    expect(screen.getByText(/September 8, 2030/)).toBeInTheDocument();
  });

  it("does not render a button when onRegister is not provided", () => {
    render(<EventCard event={makeEvent()} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows an enabled Register Now button for a future event", () => {
    render(<EventCard event={makeEvent()} onRegister={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Register Now" })).toBeEnabled();
  });

  it("calls onRegister with the event id when clicked", async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn();
    render(<EventCard event={makeEvent()} onRegister={onRegister} />);

    await user.click(screen.getByRole("button", { name: "Register Now" }));

    expect(onRegister).toHaveBeenCalledTimes(1);
    expect(onRegister).toHaveBeenCalledWith("evt123");
  });

  it("shows a disabled Already Registered button when registered", async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn();
    render(
      <EventCard event={makeEvent()} onRegister={onRegister} isRegistered />
    );

    const button = screen.getByRole("button", { name: "Already Registered" });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(onRegister).not.toHaveBeenCalled();
  });

  it("shows a disabled Event Completed button for a past event", async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn();
    render(<EventCard event={pastEvent()} onRegister={onRegister} />);

    const button = screen.getByRole("button", { name: "Event Completed" });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(onRegister).not.toHaveBeenCalled();
  });

  it("shows a disabled Registering... button while loading", () => {
    render(<EventCard event={makeEvent()} onRegister={vi.fn()} isLoading />);
    expect(screen.getByRole("button", { name: "Registering..." })).toBeDisabled();
  });

  it("prioritizes the loading label over registered and past states", () => {
    render(
      <EventCard
        event={pastEvent()}
        onRegister={vi.fn()}
        isRegistered
        isLoading
      />
    );
    expect(screen.getByRole("button", { name: "Registering..." })).toBeInTheDocument();
  });
});