import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import ToastContainer from './components/Toast';
import ConfirmDialog from './components/ConfirmDialog';
import { HomePage, EntryPage } from './pages';

function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/entry/:id" element={<EntryPage />} />
      </Routes>
      <ToastContainer />
      <ConfirmDialog />
    </div>
  );
}

export default App;
