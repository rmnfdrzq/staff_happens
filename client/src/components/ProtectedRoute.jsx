import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Loader from "./Loader";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    <Loader />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/instructions" replace />;
};

export default ProtectedRoute;
