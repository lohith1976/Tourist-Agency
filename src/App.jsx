import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import TravelChatbot from './components/TravelChatbot';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import CompareDrawer from './components/CompareDrawer';
import HomePage from './pages/HomePage';
import HolidaysPage from './pages/HolidaysPage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import DomesticToursPage from './pages/DomesticToursPage';
import InternationalToursPage from './pages/InternationalToursPage';
import PackagesListPage from './pages/PackagesListPage';
import PackageDetailPage from './pages/PackageDetailPage';
import CheckItineraryPage from './pages/CheckItineraryPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';

function AppShell() {
  const [enquiryModal, setEnquiryModal] = useState({ open: false, context: {} });

  function openEnquiry(context = {}) {
    setEnquiryModal({ open: true, context });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#1E293B]">
      <Navbar onOpenEnquiry={openEnquiry} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenEnquiry={openEnquiry} />} />
          <Route path="/holidays" element={<HolidaysPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/domestic-tours" element={<DomesticToursPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/international-tours" element={<InternationalToursPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/packages" element={<PackagesListPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/packages/:slug" element={<PackageDetailPage onOpenEnquiry={openEnquiry} />} />
          <Route path="/check-itinerary" element={<CheckItineraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      <Footer />
      <CompareDrawer />
      <TravelChatbot onOpenEnquiry={openEnquiry} />
      <EnquiryModal
        open={enquiryModal.open}
        initialContext={enquiryModal.context}
        onClose={() => setEnquiryModal({ open: false, context: {} })}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CompareProvider>
          <AppShell />
        </CompareProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
