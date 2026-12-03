import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t">

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">

        <div className="space-y-3 lg:col-span-2">
          <Link to="/" className="text-2xl font-semibold">YardWise</Link>

          <p className="font-medium" style={{paddingTop: 20}}>The New Way to Design & Build Your Yard.</p>

          <p className="max-w-md text-sm opacity-70">Plan, design, and manage your plants, garden, and
            landscaping projects in one place.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Explore</h3>

          <nav aria-label="Footer navigation"className="flex flex-col items-start gap-3 text-sm">
            <Link to="/" className="hover:underline">Home</Link>
            <Link to="/plants" className="hover:underline">Plant Library</Link>
            <Link to="/properties" className="hover:underline">Properties</Link>
            <Link to="/projects" className="hover:underline">Projects</Link>
            <Link to="/recommendations" className="hover:underline">Recommendations</Link>
          </nav>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Account</h3>

          <nav aria-label="Account navigation"className="flex flex-col items-start gap-3 text-sm">
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/register" className="hover:underline">Create Account</Link>
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}