// @vitest-environment jsdom

import { matchMedia, TestObserver } from "./setup";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import RootLayout from "@/app/layout";
import { renderToStaticMarkup } from "react-dom/server";
import { LandingScrollMotion } from "@/features/landing/components/landing-scroll-motion";

function setMedia(query: string, matches: boolean) {
  const media = matchMedia(query);
  if (!media) throw new Error(`No matchMedia listener for ${query}`);
  Object.defineProperty(media, "matches", { configurable: true, value: matches });
  media.dispatchEvent(new Event("change"));
}

describe("landing", () => {
  it("renders the main routes, phases, mission tiers and FAQ", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "A week above Earth." })).toBeInTheDocument();
    for (const phase of ["Launch", "Orbit", "Station", "Return"]) {
      expect(screen.getByRole("navigation", { name: "Flight phases" }).querySelector(`[href="#phase-${phase.toLowerCase()}"]`)).not.toBeNull();
    }
    for (const name of ["Horizon", "Zenith", "Elysian"]) {
      expect(screen.getByRole("link", { name: `Choose ${name}` })).toHaveAttribute("href", `/reserve?cabin=${name.toLowerCase()}`);
    }
    expect(screen.getByText("When do missions begin?")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(renderToStaticMarkup(<RootLayout><main id="main-content" /></RootLayout>)).toContain("Skip to content");
  });

  it("loads the selected cabin without clearing the visible photo, supports wraparound and preselects booking", () => {
    const { container } = render(<Home />);
    const gallery = container.querySelector(".explorer-frame")!;
    fireEvent.click(screen.getByRole("radio", { name: "Zenith" }));
    expect(screen.getByRole("link", { name: "Request this cabin" })).toHaveAttribute("href", "/reserve?cabin=zenith");
    expect(gallery.querySelector('[data-visible="true"] img')).toHaveAttribute("src", "/media/horizon-v2.webp");

    fireEvent.load(gallery.querySelector('[src="/media/elysian-v2.webp"]')!);
    expect(gallery.querySelector('[data-visible="true"] img')).toHaveAttribute("src", "/media/horizon-v2.webp");
    fireEvent.load(gallery.querySelector('[src="/media/zenith-v2.webp"]')!);
    expect(gallery.querySelector('[data-visible="true"] img')).toHaveAttribute("src", "/media/zenith-v2.webp");
    fireEvent.click(screen.getByRole("button", { name: "Next cabin" }));
    expect(gallery.querySelector('[data-visible="true"] img')).toHaveAttribute("src", "/media/elysian-v2.webp");
    fireEvent.click(screen.getByRole("button", { name: "Next cabin" }));
    expect(screen.getByRole("radio", { name: "Horizon" })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Previous cabin" }));
    expect(screen.getByRole("radio", { name: "Elysian" })).toBeChecked();
    const window = screen.getByRole("button", { name: "Window view" });
    fireEvent.click(window);
    expect(window).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(window);
    expect(window).toHaveAttribute("aria-pressed", "false");
  });

  it("runs one synchronized star loop and pauses on demand, outside the hero, or in a hidden tab", () => {
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    const { container } = render(<Home />);
    const hero = container.querySelector(".hero-ambient")!;
    const observer = TestObserver.instances.find((item) => item.observe.mock.calls.some(([target]) => target === hero))!;
    expect(hero.querySelectorAll(".hero-ambient-star-tile")).toHaveLength(2);
    expect(hero.querySelector(".hero-ambient-star-tile")?.children).toHaveLength(100);
    expect(hero).toHaveAttribute("data-playing", "false");
    act(() => observer.emit(hero, 1));
    expect(hero).toHaveAttribute("data-playing", "true");
    fireEvent.click(screen.getByRole("button", { name: "Pause background animation" }));
    expect(hero).toHaveAttribute("data-playing", "false");
    fireEvent.click(screen.getByRole("button", { name: "Resume background animation" }));

    visibility.mockReturnValue("hidden");
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(hero).toHaveAttribute("data-playing", "false");
    visibility.mockReturnValue("visible");
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(hero).toHaveAttribute("data-playing", "true");
    act(() => observer.emit(hero, 0));
    expect(hero).toHaveAttribute("data-playing", "false");
  });

  it("reveals mobile content once when it enters the viewport and respects a preference change", () => {
    render(<LandingScrollMotion><article data-mobile-reveal>First flight</article></LandingScrollMotion>);
    const article = screen.getByRole("article");
    const observer = TestObserver.instances[0]!;
    expect(observer.observe).not.toHaveBeenCalled();
    act(() => setMedia("max-width", true));
    expect(observer.observe).toHaveBeenCalledWith(article);
    act(() => observer.emit(article, 0.05));
    expect(article).not.toHaveAttribute("data-mobile-revealed");
    act(() => observer.emit(article, 0.4));
    expect(article).toHaveAttribute("data-mobile-revealed", "true");
    expect(observer.unobserve).toHaveBeenCalledWith(article);
    act(() => setMedia("max-width", false));
    expect(observer.disconnect).toHaveBeenCalled();
    act(() => setMedia("max-width", true));
    expect(observer.observe).toHaveBeenCalledTimes(1);
  });

  it("tracks desktop chapters and stops tracking when the journey leaves the screen", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => frames.push(callback));
    const { container } = render(<Home />);
    act(() => setMedia("min-width", true));
    const story = container.querySelector(".journey-story")!;
    const observer = TestObserver.instances.find((item) => item.observe.mock.calls.some(([target]) => target === story))!;
    const sections = Array.from(container.querySelectorAll(".journey-chapter"));
    const first = vi.spyOn(sections[0]!, "getBoundingClientRect").mockReturnValue({ bottom: 0 } as DOMRect);
    const second = vi.spyOn(sections[1]!, "getBoundingClientRect").mockReturnValue({ bottom: 900 } as DOMRect);
    act(() => observer.emit(story, 1));
    act(() => frames.shift()?.(0));
    expect(container.querySelector('[aria-current="step"]')).toHaveTextContent("Orbit");
    first.mockReturnValue({ bottom: 0 } as DOMRect);
    second.mockReturnValue({ bottom: 0 } as DOMRect);
    act(() => window.dispatchEvent(new Event("scroll")));
    act(() => frames.shift()?.(0));
    expect(container.querySelector('[aria-current="step"]')).toHaveTextContent("Return");
    act(() => observer.emit(story, 0));
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(frames).toHaveLength(0);
  });
});
