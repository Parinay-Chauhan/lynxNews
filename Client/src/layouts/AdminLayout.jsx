import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice.js";
import lynxLogo from "../assets/lynx-logo.png";
import lynxIcon from "../assets/lynx-icon.png";

const navItems = [
  { label: "Dashboard", to: "/admin", end: true },
  { label: "All Articles", to: "/admin/articles", end: false },
  { label: "Create Article", to: "/admin/articles/create", end: false },
  { label: "Categories", to: "/admin/categories", end: false },
];

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center justify-between px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-neutral-900 text-white"
        : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
    }`;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-50 text-neutral-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 bg-white border-r border-neutral-200">
        <div className="h-16 px-5 border-b border-neutral-200 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img
              src={lynxLogo}
              alt="Lynx News"
              className="h-8 w-auto object-contain"
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 border-l border-neutral-300 pl-2.5">
              Admin
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-neutral-200 bg-neutral-50/70 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-neutral-900 truncate">
              {user?.fullName || user?.name || "Editor"}
            </p>
            <p className="text-neutral-500 truncate">{user?.email || "Admin account"}</p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Link
              to="/"
              className="flex-1 text-center px-2.5 py-1.5 text-xs font-medium border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-1.5 text-xs font-medium bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden px-2.5 py-1.5 text-xs font-semibold border border-neutral-300 text-neutral-800 hover:bg-neutral-100 cursor-pointer"
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
            <Link
              to="/admin"
              aria-label="Lynx News Admin"
              className="md:hidden shrink-0"
            >
              <img
                src={lynxIcon}
                alt="Lynx News"
                className="h-6 w-6 object-contain"
              />
            </Link>
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Editorial Control Room
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/articles/create"
              className="px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 whitespace-nowrap"
            >
              + New Article
            </Link>
            <Link
              to="/"
              className="md:hidden px-2.5 py-1.5 text-xs font-medium border border-neutral-300 text-neutral-800 hover:bg-neutral-100 whitespace-nowrap"
            >
              Site
            </Link>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-neutral-200 px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={linkClass}
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
              <span className="text-neutral-600 truncate">
                {user?.email || "Admin"}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="font-semibold text-neutral-900 hover:underline cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        )}

        {/* Active Admin Page */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}