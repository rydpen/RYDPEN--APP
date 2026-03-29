import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Pricing", path: "/pricing" },
  { label: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-2xl">
      <div className="glass rounded-full px-5 py-2 flex items-center justify-between">
        <Link to="/" className="text-base font-bold tracking-tight text-foreground">
          Rydpen
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-xs font-medium transition-colors hover:text-foreground ${
                location.pathname === link.path ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/grade" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                AI Grading
              </Link>
              <Link to="/dashboard" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <Link to="/analytics" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                Analytics
              </Link>
              <Link to="/settings" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                Settings
              </Link>
              <button
                onClick={signOut}
                className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-lg cta-outline hover:bg-white/20 transition-colors"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="px-4 py-1.5 text-xs font-semibold rounded-lg cta-outline hover:bg-white/20 transition-colors"
            >
              Sign In
            </Link>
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
            className="glass rounded-xl mt-2 px-4 py-3 flex flex-col gap-3 md:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.path ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/grade" onClick={() => setMobileOpen(false)} className={`text-sm font-medium transition-colors ${location.pathname === "/grade" ? "text-foreground" : "text-muted-foreground"}`}>
                  AI Grading
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={`text-sm font-medium transition-colors ${location.pathname === "/dashboard" ? "text-foreground" : "text-muted-foreground"}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/analytics"
                  onClick={() => setMobileOpen(false)}
                  className={`text-sm font-medium transition-colors ${location.pathname === "/analytics" ? "text-foreground" : "text-muted-foreground"}`}
                >
                  Analytics
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMobileOpen(false)}
                  className={`text-sm font-medium transition-colors ${location.pathname === "/settings" ? "text-foreground" : "text-muted-foreground"}`}
                >
                  Settings
                </Link>
                <button
                  onClick={() => { signOut(); setMobileOpen(false); }}
                  className="px-5 py-2 text-sm font-semibold rounded-lg cta-solid text-center flex items-center justify-center gap-2"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </>
            
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="px-5 py-2 text-sm font-semibold rounded-lg cta-solid text-center"
              >
                Sign In
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
