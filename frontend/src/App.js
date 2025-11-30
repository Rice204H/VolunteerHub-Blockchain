import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CampaignProvider } from './hooks/useCampaign.js';
import { AuthProvider } from './hooks/useAuth.js';

// --- IMPORT CÁC PAGE CŨ ---
import CampaignPage from './page/CampaignPage.js';
import CampaignDetailPage from './page/CampaignDetailPage.js';

// --- IMPORT CÁC PAGE MỚI (Vừa tạo) ---
import EventsPage from './page/EventsPage'; 
import CreateEventPage from './page/CreateEventPage';
import EventDetailPage from './page/EventDetailPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CampaignProvider>
          <Routes>
            {/* Route cho Gây quỹ (Cũ) */}
            <Route path="/" element={<CampaignPage />} />
            <Route path="/campaign/:address" element={<CampaignDetailPage />} />

            {/* Route cho Sự kiện Tình nguyện (Mới) */}
            <Route path="/events" element={<EventsPage />} />
            <Route path="/create-event" element={<CreateEventPage />} />
            <Route path="/event/:id" element={<EventDetailPage />} />
          </Routes>
        </CampaignProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;