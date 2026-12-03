import { Link, NavLink } from "react-router-dom";

export default function Navbar({ isLoggedIn = false }) {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        <Link to="/" className="text-3xl font-semibold">YardWise</Link>

        {/* Main navigation */}
        <nav aria-label="Main navigation"className="flex flex-wrap items-center gap-6 text-sm">

          {/* Authenticated navigation */}
          {isLoggedIn ? (
            <>
              <NavLink to="/dashboard" className="hover:underline">Dashboard</NavLink>
              <NavLink to="/projects" className="hover:underline">Projects</NavLink>
              <NavLink to="/properties" className="hover:underline">Properties</NavLink>
              <NavLink to="/recommendations" className="hover:underline">Recommendations </NavLink>
              <NavLink to="/plants" className="hover:underline">Plants</NavLink>
              <NavLink to="/reminders" className="hover:underline">Reminders</NavLink>
              <NavLink to="/settings" className="hover:underline">Settings</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className="hover:underline">Login</NavLink>
              <NavLink to="/register"className="rounded-md border px-4 py-2 hover:opacity-70">Sign Up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}