import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './AppContext';
import Header from './components/Header';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import NewsDetail from './pages/NewsDetail';
import Login from './pages/Login';
import AdminPanel from './pages/AdminPanel';

// Public Layout Wrapper including Header, Navbar, and Footer
function PublicLayout({ children }) {
  return (
    <>
      <Header />
      <Navbar />
      <div className="main-content-layout">
        {children}
      </div>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          {/* Public Views */}
          <Route 
            path="/" 
            element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            } 
          />
          <Route 
            path="/news/:id" 
            element={
              <PublicLayout>
                <NewsDetail />
              </PublicLayout>
            } 
          />

          {/* Secure Admin Portal Views */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}
