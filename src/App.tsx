import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocietyProvider } from "@/context/SocietyContext";
import AppLayout from "@/components/AppLayout";
import CommandPalette from "@/components/CommandPalette";
import AIAssistant from "@/components/AIAssistant";
import Dashboard from "./pages/Dashboard";
import Invoices from "./pages/Invoices";
import Members from "./pages/Members";
import Predictions from "./pages/Predictions";
import AuditLog from "./pages/AuditLog";
import DataBreachDemo from "./components/DataBreachDemo";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SocietyProvider>
          <CommandPalette />
          <AppLayout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/members" element={<Members />} />
              <Route path="/predictions" element={<Predictions />} />
              <Route path="/audit" element={<AuditLog />} />
              <Route path="/breach" element={<DataBreachDemo />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppLayout>
          <AIAssistant />
        </SocietyProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
