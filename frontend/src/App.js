import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";
import { TelegramProvider } from "./contexts/TelegramContext";
import { TonConnectUIProvider } from "@tonconnect/ui-react";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { Sidebar } from "./components/Sidebar";
import { HomePage } from "./pages/HomePage";
import { PronosticsPage } from "./pages/PronosticsPage";
import { TournamentPage } from "./pages/TournamentPage";
import { AdminPage } from "./pages/AdminPage";
import { EarnPage } from "./pages/EarnPage";
import { Toaster } from "./components/ui/sonner";
import { useGlobalClickSound } from "./hooks/useClickSound";

const manifestUrl = `${window.location.origin}/tonconnect-manifest.json`;

function AppContent() {
  // Enable global click sound on all clickable elements
  useGlobalClickSound();
  
  return (
    <div className="max-w-md mx-auto w-full h-full relative bg-background text-foreground flex flex-col overflow-hidden">
      <Header />
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-20">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pronostics" element={<PronosticsPage />} />
          <Route path="/tournament/:tournamentId" element={<TournamentPage />} />
          <Route path="/earn" element={<EarnPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      <BottomNav />
      <Toaster position="top-center" richColors />
    </div>
  );
}

function App() {
  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <BrowserRouter>
        <TelegramProvider>
          <AppProvider>
            <AppContent />
          </AppProvider>
        </TelegramProvider>
      </BrowserRouter>
    </TonConnectUIProvider>
  );
}

export default App;
