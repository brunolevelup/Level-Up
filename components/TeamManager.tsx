import React, { useState, useEffect } from 'react';
import { TeamMember, WeekSchedule, DEFAULT_SCHEDULE, AVAILABLE_COLORS } from '../types';
import { generateId, SUPPORTED_TIMEZONES } from '../lib/utils';
import { NBButton, NBCard, NBInput, NBSelect } from './ui/NeoBrutalism';
import { X, Save, Clock, Trash2 } from 'lucide-react';

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: TeamMember | null;
  onSave: (member: TeamMember) => void;
  onDelete: (id: string) => void;
}

export const MemberFormModal: React.FC<MemberFormModalProps> = ({ 
  isOpen, 
  onClose, 
  initialData, 
  onSave,
  onDelete
}) => {
  const [formData, setFormData] = useState<Partial<TeamMember>>({
    name: '',
    role: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    color: AVAILABLE_COLORS[0],
    schedule: DEFAULT_SCHEDULE
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: '',
        role: '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        color: AVAILABLE_COLORS[Math.floor(Math.random() * AVAILABLE_COLORS.length)],
        schedule: DEFAULT_SCHEDULE
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!formData.name || !formData.timezone) return;

    const member: TeamMember = {
      id: initialData?.id || generateId(),
      name: formData.name,
      role: formData.role || 'Member',
      timezone: formData.timezone,
      color: formData.color || AVAILABLE_COLORS[0],
      schedule: formData.schedule || DEFAULT_SCHEDULE
    };
    onSave(member);
    onClose();
  };

  const handleDelete = () => {
    if (initialData && window.confirm('Remove this team member?')) {
      onDelete(initialData.id);
      onClose();
    }
  };

  const handleScheduleChange = (day: keyof WeekSchedule, field: 'start' | 'end' | 'enabled', value: any) => {
    if (!formData.schedule) return;
    setFormData({
      ...formData,
      schedule: {
        ...formData.schedule,
        [day]: {
          ...formData.schedule[day],
          [field]: value
        }
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
      <NBCard className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white relative shadow-neo-deep">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-red-200 border-2 border-transparent hover:border-black transition-all"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-black mb-6 uppercase border-b-4 border-black inline-block">
          {initialData ? 'Edit Details' : 'New Member'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block font-bold mb-2">Name</label>
            <NBInput 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Bruno"
              className="w-full"
              autoFocus
            />
          </div>
          <div>
            <label className="block font-bold mb-2">Role</label>
            <NBInput 
              value={formData.role} 
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              placeholder="e.g. Developer"
              className="w-full"
            />
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block font-bold mb-2">Timezone</label>
            <NBSelect 
              value={formData.timezone}
              onChange={(e) => setFormData({...formData, timezone: e.target.value})}
            >
              {SUPPORTED_TIMEZONES.map(tz => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </NBSelect>
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block font-bold mb-2">Color Tag</label>
            <div className="flex gap-2 flex-wrap">
              {AVAILABLE_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setFormData({...formData, color: c})}
                  className={`w-8 h-8 rounded-full border-2 border-black hover:scale-110 transition-transform ${formData.color === c ? 'ring-2 ring-offset-2 ring-black' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Clock size={20} /> Working Hours
          </h3>
          <div className="space-y-2 border-4 border-black p-4 bg-nb-lavender/20">
            {(Object.keys(DEFAULT_SCHEDULE) as Array<keyof WeekSchedule>).map(day => (
              <div key={day} className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 p-2 border-b-2 border-black/10 last:border-0">
                <div className="w-24 font-bold capitalize flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    checked={formData.schedule?.[day].enabled}
                    onChange={(e) => handleScheduleChange(day, 'enabled', e.target.checked)}
                    className="w-5 h-5 border-2 border-black accent-black"
                  />
                  {day.slice(0, 3)}
                </div>
                {formData.schedule?.[day].enabled ? (
                  <div className="flex items-center gap-2">
                    <input 
                      type="time"
                      value={formData.schedule?.[day].start}
                      onChange={(e) => handleScheduleChange(day, 'start', e.target.value)}
                      className="border-2 border-black px-1 font-mono"
                    />
                    <span>to</span>
                    <input 
                      type="time"
                      value={formData.schedule?.[day].end}
                      onChange={(e) => handleScheduleChange(day, 'end', e.target.value)}
                      className="border-2 border-black px-1 font-mono"
                    />
                  </div>
                ) : (
                  <span className="text-gray-500 italic">Off Duty</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t-4 border-black">
            {initialData ? (
                 <NBButton onClick={handleDelete} variant="danger" size="sm" className="flex items-center gap-2">
                    <Trash2 size={16} /> Delete
                 </NBButton>
            ) : <div></div>}
         
          <div className="flex gap-4">
            <NBButton onClick={onClose} variant="neutral">Cancel</NBButton>
            <NBButton onClick={handleSave} variant="primary" className="flex items-center gap-2">
              <Save size={18} /> Save
            </NBButton>
          </div>
        </div>
      </NBCard>
    </div>
  );
};