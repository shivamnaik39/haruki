import { cn } from "@/lib/utils";
import { NavLink } from "react-router-dom";
import appLogo from "@/assets/app-logo.png?url";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  return (
    <nav className="border-b bg-background px-6 py-3 flex items-center">
      <div className="flex items-center gap-2">
        <img src={appLogo} alt="Haruki" className="h-8 w-8" />
        <span className="font-bold text-lg tracking-tight">haruki</span>
      </div>

      <div className="flex items-center gap-4 ml-auto">
        <div className="flex gap-4">
          {[
            { to: "/dashboard", label: "Dashboard" },
            { to: "/assets", label: "Assets" },
          ].map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "text-sm font-medium transition-colors hover:text-foreground",
                  isActive ? "text-foreground" : "text-muted-foreground",
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
        <ThemeToggle />
      </div>
    </nav>
  );
}
