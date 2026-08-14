import { useCallback, useEffect, useRef, useState } from "react";

function resolveScrollBehavior(preferred: ScrollBehavior): ScrollBehavior {
  if (typeof window === "undefined") return preferred;
  if (typeof window.matchMedia !== "function") return preferred;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "auto";
  }
  return preferred;
}

interface UsePathwayScrollSpyOptions {
  sectionIds: string[];
  initialSectionId?: string | null;
  onActiveChange?: (sectionId: string) => void;
}

export function usePathwayScrollSpy({
  sectionIds,
  initialSectionId,
  onActiveChange,
}: UsePathwayScrollSpyOptions) {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    initialSectionId ?? "overview",
  );
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());
  const scrollingToRef = useRef<string | null>(null);

  const registerSection = useCallback((sectionId: string, node: HTMLElement | null) => {
    if (node) {
      sectionRefs.current.set(sectionId, node);
    } else {
      sectionRefs.current.delete(sectionId);
    }
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string, behavior: ScrollBehavior = "smooth") => {
      const node = sectionRefs.current.get(sectionId);
      if (!node) return;
      scrollingToRef.current = sectionId;
      setActiveSectionId(sectionId);
      if (typeof node.scrollIntoView === "function") {
        node.scrollIntoView({
          behavior: resolveScrollBehavior(behavior),
          block: "start",
        });
      }
      window.setTimeout(() => {
        scrollingToRef.current = null;
      }, 600);
    },
    [],
  );

  useEffect(() => {
    if (!initialSectionId) return;
    const node = sectionRefs.current.get(initialSectionId);
    if (!node) return;
    scrollingToRef.current = initialSectionId;
    setActiveSectionId(initialSectionId);
    if (typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ behavior: resolveScrollBehavior("auto"), block: "start" });
    }
    window.setTimeout(() => {
      scrollingToRef.current = null;
    }, 100);
  }, [initialSectionId]);

  useEffect(() => {
    const observed = sectionIds
      .map((id) => sectionRefs.current.get(id))
      .filter((node): node is HTMLElement => Boolean(node));

    if (!observed.length) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollingToRef.current) return;

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const topmost = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.target.getBoundingClientRect().top -
              b.target.getBoundingClientRect().top,
          )[0];

        const target = visible[0] ?? topmost;
        if (!target) return;

        const sectionId = target.target.getAttribute("data-section-id");
        if (!sectionId) return;

        setActiveSectionId((current) => {
          if (current === sectionId) return current;
          onActiveChange?.(sectionId);
          return sectionId;
        });
      },
      {
        rootMargin: "-15% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    for (const node of observed) {
      observer.observe(node);
    }

    return () => observer.disconnect();
  }, [sectionIds, onActiveChange]);

  return {
    activeSectionId,
    registerSection,
    scrollToSection,
  };
}
