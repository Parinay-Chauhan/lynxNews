import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import PublicLayout from "./layouts/PublicLayout.jsx";
import HomePage from "./pages/public/Home.jsx";

const AdminLayout = lazy(() => import("./layouts/AdminLayout.jsx"));
const ArticleDetailPage = lazy(() => import("./pages/public/ArticleDetailsPage.jsx"));
const CategoryPage = lazy(() => import("./pages/public/CategoryPage.jsx"));
const SearchPage = lazy(() => import("./pages/public/SearchPage.jsx"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage.jsx"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage.jsx"));

const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage.jsx"));
const AdminArticlesPage = lazy(() => import("./pages/admin/AdminArticlesPage.jsx"));
const CreateArticlePage = lazy(() => import("./pages/admin/CreateArticlePage.jsx"));
const EditArticlePage = lazy(() => import("./pages/admin/EditArticlePage.jsx"));
const AdminCategoriesPage = lazy(() => import("./pages/admin/AdminCategoriesPage.jsx"));

const RouteFallback = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="h-8 w-48 bg-neutral-100 animate-pulse" />
        <div className="h-64 w-full bg-neutral-100 animate-pulse border border-neutral-200" />
    </div>
);

const AdminRoute = ({ children }) => {
    const { user, token, role } = useSelector((state) => state.auth);
    const resolvedRole = role || user?.role;
    const isAuthenticated = Boolean(token || user);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (resolvedRole !== "admin") {
        return <Navigate to="/" replace />
    }

    return children;
}


const App = () => {
    return (
        <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
                <Routes>
                    {/* Public Routes  */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/article/:slug" element={<ArticleDetailPage />} />
                        <Route path="/category/:slug" element={<CategoryPage />} />
                        <Route path="/search" element={<SearchPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                    </Route>

                    {/* Protected Admin Routes  */}
                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <AdminLayout />
                            </AdminRoute>
                        }
                    >
                        <Route index element={<AdminDashboardPage />} />
                        <Route path="articles" element={<AdminArticlesPage />} />
                        <Route path="articles/create" element={<CreateArticlePage />} />
                        <Route path="articles/edit/:id" element={<EditArticlePage />} />
                        <Route path="categories" element={<AdminCategoriesPage />} />
                    </Route>

                    {/* Fallback Route  */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}

export default App