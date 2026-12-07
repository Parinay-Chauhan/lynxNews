import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearAuthError } from "../../features/auth/authSlice.js";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, token, role, loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    const resolvedRole = role || user?.role;
    if (token || user) {
      if (resolvedRole === "admin") {
        navigate("/admin", { replace: true });
      } else {
        const redirectTo = location.state?.from || "/";
        navigate(redirectTo, { replace: true });
      }
    }
  }, [user, token, role, navigate, location.state]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError("");
    if (error) dispatch(clearAuthError());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setValidationError("Please enter both email and password.");
      return;
    }

    dispatch(loginUser({ email, password }));
  };

  const displayError = validationError || error;

  return (
    <div className="max-w-md mx-auto my-6 sm:my-10 border border-neutral-200 bg-white p-6 sm:p-8">
      <div className="space-y-1.5 border-b border-neutral-200 pb-4 mb-6">
        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Account Access
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          Sign In
        </h1>
        <p className="text-sm text-neutral-600">
          Access your account or editorial workspace.
        </p>
      </div>

      {displayError && (
        <div
          role="alert"
          className="mb-5 p-3 border border-red-300 bg-red-50 text-sm text-red-800"
        >
          {displayError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="editor@example.com"
            className="w-full px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-700"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="w-full px-3.5 py-2 text-sm border border-neutral-300 bg-neutral-50 focus:bg-white focus:outline-none focus:border-neutral-900 text-neutral-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 text-sm font-semibold bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-600">
        <span>Don&apos;t have an account?</span>
        <Link
          to="/register"
          className="font-semibold text-neutral-900 hover:underline"
        >
          Create account →
        </Link>
      </div>
    </div>
  );
}