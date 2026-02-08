import { useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  Trophy, 
  Users, 
  Calendar, 
  Target
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/predictor', label: 'Predictor', icon: Target },
  { path: '/matches', label: 'Matches', icon: Calendar },
  { path: '/teams', label: 'Teams', icon: Users },
  { path: '/leagues', label: 'Leagues', icon: Trophy },
];

export default function Sidebar() {
  const [location, setLocation] = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-56 bg-white border-r border-gray-200 shadow-sm">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-gray-200 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <span className="text-lg font-bold">🏏</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-blue-600">CricPredict</h1>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => setLocation(item.path)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-200 p-3">
          <p className="text-xs text-gray-400 text-center">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
}
