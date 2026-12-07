import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import PublicLayout from "./layouts/PublicLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";

import HomePage from "./pages/public/Home.jsx";
import ArticleDetailPage from "./pages/public/ArticleDetailsPage.jsx";
import CategoryPage from "./pages/public/CategoryPage.jsx";
import SearchPage from "./pages/public/SearchPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage.jsx";
import AdminArticlesPage from "./pages/admin/AdminArticlesPage.jsx";
import CreateArticlePage from "./pages/admin/CreateArticlePage.jsx";
import EditArticlePage from "./pages/admin/EditArticlePage.jsx";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage.jsx";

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
        </BrowserRouter>
    );
}

export default App