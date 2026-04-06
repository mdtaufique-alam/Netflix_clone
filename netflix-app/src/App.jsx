import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SignIn from './pages/SignIn';
import Home from './pages/Home';
import Search from './pages/Search';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import NetworkStatus from './components/NetworkStatus';

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main style={{ paddingTop: '80px' }}>{children}</main>
  </>
);

function App() {
  return (
    <Router>
      <NetworkStatus />
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/signup" element={<SignIn initialMode="signup" />} />
        <Route path="/browse/*" element={<Layout><Home /></Layout>} />
        <Route path="/search" element={<Layout><Search /></Layout>} />
        <Route path="/profile" element={<Layout><Profile /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App;
