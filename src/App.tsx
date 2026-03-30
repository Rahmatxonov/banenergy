import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Energy from './pages/Energy';
import Weather from './pages/Weather';
import AIChat from './pages/AIChat';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
          <Sidebar />
          <main className="flex-1 lg:ml-64">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/energy" element={<Energy />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/ai" element={<AIChat />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
