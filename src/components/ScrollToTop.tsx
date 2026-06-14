import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Synchronously scrolls to top on every route change BEFORE the next paint,
 * so new pages never inherit prior scroll position and never appear
 * "broken" until the user refreshes.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
