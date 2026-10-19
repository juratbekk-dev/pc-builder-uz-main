import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LocationProvider } from "@/contexts/LocationContext";
import Layout from "@/components/Layout";
import Chatbot from "@/components/Chatbot";
import Index from "./pages/Index";
import Components from "./pages/Components";
import ProductDetail from "./pages/ProductDetail";
import Builder from "./pages/Builder";
import Games from "./pages/Games";
import WorkPCs from "./pages/WorkPCs";
import Compare from "./pages/Compare";
import Account from "./pages/Account";
import UsedProducts from "./pages/UsedProducts";
import UsedProductDetail from "./pages/UsedProductDetail";
import DeliveryMapPage from "./pages/DeliveryMapPage";
import AiPage from "./pages/AiPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="pc-builder-theme">
      <LanguageProvider>
        <AuthProvider>
          <LocationProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/components" element={<Components />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/builder" element={<Builder />} />
                    <Route path="/games" element={<Games />} />
                    <Route path="/work-pcs" element={<WorkPCs />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/delivery" element={<DeliveryMapPage />} />
                    <Route path="/ai" element={<AiPage />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/used-pcs" element={<UsedProducts />} />
                    <Route path="/used-pcs/:id" element={<UsedProductDetail />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                  <Chatbot />
                </Layout>
              </BrowserRouter>
            </TooltipProvider>
          </LocationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
