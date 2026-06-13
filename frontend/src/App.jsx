import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OAuthCallback from "./pages/OAuthCallback";
import Dashboard from "./pages/Dashboard";
import Notes from "./pages/Notes";
import NoteView from "./pages/NoteView";
import Quiz from "./pages/Quiz";
import QuizAttempt from "./pages/QuizAttempt";
import Flashcards from "./pages/Flashcards";
import Chat from "./pages/Chat";
import Layout from "./components/Layout";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen text-gray-400">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/oauth" element={<OAuthCallback />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="notes" element={<Notes />} />
        <Route path="notes/:id" element={<NoteView />} />
        <Route path="quiz" element={<Quiz />} />
        <Route path="quiz/:id" element={<QuizAttempt />} />
        <Route path="flashcards" element={<Flashcards />} />
        <Route path="chat" element={<Chat />} />
      </Route>
    </Routes>
  );
}
