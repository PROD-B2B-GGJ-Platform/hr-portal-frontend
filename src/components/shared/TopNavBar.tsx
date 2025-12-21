import React, { useState, useRef, useEffect } from 'react';
import { Search, Zap, Bell } from 'lucide-react';

interface TopNavBarProps {
  userName?: string;
  portalName?: string;
}

export function TopNavBar({ userName: propUserName, portalName = 'Portal' }: TopNavBarProps) {
  const [userName, setUserName] = useState('User');
  const [showMessageTray, setShowMessageTray] = useState(false);
  const [showRecent, setShowRecent] = useState(false);
  const [showNavigation, setShowNavigation] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  
  // Refs for button positions
  const notificationRef = useRef<HTMLButtonElement>(null);
  const recentRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get username from sessionStorage (set by SSO)
    const email = sessionStorage.getItem('userEmail');
    if (email) {
      const name = email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
      setUserName(name);
    } else if (propUserName) {
      setUserName(propUserName);
    }
  }, [propUserName]);

  // Get dropdown position based on ref
  const getDropdownPosition = (ref: React.RefObject<HTMLElement>) => {
    if (!ref.current) return { top: 50, left: 0 };
    const rect = ref.current.getBoundingClientRect();
    return {
      top: rect.bottom + 2,
      left: rect.left
    };
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = 'http://localhost:3005/login';
  };

  return (
    <nav className="bg-[#181818] border-b border-[#2a2a2a] mt-2">
      {/* Single Row: Logo | Notification icon + Recent + Navigation + Search + Help + User + LogOff */}
      <div className="h-14 px-4 flex items-center justify-between">
        {/* Left: Logo */}
        <a href="http://localhost:3005/dashboard/home" className="flex items-center gap-2 hover:opacity-90">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md" style={{ background: 'linear-gradient(135deg, rgb(108, 71, 255) 0%, rgb(91, 141, 255) 100%)' }}>
            <Zap className="w-5 h-5 text-white fill-white" strokeWidth={0} />
          </div>
          <div className="flex flex-col items-start justify-center -space-y-0.5">
            <span className="text-[14px] font-bold text-white leading-none">GoGrabJob</span>
            <span className="text-[8px] font-medium text-gray-400 leading-none">Enterprise</span>
          </div>
        </a>

        {/* Right: All nav items including notification */}
        <div className="flex items-center gap-3">
            {/* Notification Icon */}
            <button 
              ref={notificationRef}
              onClick={() => setShowMessageTray(!showMessageTray)}
              className="relative p-1.5 hover:bg-[#2a2a2a] rounded"
            >
              <Bell className="w-4 h-4 text-white" />
              <span className="absolute -top-0.5 -right-0.5 bg-[#6b4b9e] text-white text-[7px] font-medium rounded-full h-3 w-3 flex items-center justify-center">7</span>
            </button>

            {/* Recent Dropdown */}
            <button 
              ref={recentRef}
              onClick={() => {
                setShowRecent(!showRecent);
                setShowNavigation(false);
                setShowSearch(false);
                setShowMessageTray(false);
              }}
              className="px-2 py-1 text-[11px] font-medium text-white hover:bg-[#2a2a2a] rounded flex items-center gap-1"
            >
              Recent
              <span className="text-[9px]">▼</span>
            </button>

            {/* Navigation Dropdown */}
            <button 
              ref={navigationRef}
              onClick={() => {
                setShowNavigation(!showNavigation);
                setShowRecent(false);
                setShowSearch(false);
                setShowMessageTray(false);
              }}
              className="px-2 py-1 text-[11px] font-medium text-white hover:bg-[#2a2a2a] rounded flex items-center gap-1"
            >
              Navigation
              <span className="text-[9px]">▼</span>
            </button>

            {/* Search */}
            <div ref={searchRef} className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search"
                onClick={() => {
                  setShowSearch(!showSearch);
                  setShowRecent(false);
                  setShowNavigation(false);
                  setShowMessageTray(false);
                }}
                className="w-32 h-7 pl-7 pr-6 bg-[#0F1419] border border-[#2a2a2a] text-[10px] text-white placeholder-gray-400 focus:outline-none focus:border-[#A855F7] cursor-pointer"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-gray-400 pointer-events-none">▼</span>
            </div>

          {/* Help */}
          <button className="px-2 py-1 text-[11px] font-medium text-white hover:bg-[#2a2a2a] rounded">
            Help
          </button>

          {/* User Name - Admin in blue */}
          <a 
            href="http://localhost:3005/dashboard/profile"
            className="px-2 py-1 text-[11px] font-medium text-blue-400 hover:bg-[#2a2a2a] rounded hover:underline"
            title="View Profile"
          >
            {userName}
          </a>

          {/* Log Off */}
          <button 
            onClick={handleLogout}
            className="px-2 py-1 text-[11px] font-medium text-white hover:bg-[#2a2a2a] rounded"
          >
            Log Off
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {(showRecent || showNavigation || showSearch) && (
        <div className="fixed inset-0 z-40" onClick={() => {
          setShowRecent(false);
          setShowNavigation(false);
          setShowSearch(false);
        }} />
      )}

      {/* Recent Dropdown */}
      {showRecent && (() => {
        const pos = getDropdownPosition(recentRef);
        return (
          <div style={{ position: 'fixed', top: `${pos.top}px`, left: `${pos.left}px` }} className="w-64 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-50 max-h-[70vh] overflow-y-auto">
            <div className="px-3 py-2 border-b border-[#2a2a2a] bg-[#181818]">
              <h3 className="text-[10px] font-semibold text-[#e0e0e0]">Recent Items</h3>
            </div>
            <div className="py-1">
              <a href="http://localhost:3024" onClick={() => setShowRecent(false)} className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">HR Portal</a>
              <a href="http://localhost:3025" onClick={() => setShowRecent(false)} className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Workforce Management</a>
              <a href="http://localhost:3027" onClick={() => setShowRecent(false)} className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Learning & Development</a>
            </div>
          </div>
        );
      })()}

      {/* Navigation Dropdown with Flyouts - [SAME AS BEFORE, TRUNCATED FOR BREVITY] */}
      {showNavigation && (() => {
        const pos = getDropdownPosition(navigationRef);
        const navDropdownLeft = pos.left;
        const navDropdownWidth = 224;
        
        return (
          <div style={{ position: 'fixed', top: `${pos.top}px`, left: `${pos.left}px` }} className="w-56 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-50 max-h-[95vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
            <div className="px-3 py-2 border-b border-[#2a2a2a] bg-[#181818]">
              <h3 className="text-[10px] font-semibold text-[#e0e0e0]">Navigation</h3>
            </div>
            <div className="py-1">
              <div onMouseEnter={() => setHoveredCategory('admin')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span>Administration</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
              <div onMouseEnter={() => setHoveredCategory('talent')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span>Talent Management</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
              <div onMouseEnter={() => setHoveredCategory('development')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span>Employee Development</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
              <div onMouseEnter={() => setHoveredCategory('operations')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span>Operations</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
              <div onMouseEnter={() => setHoveredCategory('integration')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span>Integration & Security</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
              <div onMouseEnter={() => setHoveredCategory('framework')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span>Framework Services</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
              <div onMouseEnter={() => setHoveredCategory('monitoring-tools')} onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a] cursor-pointer flex items-center justify-between">
                  <span className="font-medium">🔧 Monitoring & Tools</span>
                  <span className="text-[8px]">▶</span>
                </div>
              </div>
            </div>

            {/* Flyout Panels */}
            {hoveredCategory === 'admin' && (
              <div style={{ position: 'fixed', top: `${pos.top + 40}px`, left: `${navDropdownLeft + navDropdownWidth}px` }}
                className="w-56 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-[60]"
                onMouseEnter={() => setHoveredCategory('admin')}
                onMouseLeave={() => setHoveredCategory(null)}>
                <a href="http://localhost:3005/dashboard/tenant-management" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Tenant Management</a>
                <a href="http://localhost:3005/dashboard/workflows" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">🔄 Workflows & SAGAs</a>
              </div>
            )}
            {hoveredCategory === 'talent' && (
              <div style={{ position: 'fixed', top: `${pos.top + 40 + 28}px`, left: `${navDropdownLeft + navDropdownWidth}px` }}
                className="w-52 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-[60]"
                onMouseEnter={() => setHoveredCategory('talent')}
                onMouseLeave={() => setHoveredCategory(null)}>
                <a href="http://localhost:3008" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">AI Interview</a>
              </div>
            )}
            {hoveredCategory === 'development' && (
              <div style={{ position: 'fixed', top: `${pos.top + 40 + 28 + 28}px`, left: `${navDropdownLeft + navDropdownWidth}px` }}
                className="w-52 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-[60]"
                onMouseEnter={() => setHoveredCategory('development')}
                onMouseLeave={() => setHoveredCategory(null)}>
                <a href="http://localhost:3027" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Learning & Development</a>
              </div>
            )}
            {hoveredCategory === 'operations' && (
              <div style={{ position: 'fixed', top: `${pos.top + 40 + 28 + 28 + 28}px`, left: `${navDropdownLeft + navDropdownWidth}px` }}
                className="w-48 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-[60]"
                onMouseEnter={() => setHoveredCategory('operations')}
                onMouseLeave={() => setHoveredCategory(null)}>
                <a href="http://localhost:3025" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Workforce Management</a>
                <a href="http://localhost:3024" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">HR Portal</a>
                <a href="http://localhost:3000" className="block px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Analytics Portal</a>
              </div>
            )}
            {hoveredCategory === 'monitoring-tools' && (
              <div style={{ position: 'fixed', top: `${pos.top + 40 + 28 * 6}px`, left: `${navDropdownLeft + navDropdownWidth}px` }}
                className="w-56 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-[60]"
                onMouseEnter={() => setHoveredCategory('monitoring-tools')}
                onMouseLeave={() => setHoveredCategory(null)}>
                <div className="px-3 py-1 text-[9px] font-semibold text-[#F59E0B] uppercase tracking-wide">🔧 MONITORING TOOLS</div>
                <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer" className="block px-3 py-1.5 text-[10px] text-white hover:bg-orange-500/10">📊 Grafana Dashboard</a>
                <a href="http://localhost:9999" target="_blank" rel="noopener noreferrer" className="block px-3 py-1.5 text-[10px] text-white hover:bg-blue-500/10">⚙️ Infrastructure Manager</a>
              </div>
            )}
          </div>
        );
      })()}

      {/* Search Dropdown */}
      {showSearch && (() => {
        const pos = getDropdownPosition(searchRef);
        return (
          <div style={{ position: 'fixed', top: `${pos.top}px`, left: `${pos.left}px` }} className="w-64 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-50">
            <div className="px-3 py-2 border-b border-[#2a2a2a] bg-[#181818]">
              <h3 className="text-[10px] font-semibold text-[#e0e0e0]">Search Options</h3>
            </div>
            <div className="py-1">
              <button className="w-full text-left px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Search Employees</button>
              <button className="w-full text-left px-3 py-1.5 text-[10px] text-white hover:bg-[#2a2a2a]">Search Documents</button>
            </div>
          </div>
        );
      })()}

      {/* Notification Dropdown */}
      {showMessageTray && (() => {
        const pos = getDropdownPosition(notificationRef);
        return (
          <div style={{ position: 'fixed', top: `${pos.top}px`, left: `${pos.left}px` }} className="w-72 bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl z-50 max-h-[60vh] overflow-y-auto">
            <div className="px-3 py-2 border-b border-[#2a2a2a] bg-[#181818]">
              <h3 className="text-[11px] font-semibold text-[#e0e0e0]">Notifications</h3>
            </div>
            <div className="p-2">
              <div className="p-2 hover:bg-[#2a2a2a] text-[10px] text-white mb-1 border-b border-[#2a2a2a]">User successfully logged in</div>
              <div className="p-2 hover:bg-[#2a2a2a] text-[10px] text-white mb-1 border-b border-[#2a2a2a]">System update completed</div>
            </div>
          </div>
        );
      })()}
    </nav>
  );
}

