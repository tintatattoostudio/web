/** CSS-only entrance, so server-rendered pages are visible without JavaScript. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
