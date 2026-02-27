import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/i18n/LanguageContext";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import About from "@/pages/about";
import Services from "@/pages/services";
import Portfolio from "@/pages/portfolio";
import Booking from "@/pages/booking";
import Contact from "@/pages/contact";
import Blog from "@/pages/blog";
import PrivacyPolicy from "@/pages/privacy";
import TermsOfService from "@/pages/terms";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminTeam from "@/pages/admin/team";
import AdminBookings from "@/pages/admin/bookings";
import AdminBookingDetail from "@/pages/admin/booking-detail";
import AdminLogin from "@/pages/admin/login";
import TeamDashboard from "@/pages/admin/team-dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminEquipment from "@/pages/admin/equipment";
import AdminContent from "@/pages/admin/content";
import AdminTestimonials from "@/pages/admin/testimonials";
import AdminPartners from "@/pages/admin/partners";
import RatePage from "@/pages/rate";
import TrackPage from "@/pages/track";
import SelectPage from "@/pages/select";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useLocation } from "wouter";

function Router() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdmin && <Navbar />}
      <main className="flex-grow">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/about" component={About} />
          <Route path="/services" component={Services} />
          <Route path="/portfolio" component={Portfolio} />
          <Route path="/booking" component={Booking} />
          <Route path="/contact" component={Contact} />
          <Route path="/blog" component={Blog} />
          <Route path="/privacy" component={PrivacyPolicy} />
          <Route path="/terms" component={TermsOfService} />
          <Route path="/rate/:token" component={RatePage} />
          <Route path="/track/:token" component={TrackPage} />
          <Route path="/select/:token" component={SelectPage} />
          
          {/* Admin Routes */}
          <Route path="/admin/login" component={AdminLogin} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/team" component={AdminTeam} />
          <Route path="/admin/bookings" component={AdminBookings} />
          <Route path="/admin/bookings/:id" component={AdminBookingDetail} />
          <Route path="/admin/my-work" component={TeamDashboard} />
          <Route path="/admin/users" component={AdminUsers} />
          <Route path="/admin/equipment" component={AdminEquipment} />
          <Route path="/admin/content" component={AdminContent} />
          <Route path="/admin/testimonials" component={AdminTestimonials} />
          <Route path="/admin/partners" component={AdminPartners} />
          
          <Route component={NotFound} />
        </Switch>
      </main>
      {!isAdmin && <Footer />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
