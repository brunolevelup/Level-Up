import React, { useRef, useState, useEffect } from 'react';
import { TeamMember, DayOfWeek } from '../types';
import { cn } from '../lib/utils';
import html2canvas from 'html2canvas';
import { Download, Plus, Settings, Trash2, Star } from 'lucide-react';

interface HeatmapProps {
  members: TeamMember[];
  viewerTimezone: string;
  onMemberClick: (member: TeamMember) => void;
  onAddMember: () => void;
  onRemoveMember: (id: string) => void;
}

export const Heatmap: React.FC<HeatmapProps> = ({ members, viewerTimezone, onMemberClick, onAddMember, onRemoveMember }) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('monday');

  // Update time every minute for the "Now" indicators
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    // Set initial day of week based on viewer timezone
    const day = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: viewerTimezone }).toLowerCase() as DayOfWeek;
    setSelectedDay(day);
    return () => clearInterval(timer);
  }, [viewerTimezone]);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  // Helper to format time
  const formatTime = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  // Get Viewer's current hour
  const viewerDateString = new Date().toLocaleString('en-US', { timeZone: viewerTimezone });
  const viewerHour = new Date(viewerDateString).getHours();

  // Function to determine if a member is working at a specific VIEWER hour
  const getCellStatus = (member: TeamMember, gridHour: number) => {
    // 1. Get the date object for the "gridHour" relative to the viewer's timezone
    const now = new Date();
    
    // We need to find the offset difference between viewer and member.
    try {
        const vHour = new Date(now.toLocaleString('en-US', { timeZone: viewerTimezone })).getHours();
        const diffHours = gridHour - vHour;
        const targetTime = new Date(now.getTime() + diffHours * 60 * 60 * 1000);
        
        const memberHourStr = new Intl.DateTimeFormat('en-US', {
            timeZone: member.timezone,
            hour: 'numeric',
            hour12: false
        }).format(targetTime);

        const memberMinuteStr = new Intl.DateTimeFormat('en-US', {
            timeZone: member.timezone,
            minute: 'numeric'
        }).format(targetTime);

        const memberHour = parseInt(memberHourStr);
        const memberMinute = parseInt(memberMinuteStr);

        const memberDay = new Intl.DateTimeFormat('en-US', {
            timeZone: member.timezone,
            weekday: 'long'
        }).format(targetTime).toLowerCase() as DayOfWeek;

        // Check schedule
        const schedule = member.schedule[memberDay];
        if (!schedule || !schedule.enabled) return { isWorking: false, hour: memberHour, minute: memberMinute };
        
        const startH = parseInt(schedule.start.split(':')[0]);
        const endH = parseInt(schedule.end.split(':')[0]);
        
        let isWorking = false;
        // Simple whole-hour logic for working status relative to start/end
        // If it's 17:30 and end is 18:00 -> Working
        // If it's 18:30 and end is 18:00 -> Not Working
        if (startH <= endH) {
            isWorking = memberHour >= startH && memberHour < endH;
        } else {
            isWorking = memberHour >= startH || memberHour < endH;
        }
        
        return { isWorking, hour: memberHour, minute: memberMinute };

    } catch (e) {
        console.error(e);
        return { isWorking: false, hour: 0, minute: 0 };
    }
  };

  // Calculate Overlap Columns (Any overlap > 1 person)
  const overlapMap = hours.map(h => {
      if (members.length < 2) return false;
      const workingCount = members.filter(m => getCellStatus(m, h).isWorking).length;
      return workingCount > 1;
  });

  const handleDownload = async () => {
    if (gridRef.current) {
      const canvas = await html2canvas(gridRef.current, {
        backgroundColor: '#ffffff',
        scale: 2
      });
      const link = document.createElement('a');
      link.download = `team-overlap-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const handleRemoveClick = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if (window.confirm('Are you sure you want to remove this member?')) {
          onRemoveMember(id);
      }
  };

  // Calculate Current Offset for Member Row Label
  const getMemberOffset = (tz: string) => {
    try {
        const now = new Date();
        const viewerString = now.toLocaleString('en-US', { timeZone: viewerTimezone });
        const memberString = now.toLocaleString('en-US', { timeZone: tz });
        
        const viewerDate = new Date(viewerString);
        const memberDate = new Date(memberString);
        
        let diffMs = memberDate.getTime() - viewerDate.getTime();
        
        const sign = diffMs >= 0 ? '+' : '-';
        diffMs = Math.abs(diffMs);
        
        const diffH = Math.floor(diffMs / (1000 * 60 * 60));
        const diffM = Math.round((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        
        if (diffM === 0) {
            return `${sign}${diffH}`;
        } else {
            return `${sign}${diffH}:${diffM.toString().padStart(2, '0')}`;
        }
    } catch {
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-nb-white border-4 border-black p-4 shadow-neo gap-4">
        <div className="flex flex-wrap gap-6 items-center">
            <div className="flex items-center gap-2">
                {/* Gradient to show it varies by user */}
                <div className="w-5 h-5 border-2 border-black" style={{ background: 'linear-gradient(135deg, #ff90e8, #80ffdb, #fff785)' }}></div>
                <span className="font-bold text-base">Available</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-gray-50 border-2 border-black diagonal-stripe"></div>
                <span className="font-bold text-base">Off</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-6 bg-red-500 shadow-[0_0_4px_red] border-x border-red-600"></div>
                <span className="font-bold text-base">Now</span>
            </div>
            <div className="flex items-center gap-2">
                <Star size={20} className="fill-nb-yellow text-black" strokeWidth={2.5} />
                <span className="font-bold text-base">Team Overlap</span>
            </div>
        </div>
        <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-white font-bold text-base hover:bg-gray-100 border-2 border-black rounded shadow-neo-hover transition-all">
            <Download size={20} /> Export PNG
        </button>
      </div>

      <div className="overflow-x-auto border-4 border-black shadow-neo bg-white pb-2" ref={gridRef}>
        <div className="min-w-[1000px] relative">
          
          {/* Header Row */}
          <div className="grid grid-cols-[240px_repeat(24,1fr)] border-b-4 border-black sticky top-0 z-20 bg-white">
            <div className="p-3 font-black border-r-4 border-black bg-nb-yellow flex items-center justify-center text-lg">
               <span>TEAM</span>
            </div>
            {hours.map(h => (
              <div key={h} className={cn(
                "p-2 text-center text-base font-bold border-r border-gray-200 flex flex-col justify-center relative",
                overlapMap[h] && "bg-nb-yellow"
              )}>
                {formatTime(h)}
              </div>
            ))}
          </div>

          {/* Data Rows */}
          {members.map(member => (
            <div key={member.id} className="grid grid-cols-[240px_repeat(24,1fr)] border-b-2 border-black hover:bg-gray-50 transition-colors group">
              
              {/* Member Info Column */}
              <div 
                onClick={() => onMemberClick(member)}
                className="p-3 border-r-4 border-black bg-white sticky left-0 z-10 flex flex-col justify-center group-hover:bg-nb-lavender/20 transition-colors cursor-pointer relative"
              >
                <div className="flex items-center justify-between mb-1">
                    <div className="font-bold leading-tight truncate pr-2 text-lg">{member.name}</div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <Settings size={16} className="hover:text-gray-600 transition-colors" />
                        <Trash2 
                            size={16} 
                            className="hover:text-red-600 transition-colors z-20" 
                            onClick={(e) => handleRemoveClick(e, member.id)}
                        />
                    </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <div 
                      className="px-2 py-0.5 text-xs font-bold border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] truncate max-w-[160px]"
                      style={{ backgroundColor: member.color }}
                    >
                      {member.timezone.split('/').pop()?.replace(/_/g, ' ')}
                    </div>
                    <div className="px-2 py-0.5 text-xs font-bold border border-black bg-gray-100 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                       {getMemberOffset(member.timezone)}h
                    </div>
                </div>
              </div>

              {/* Hour Cells */}
              {hours.map(h => {
                const status = getCellStatus(member, h);
                const isOverlap = overlapMap[h];
                return (
                  <div key={h} className={cn(
                    "relative border-r border-gray-100 h-20 transition-colors",
                    status.isWorking ? "opacity-100" : "bg-gray-50 diagonal-stripe"
                  )}
                  style={{
                    backgroundColor: status.isWorking ? member.color : undefined
                  }}
                  title={`${member.name}: ${status.hour}:${status.minute.toString().padStart(2, '0')} (${status.isWorking ? 'Working' : 'Off'})`}
                  >
                    {/* Overlap Highlight (Only on working cells) */}
                    {status.isWorking && isOverlap && (
                        <>
                            <div className="absolute top-1 right-1 pointer-events-none z-20">
                                <Star size={16} className="fill-nb-yellow text-black" strokeWidth={2} />
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-nb-yellow border-t border-black/80 z-10"></div>
                        </>
                    )}

                    {/* Local time label always visible */}
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-extrabold pointer-events-none text-black/40 z-20">
                        {status.hour}:{status.minute.toString().padStart(2, '0')}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          
          {/* Add Member Row */}
          <div className="grid grid-cols-[240px_1fr] border-b-0 border-black">
             <button 
                onClick={onAddMember}
                className="p-5 border-r-4 border-black sticky left-0 z-10 bg-nb-mint hover:bg-green-300 transition-colors font-bold flex items-center justify-center gap-2 group text-lg"
             >
                <Plus size={24} className="group-hover:scale-125 transition-transform" />
                ADD MEMBER
             </button>
             <div className="bg-gray-100 diagonal-stripe opacity-50"></div>
          </div>

            {/* Vertical Overlays (Now line only) */}
            <div className="absolute top-12 bottom-0 left-[240px] right-0 pointer-events-none flex" style={{ width: 'calc(100% - 240px)' }}>
                {hours.map(h => (
                    <div key={h} className="flex-1 relative h-full">
                            {/* Now Indicator */}
                            {h === viewerHour && (
                                <div 
                                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-40 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                                    style={{ left: `${(currentTime.getMinutes() / 60) * 100}%` }}
                                >
                                     <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div>
                                </div>
                            )}
                    </div>
                ))}
            </div>

        </div>
      </div>
      
      <style>{`
        .diagonal-stripe {
            background-image: linear-gradient(45deg, #f3f4f6 25%, transparent 25%, transparent 50%, #f3f4f6 50%, #f3f4f6 75%, transparent 75%, transparent);
            background-size: 10px 10px;
        }
      `}</style>
    </div>
  );
};
