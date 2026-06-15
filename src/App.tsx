import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence } from "framer-motion";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { MemoryFeatureNotification } from "@/components/MemoryFeatureNotification";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import Pricing from "./pages/Pricing";
import Contact from "./pages/Contact";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import StudentDetail from "./pages/StudentDetail";
import RubricBuilder from "./pages/RubricBuilder";

import Grade from "./pages/Grade";
import Settings from "./pages/Settings";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import Unsubscribe from "./pages/Unsubscribe";
import ScrollToTop from "@/components/ScrollToTop";
import OnboardingGate from "@/components/OnboardingGate";
import FirstRunTour from "@/components/FirstRunTour";
import { ActiveClassProvider } from "@/contexts/ActiveClassContext";
import Classes from "./pages/Classes";
import QuickAnalysis from "./pages/QuickAnalysis";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/pricing" element={<PageTransition><Pricing /></PageTransition>} />
        <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
        <Route path="/auth" element={<PageTransition><Auth /></PageTransition>} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
        <Route path="/dashboard" element={<PageTransition><ProtectedRoute><Dashboard /></ProtectedRoute></PageTransition>} />
        <Route path="/dashboard/student/:name" element={<PageTransition><ProtectedRoute><StudentDetail /></ProtectedRoute></PageTransition>} />
        <Route path="/analytics" element={<Navigate to="/dashboard" replace />} />
        <Route path="/grade" element={<PageTransition><ProtectedRoute><Grade /></ProtectedRoute></PageTransition>} />
        <Route path="/classes" element={<PageTransition><ProtectedRoute><Classes /></ProtectedRoute></PageTransition>} />
        <Route path="/quick-analysis" element={<PageTransition><ProtectedRoute><QuickAnalysis /></ProtectedRoute></PageTransition>} />
        <Route path="/rubrics" element={<PageTransition><ProtectedRoute><RubricBuilder /></ProtectedRoute></PageTransition>} />
        <Route path="/settings" element={<PageTransition><ProtectedRoute><Settings /></ProtectedRoute></PageTransition>} />
        <Route path="/unsubscribe" element={<PageTransition><Unsubscribe /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

const AppLayout = () => {
  const location = useLocation();
  const isGradePage = location.pathname === "/grade";
  const { loading } = useAuth();

  // Show loading fallback while auth initializes
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-3 border-slate-200"></div>
            <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-blue-600 animate-spin"></div>
          </div>
          <p className="text-sm text-slate-600 font-medium">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SpeedInsights />
      <MemoryFeatureNotification />
      <ScrollToTop />
      <OnboardingGate />
      <FirstRunTour />
      {!isGradePage && <Navbar />}
      <AnimatedRoutes />
      {!isGradePage && <Footer />}
    </>
  );
};

const App = () => (
  <ErrorBoundary>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Analytics />
            <AuthProvider>
              <ActiveClassProvider>
                <AppLayout />
              </ActiveClassProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
