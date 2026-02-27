import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  CalendarDays, 
  Users, 
  Settings, 
  LogOut, 
  Menu,
  X,
  Briefcase,
  Shield,
  Package,
  FileText,
  Quote,
  Handshake
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, isAuthenticated, isLoading, logout, isAdmin } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation("/admin/login");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const adminNavItems = [
    { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { href: "/admin/bookings", label: "Bookings", icon: <CalendarDays size={20} /> },
    { href: "/admin/team", label: "Team", icon: <Users size={20} /> },
    { href: "/admin/equipment", label: "Equipment", icon: <Package size={20} /> },
    { href: "/admin/content", label: "Content", icon: <FileText size={20} /> },
    { href: "/admin/testimonials", label: "Testimonials", icon: <Quote size={20} /> },
    { href: "/admin/partners", label: "Partners", icon: <Handshake size={20} /> },
    { href: "/admin/users", label: "Users", icon: <Shield size={20} /> },
  ];

  const teamNavItems = [
    { href: "/admin/my-work", label: "My Work", icon: <Briefcase size={20} /> },
  ];

  const navItems = isAdmin ? adminNavItems : teamNavItems;

  const userInitials = user?.name 
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : "AD";

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background flex">
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-card border-r border-white/10 transition-all duration-300 flex flex-col`}>
        <div className="p-6 border-b border-white/10">
          <Link href="/">
            <h1 className={`font-serif font-bold ${isSidebarOpen ? 'text-2xl' : 'text-lg text-center'}`}>
              BZ<span className="text-primary">GM</span>
            </h1>
          </Link>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const isActive = location === item.href || 
                (item.href !== "/admin" && location.startsWith(item.href));
              
              return (
                <li key={item.href}>
                  <Link href={item.href}>
                    <div
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                        isActive 
                          ? 'bg-primary text-primary-foreground' 
                          : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                      }`}
                      data-testid={`nav-${item.label.toLowerCase()}`}
                    >
                      {item.icon}
                      {isSidebarOpen && <span>{item.label}</span>}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className={`flex items-center gap-3 ${isSidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
              {userInitials}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate" data-testid="text-admin-name">
                  {user?.name || "Admin"}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role?.replace("_", " ") || "User"}</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            className={`mt-4 text-muted-foreground hover:text-white ${isSidebarOpen ? 'w-full justify-start' : 'w-full justify-center'}`}
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="ml-2">Logout</span>}
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-muted-foreground hover:text-white"
            data-testid="button-toggle-sidebar"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Welcome back, <span className="text-foreground">{user?.name || "Admin"}</span>
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
