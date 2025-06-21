import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import HomePage from "./pages/HomePage";
import StartGamePage from "./pages/StartGamePage";
import PlayGamePage from "./pages/PlayGamePage";
import InstructionsPage from "./pages/InstructionsPage";
import ProfilePage from "./pages/ProfilePage";
import Header from "./components/UI/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import GlassDistortionFilter from "./components/UI/GlassDistortionFilter";
import "./styles/_base.css";

const App = () => {
  return (
    <Router>
      <Header />
      <GlassDistortionFilter />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/instructions" element={<InstructionsPage />} />
          <Route path="/game/demo" element={<PlayGamePage />} />
          <Route path="/game" element={<StartGamePage />} />
          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/game/:id" element={<PlayGamePage />} />
          </Route>
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
