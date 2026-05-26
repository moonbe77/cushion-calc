import { Link, Outlet, createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-rule bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight">
              Cushion Calculator
            </span>
            <span className="hidden text-xs text-ink/50 sm:inline">
              fabric · cut list · pricing
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <NavLink to="/">Design</NavLink>
            <NavLink to="/results">Results</NavLink>
            <NavLink to="/print">Print</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="no-print mt-12 border-t border-rule py-4 text-center text-xs text-ink/50">
        Workshop-friendly calc · measurements in centimetres · saved locally
      </footer>
    </div>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded px-3 py-1.5 hover:bg-canvas"
      activeProps={{ className: "rounded px-3 py-1.5 bg-ink text-white" }}
    >
      {children}
    </Link>
  );
}
