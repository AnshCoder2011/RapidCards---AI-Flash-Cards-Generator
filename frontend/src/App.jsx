import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import { AuthContext } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateFlashcards from "./pages/CreateFlashcards";
import ReviewFlashcards from "./pages/ReviewFlashcards";

function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading)
    return <div className="text-white text-center mt-20">Loading...</div>;

  return (
    <Routes>
      {/* If logged in, redirect from login to dashboard */}
      <Route
        path="/login"
        element={!user ? <LoginPage /> : <Navigate to="/" replace />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      {/* Protect dashboard route, redirect to login if no user */}
      <Route path="/flashcards/create" element={<CreateFlashcards />} />
      <Route path="/flashcards/review/:id" element={<ReviewFlashcards />} />
      <Route path="/flashcards/review/:setId" element={<ReviewFlashcards />} />
    </Routes>
  );
}

export default App;
