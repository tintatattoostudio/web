type PageLayoutProps = {
  children: React.ReactNode;
};

/**
 * Lifts page content above the fixed artwork backdrop, which lives in the
 * locale layout (`ScrollEffects`) so it persists across navigations.
 */
export function PageLayout({ children }: PageLayoutProps) {
  return <div className="relative z-10 min-h-screen">{children}</div>;
}
