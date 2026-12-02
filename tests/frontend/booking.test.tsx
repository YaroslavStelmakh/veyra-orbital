// @vitest-environment jsdom

import "./setup";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ReservePage from "@/app/reserve/page";
import { ReservationForm } from "@/features/reservation/components/reservation-form";

const continueButton = () => screen.getByRole("button", { name: "Continue" });
const sendButton = () => screen.getByRole("button", { name: "Send request" });

function chooseMission() {
  fireEvent.click(screen.getByRole("radio", { name: /17–24 May/ }));
  fireEvent.click(continueButton());
}

function enterGuest() {
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Demo Guest" } });
  fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "guest@example.com" } });
  fireEvent.click(continueButton());
}

function fakeFetch() {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function readPayload(fetchMock: ReturnType<typeof fakeFetch>, index = 0) {
  const call = fetchMock.mock.calls[index];
  expect(call?.[0]).toBe("/api/reservations");
  expect(call?.[1]?.method).toBe("POST");
  return JSON.parse(String(call?.[1]?.body));
}

describe("booking", () => {
  it("validates each step, retains choices when going back, and only confirms a saved reservation", async () => {
    const fetchMock = fakeFetch();
    let finish!: (response: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => { finish = resolve; }));
    const { container } = render(<ReservationForm />);

    fireEvent.click(continueButton());
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a mission date");
    expect(screen.getByRole("radio", { name: /17–24 May/ })).toHaveFocus();
    chooseMission();
    expect(screen.getByRole("heading", { name: "Choose your cabin" })).toHaveFocus();
    fireEvent.click(continueButton());
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a cabin");

    fireEvent.click(screen.getByRole("radio", { name: /Zenith/ }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("radio", { name: /17–24 May/ })).toBeChecked();
    expect(container.querySelector(".reserve-step")).toHaveAttribute("data-direction", "backward");
    fireEvent.click(continueButton());
    expect(screen.getByRole("radio", { name: /Zenith/ })).toBeChecked();

    fireEvent.click(continueButton());
    fireEvent.click(continueButton());
    expect(screen.getByLabelText("Full name")).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Demo Guest" } });
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "invalid" } });
    fireEvent.click(continueButton());
    expect(screen.getByLabelText("Email address")).toHaveFocus();
    expect(screen.getByLabelText("Email address")).toHaveAttribute("aria-invalid", "true");
    enterGuest();

    expect(screen.getByRole("heading", { name: "Review your request" })).toBeInTheDocument();
    fireEvent.click(sendButton());
    expect(screen.getByRole("button", { name: "Sending request…" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Sending your reservation request.");
    const form = container.querySelector("form");
    if (!form) throw new Error("Expected the reservation form.");
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".launch-rocket")).toBeNull();

    await act(async () => finish(Response.json({ reference: "VO-000021" })));
    expect(screen.getByRole("heading", { name: "Request received." })).toHaveFocus();
    expect(screen.getByText("VO-000021")).toBeInTheDocument();
    expect(container.querySelector(".launch-rocket")).toBeInTheDocument();
    expect(readPayload(fetchMock)).toMatchObject({
      missionDate: "2031-05-17", cabinId: "zenith", email: "guest@example.com",
    });
  });

  it("reuses the request ID on a network retry but refreshes it after a conflict", async () => {
    const fetchMock = fakeFetch()
      .mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
      .mockResolvedValueOnce(Response.json({ reference: "VO-000003" }));
    render(<ReservationForm initialCabin="elysian" />);
    chooseMission();
    expect(screen.getByRole("radio", { name: /Elysian/ })).toBeChecked();
    fireEvent.click(continueButton());
    enterGuest();

    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent("A retry won’t create a second request.");
    fireEvent.click(sendButton());
    expect(await screen.findByRole("alert")).toHaveTextContent("Your request couldn’t be submitted.");
    fireEvent.click(sendButton());
    expect(await screen.findByText("VO-000003")).toBeInTheDocument();

    expect(readPayload(fetchMock, 1).requestId).toBe(readPayload(fetchMock).requestId);
    expect(readPayload(fetchMock, 2).requestId).not.toBe(readPayload(fetchMock).requestId);
  });

  it.each([["zenith", true], ["bogus", false]] as const)("reads the cabin from the route (%s)", async (cabin, selected) => {
    render(await ReservePage({ searchParams: Promise.resolve({ cabin }), params: Promise.resolve({}) }));
    expect(screen.getByRole("link", { name: "Back to Veyra" })).toHaveAttribute("href", "/");
    chooseMission();
    const choice = screen.getByRole("radio", { name: /Zenith/ });
    expect((choice as HTMLInputElement).checked).toBe(selected);
  });
});
