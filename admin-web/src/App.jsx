import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import ComplaintManagement from './pages/ComplaintManagement';
import Progress from './pages/Progress';
import './App.css';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <AdminLogin />;
};

const AppLayout = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <div className={isLoginPage ? "auth-container" : "app-container"}>
      {!isLoginPage && <Navbar />}
      {isLoginPage ? (
        <Routes>
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/*" element={<AdminLogin />} />
        </Routes>
      ) : (
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<AdminLogin />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/complaints" element={<PrivateRoute><ComplaintManagement /></PrivateRoute>} />
            <Route path="/progress" element={<PrivateRoute><Progress /></PrivateRoute>} />
          </Routes>
        </main>
      )}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
