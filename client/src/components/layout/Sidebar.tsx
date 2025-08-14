import { useLocation } from "wouter";
import { Link } from "wouter";
import { 
  BarChart3, 
  Lightbulb, 
  Calendar, 
  TrendingUp, 
  Settings, 
  Zap, 
  User,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { logOut } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await logOut();
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "There was an error logging out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Ideas", href: "/ideas", icon: Lightbulb },
    { name: "Schedule", href: "/schedule", icon: Calendar },
    { name: "Analytics", href: "/analytics", icon: TrendingUp },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <aside className="w-60 bg-dark-secondary border-r border-gray-800 flex flex-col">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-electric-blue to-neon-purple rounded-lg flex items-center justify-center">
            <Zap className="text-white w-4 h-4" />
          </div>
          <h1 className="text-xl font-bold text-text-primary">Xcelerate</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (location === "/" && item.href === "/dashboard");
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <Link 
                  href={item.href} 
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-150
                    ${isActive 
                      ? 'bg-electric-blue/20 text-electric-blue border-l-4 border-electric-blue' 
                      : 'text-text-secondary hover:bg-gray-800 hover:text-text-primary'
                    }
                  `}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-r from-neon-purple to-electric-blue rounded-full flex items-center justify-center">
            {user?.photoURL ? (
              <img 
                src={user.photoURL} 
                alt="Profile" 
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="text-white w-4 h-4" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate" data-testid="text-user-name">
              {user?.displayName || user?.email?.split('@')[0] || "User"}
            </p>
            <p className="text-xs text-text-secondary truncate" data-testid="text-user-email">
              {user?.email || "user@example.com"}
            </p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start text-text-secondary hover:text-red-400 hover:bg-red-400/10"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
