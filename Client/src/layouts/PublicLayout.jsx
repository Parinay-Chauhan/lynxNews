import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../features/categories/categorySlice.js";
import { logout } from "../features/auth/authSlice.js";
import { setFilters } from "../features/articles/articleSlice.js";
import lynxLogo from "../assets/lynx-logo.png";

export default function PublicLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { categories } = useSelector((state) => state.categories);
  const { user, token, role } = useSelector((state) => state.auth);

  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");

  const isAuthenticated = Boolean(token || user);
  const isAdmin = (role || user?.role) === "admin";

  useEffect(() => {
    if (!categories.length) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  useEffect(() => {
    setSearchInput(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    dispatch(setFilters({ search: trimmed, page: 1 }));

    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? "text-white bg-neutral-900"
        : "text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      {/* Top Editorial Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
        {/* Brand & Search Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              aria-label="Lynx News Home"
              className="flex items-center shrink-0"
            >
              <img
                src={lynxLogo}
                alt="Lynx News"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              {categories.slice(0, 5).map((cat) => {
                const slugOrId = cat.slug || cat._id;
                return (
                  <NavLink
                    key={cat._id || slugOrId}
                    to={`/category/${encodeURIComponent(slugOrId)}`}
                    className={navLinkClass}
                  >
                    {cat.name}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Search + Auth Actions */}
          <div className="flex items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search news..."
                aria-label="Search news"
                className="w-36 sm:w-56 md:w-64 px-3 py-1.5 text-sm bg-neutral-50 border border-neutral-300 focus:outline-none focus:border-neutral-900 text-neutral-900 placeholder:text-neutral-400"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 border border-neutral-900 cursor-pointer"
              >
                Search
              </button>
            </form>

            <div className="hidden sm:flex items-center gap-2 text-sm">
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="px-3 py-1.5 font-medium border border-neutral-900 text-neutral-900 hover:bg-neutral-100"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-1.5 font-medium text-neutral-700 hover:text-neutral-950 cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-3 py-1.5 font-medium text-neutral-700 hover:text-neutral-950"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-3 py-1.5 font-medium bg-neutral-900 text-white hover:bg-neutral-800"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile & Overflow Category Strip */}
        <div className="border-t border-neutral-100 bg-neutral-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `md:hidden text-xs font-medium px-2.5 py-1 whitespace-nowrap ${
                  isActive
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-700 hover:bg-neutral-200/70"
                }`
              }
            >
              Latest
            </NavLink>
            {categories.map((cat) => {
              const slugOrId = cat.slug || cat._id;
              return (
                <NavLink
                  key={cat._id || slugOrId}
                  to={`/category/${encodeURIComponent(slugOrId)}`}
                  className={({ isActive }) =>
                    `text-xs font-medium px-2.5 py-1 whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-neutral-900 text-white"
                        : "text-neutral-700 hover:bg-neutral-200/70"
                    }`
                  }
                >
                  {cat.name}
                </NavLink>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-neutral-200 bg-neutral-50 text-neutral-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <Link to="/" aria-label="Lynx News Home" className="inline-block">
              <img
                src={lynxLogo}
                alt="Lynx News"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-neutral-500 mt-1.5">
              &copy; {new Date().getFullYear()} Lynx News. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <Link to="/" className="hover:text-neutral-950">
              Home
            </Link>
            <Link to="/search" className="hover:text-neutral-950">
              Search
            </Link>
            {categories.slice(0, 4).map((cat) => {
              const slugOrId = cat.slug || cat._id;
              return (
                <Link
                  key={cat._id || slugOrId}
                  to={`/category/${encodeURIComponent(slugOrId)}`}
                  className="hover:text-neutral-950"
                >
                  {cat.name}
                </Link>
              );
            })}
            {!isAuthenticated ? (
              <Link to="/login" className="hover:text-neutral-950">
                Editor Login
              </Link>
            ) : isAdmin ? (
              <Link to="/admin" className="hover:text-neutral-950">
                Admin Panel
              </Link>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}