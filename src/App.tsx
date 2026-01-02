import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { KeysProvider } from './contexts/KeysContext';

import { Settings } from './components/Settings';
import { MainInterface } from './components/MainInterface';

const App = () => {
  return (
    <KeysProvider>
      <Router>
        <Routes>
          <Route path="/" element={<MainInterface />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Router>
    </KeysProvider>
  );
};

export default App;
