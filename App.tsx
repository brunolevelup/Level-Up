import React, { useState, useEffect } from 'react';
import { TeamMember, ViewerSettings, AVAILABLE_COLORS, DEFAULT_SCHEDULE } from './types';
import { SUPPORTED_TIMEZONES, generateId } from './lib/utils';
import { NBButton } from './components/ui/NeoBrutalism';
import { Heatmap } from './components/Heatmap';
import { MemberFormModal } from './components/TeamManager';
import { Globe, Clock } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [viewerSettings, setViewerSettings] = useState<ViewerSettings>({
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timeFormat: '24h',
    viewMode: 'day'
  });
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  // Helper to sort members by timezone offset (West to East / Earliest time to Latest time)
  const sortMembers = (membersList: TeamMember[]) => {
    return [...membersList].sort((a, b) => {
      const now = new Date();
      // We convert the current instant to the member's local time string, then parse it back to a Date.
      // This creates a "floating" date where the timestamp reflects the local time value.
      // Comparing these timestamps sorts by "Who wakes up first" (or rather, who is earliest in the day).
      // Logic: West (US) has "earlier" time than East (Asia).
      const timeA = new Date(now.toLocaleString('en-US', { timeZone: a.timezone }));
      const timeB = new Date(now.toLocaleString('en-US', { timeZone: b.timezone }));
      
      const diff = timeA.getTime() - timeB.getTime();
      
      // If time is same, sort by name
      if (diff === 0) {
        return a.name.localeCompare(b.name);
      }
      return diff;
    });
  };

  // Initial Load
  useEffect(() => {
    // Load from localStorage
    const savedMembers = localStorage.getItem('tto_members');
    const savedSettings = localStorage.getItem('tto_settings');
    
    if (savedMembers) {
      setMembers(sortMembers(JSON.parse(savedMembers)));
    } else {
        // Default Data as requested
        const defaultMembers = [
            {
                id: '1',
                name: 'Amanda',
                role: 'Product',
                timezone: 'America/Denver',
                color: AVAILABLE_COLORS[0], // Hot Pink
                schedule: DEFAULT_SCHEDULE
            },
            {
                id: '2',
                name: 'Bruno',
                role: 'Engineering',
                timezone: 'Europe/Rome',
                color: AVAILABLE_COLORS[3], // Baby Blue
                schedule: DEFAULT_SCHEDULE
            },
            {
                id: '3',
                name: 'Bruno',
                role: 'Design',
                timezone: 'Asia/Colombo',
                color: AVAILABLE_COLORS[9], // Apricot (Cleaner Orange)
                schedule: DEFAULT_SCHEDULE
            }
        ];
        setMembers(sortMembers(defaultMembers));
    }

    if (savedSettings) {
      setViewerSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem('tto_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('tto_settings', JSON.stringify(viewerSettings));
  }, [viewerSettings]);

  // Modal Handlers
  const handleOpenAdd = () => {
    setEditingMember(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member: TeamMember) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  const handleSaveMember = (member: TeamMember) => {
    let newMembers;
    if (editingMember) {
      newMembers = members.map(m => m.id === member.id ? member : m);
    } else {
      newMembers = [...members, member];
    }
    // Always sort after saving
    setMembers(sortMembers(newMembers));
  };

  const handleDeleteMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0] text-black font-mono pb-20">
      {/* Header */}
      <header className="bg-nb-blue border-b-4 border-black sticky top-0 z-50 shadow-neo">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex items-center gap-3">
            <Globe size={32} className="stroke-[2.5]" />
            <h1 className="text-2xl font-black tracking-tighter uppercase hidden sm:block">
              Team Timezone Overlap
            </h1>
            <h1 className="text-2xl font-black tracking-tighter uppercase sm:hidden">
              TTO
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 justify-center">
            <div className="flex items-center bg-white border-2 border-black px-2 py-1 shadow-neo-hover">
              <Clock size={16} className="mr-2" />
              <select 
                className="bg-transparent font-bold text-sm outline-none cursor-pointer max-w-[150px] sm:max-w-[250px]"
                value={viewerSettings.timezone}
                onChange={(e) => setViewerSettings({...viewerSettings, timezone: e.target.value})}
              >
                {SUPPORTED_TIMEZONES.map(tz => (
                    <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mt-8 max-w-[95vw] mx-auto space-y-8">
          <div className="max-w-7xl mx-auto">
              <Heatmap 
                members={members} 
                viewerTimezone={viewerSettings.timezone}
                onMemberClick={handleOpenEdit}
                onAddMember={handleOpenAdd}
                onRemoveMember={handleDeleteMember}
              />
          </div>
      </main>

      {/* Edit/Add Modal */}
      <MemberFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingMember}
        onSave={handleSaveMember}
        onDelete={handleDeleteMember}
      />
    </div>
  );
};

export default App;