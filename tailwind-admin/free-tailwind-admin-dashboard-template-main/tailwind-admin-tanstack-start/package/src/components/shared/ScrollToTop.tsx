import { useLocation } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { useEffect } from "react";

export default function ScrollToTop({
  children,
}: {
  children: ReactElement | null;
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  return children || null;
}
