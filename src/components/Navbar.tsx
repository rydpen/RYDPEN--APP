import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Sparkles,
  Zap,
  Layers,
  LayoutDashboard,
  Settings as SettingsIcon,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { startFirstRunTour } from "@/components/FirstRunTour";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Pricing", path: "/pricing" },
  { label: "Contact", path: "/contact" },
];

const appLinks = [
  { label: "Grade", path: "/grade", icon: Sparkles },
  { label: "Quick Analysis", path: "/quick-analysis", icon: Zap },
  { label: "Classes", path: "/classes", icon: Layers },
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const isActive = (p: string) => location.pathname === p;

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-2xl">
      <div className="glass rounded-full px-5 py-2 flex items-center justify-between">
        <Link to="/" className="text-base font-bold tracking-tight text-foreground">
          Rydpen
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1.5">
          {!user && (
            <>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors hover:text-foreground ${
                    isActive(link.path) ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <ThemeToggle />
              <Link
                to="/auth"
                className="ml-1 px-4 py-1.5 text-xs font-semibold rounded-full cta-outline hover:bg-white/20 transition-colors"
              >
                Sign In
              </Link>
            </>
          )}

          {user && (
            <TooltipProvider delayDuration={150}>
              <div className="flex items-center gap-0.5">
                {appLinks.map((link) => (
                  <Tooltip key={link.path}>
                    <TooltipTrigger asChild>
                      <Link
                        to={link.path}
                        aria-label={link.label}
                        className={cn(
                          "flex items-center justify-center w-8 h-8 rounded-full transition-colors",
                          isActive(link.path)
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                        )}
                      >
                        <link.icon size={14} />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-xs">
                      {link.label}
                    </TooltipContent>
                  </Tooltip>
                ))}

                <div className="w-px h-5 bg-border mx-1.5" />

                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors rounded-full">
                    More <ChevronDown size={12} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuLabel className="text-xs">Workspace</DropdownMenuLabel>
                    <DropdownMenuItem asChild className="text-xs">
                      <Link to="/settings">
                        <SettingsIcon size={13} className="mr-2" /> Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-xs">
                      <Link to="/pricing">Pricing</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-xs">
                      <Link to="/contact">Contact</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => startFirstRunTour()}
                      className="text-xs"
                    >
                      <HelpCircle size={13} className="mr-2" /> Show welcome tour
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1.5 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Theme</span>
                      <ThemeToggle />
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TooltipProvider>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="glass rounded-2xl mt-2 px-4 py-4 flex flex-col gap-1 md:hidden"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            {!user && (
              <>
                {navLinks.map((link) => (
                  <MobileLink key={link.path} to={link.path} active={isActive(link.path)} onClick={() => setMobileOpen(false)}>
                    {link.label}
                  </MobileLink>
                ))}
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 px-5 py-2 text-sm font-semibold rounded-lg cta-solid text-center"
                >
                  Sign In
                </Link>
              </>
            )}
            {user && (
              <>
                {appLinks.map((link) => (
                  <MobileLink
                    key={link.path}
                    to={link.path}
                    active={isActive(link.path)}
                    icon={link.icon}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </MobileLink>
                ))}
                <div className="h-px bg-border my-1" />
                <MobileLink to="/settings" active={isActive("/settings")} icon={SettingsIcon} onClick={() => setMobileOpen(false)}>
                  Settings
                </MobileLink>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    startFirstRunTour();
                  }}
                  className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted/60 transition-colors text-left"
                >
                  <HelpCircle size={14} /> Show welcome tour
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

function MobileLink({
  to,
  active,
  icon: Icon,
  children,
  onClick,
}: {
  to: string;
  active: boolean;
  icon?: LucideIcon;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      )}
    >
      {Icon && <Icon size={14} />}
      {children}
    </Link>
  );
}

export default Navbar;
