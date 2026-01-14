import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateGig from './pages/CreateGig';
import GigDetails from './pages/GigDetails';
import ProtectedRoute from './components/ProtectedRoute'; // We'll create this
import Navbar from './components/Navbar'; // We'll create this

import { SocketProvider } from './context/SocketContext';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={<Dashboard />} />
                <Route path="/gigs/create" element={
                  <ProtectedRoute>
                    <CreateGig />
                  </ProtectedRoute>
                } />
                <Route path="/gigs/:id" element={
                  <ProtectedRoute>
                    <GigDetails />
                  </ProtectedRoute>
                } />
              </Routes>
            </div>
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
