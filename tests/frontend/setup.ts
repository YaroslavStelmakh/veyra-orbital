import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type CSSProperties, type ReactNode, type ReactEventHandler } from "react";
import { afterEach, beforeEach, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children, className }: {
    href: string | { pathname: string; query?: Record<string, string> };
    children: ReactNode;
    className?: string;
  }) => {
    const url = typeof href === "string" ? href : `${href.pathname}?${new URLSearchParams(href.query)}`;
    return createElement("a", { href: url, className }, children);
  },
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, onLoad, style }: {
    src: string;
    alt: string;
    onLoad?: ReactEventHandler<HTMLImageElement>;
    style?: CSSProperties;
  }) => createElement("img", { src, alt, onLoad, style }),
  getImageProps: ({ src, sizes }: { src: string; sizes: string }) => ({ props: { srcSet: src, sizes } }),
}));

export class TestObserver {
  static instances: TestObserver[] = [];
  private readonly callback: IntersectionObserverCallback;
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    TestObserver.instances.push(this);
  }

  emit(target: Element, ratio: number) {
    const entry = { target, intersectionRatio: ratio, isIntersecting: ratio > 0 } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

export function matchMedia(query: string) {
  return vi.mocked(window.matchMedia).mock.results
    .map((result) => result.value)
    .find((media) => media.media.includes(query));
}

beforeEach(() => {
  TestObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", TestObserver);
  vi.stubGlobal("matchMedia", vi.fn((media: string) => Object.assign(new EventTarget(), { media, matches: false })));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
