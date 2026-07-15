import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Gallery from './pages/Gallery';
import Videos from './pages/Videos';
import Voices from './pages/Voices';
import Events from './pages/Events';
import Contact from './pages/Contact';
import Grievance from './pages/Grievance';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import { AppProvider, useApp } from './AppContext';
import './index.css';

function AppContent() {
  const location = useLocation();
  const { user } = useApp();
  const isAdminRoute = location.pathname === '/webmastertvk' || location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Navbar />}
      <main style={{ minHeight: '80vh' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:id" element={<NewsDetail />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/voices" element={<Voices />} />
          <Route path="/events" element={<Events />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/grievance" element={<Grievance />} />
          <Route path="/webmastertvk" element={user ? <AdminPanel /> : <Login />} />
          <Route path="/admin" element={<Navigate to="/webmastertvk" replace />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}

export default App;
