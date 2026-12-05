import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from "./Home.jsx";
import Leaderboard from "./Leaderboard.jsx";
import Quests from "./Quests.jsx";
import Questpage from "./Questpage.jsx";
import Results from "./Results.jsx";
import Login from "./Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route
            path="/quests"
            element={
              <ProtectedRoute>
                <Quests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quests/questpage"
            element={
              <ProtectedRoute>
                <Questpage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quests/questpage/results"
            element={
              <ProtectedRoute>
                <Results />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
