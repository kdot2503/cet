import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  ShieldAlert, 
  Settings,
  LogOut
} from 'lucide-react';
import { clsx } from 'clsx';

export type ViewType = 'dashboard' | 'patients' | 'resources' | 'emergency' | 'command' | 'settings';

interface NavigationProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeView, onViewChange }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'command', label: 'Command Center', icon: ShieldAlert },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'resources', label: 'Resources', icon: BarChart3 },
    { id: 'emergency', label: 'Emergency Hub', icon: ShieldAlert },
  ];

  return (
    <nav className="w-20 lg:w-64 border-r border-[#141414] flex flex-col bg-white/50 backdrop-blur-md h-screen sticky top-0">
      <div className="p-6 border-b border-[#141414] hidden lg:block">
        <h2 className="text-xs font-mono uppercase tracking-widest opacity-50">Medical Command</h2>
      </div>

      <div className="flex-1 py-6 flex flex-col gap-2 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)}
              className={clsx(
                "flex items-center gap-4 p-3 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "bg-[#141414] text-[#E4E3E0]" 
                  : "hover:bg-[#141414]/5 text-[#141414]"
              )}
            >
              <Icon className={clsx("w-5 h-5", isActive ? "opacity-100" : "opacity-50 group-hover:opacity-100")} />
              <span className="hidden lg:block text-sm font-medium tracking-tight">{item.label}</span>
              
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#E4E3E0] rounded-r-full lg:hidden" />
              )}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#141414] flex flex-col gap-2">
        <button 
          onClick={() => onViewChange('settings')}
          className={clsx(
            "flex items-center gap-4 p-3 rounded-lg transition-all duration-200 group relative",
            activeView === 'settings' 
              ? "bg-[#141414] text-[#E4E3E0]" 
              : "hover:bg-[#141414]/5 text-[#141414] opacity-50 hover:opacity-100"
          )}
        >
          <Settings className="w-5 h-5" />
          <span className="hidden lg:block text-sm font-medium">Settings</span>
        </button>
        <button className="flex items-center gap-4 p-3 rounded-lg text-red-600 opacity-50 hover:opacity-100 transition-opacity">
          <LogOut className="w-5 h-5" />
          <span className="hidden lg:block text-sm font-medium">Exit System</span>
        </button>
      </div>
    </nav>
  );
};
