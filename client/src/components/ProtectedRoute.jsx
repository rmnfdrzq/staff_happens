import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: "100vh" }}>
        <div className="spinner"></div>
        <p className="margin-left-sm">Loading user session...</p>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/instructions" replace />;
};

export default ProtectedRoute;
