import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";
import { TelegramProvider } from "./contexts/TelegramContext";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { Sidebar } from "./components/Sidebar";
import { UserWelcome } from "./components/UserWelcome";
import { HomePage } from "./pages/HomePage";
import { PronosticsPage } from "./pages/PronosticsPage";
import { TournamentPage } from "./pages/TournamentPage";
import { AdminPage } from "./pages/AdminPage";
import { Toaster } from "./components/ui/sonner";

function AppContent() {
  return (
    <div className="max-w-md mx-auto w-full min-h-screen relative bg-background text-foreground">
      <Header />
      <UserWelcome />
      <Sidebar />
      <main className="pb-20">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pronostics" element={<PronosticsPage />} />
          <Route path="/tournament/:tournamentId" element={<TournamentPage />} />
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
    <BrowserRouter>
      <TelegramProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </TelegramProvider>
    </BrowserRouter>
  );
}

export default App;
