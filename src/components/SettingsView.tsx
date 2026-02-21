import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Save, 
  Trash2, 
  RefreshCw, 
  Database, 
  Zap, 
  ShieldAlert,
  BellOff
} from 'lucide-react';
import { HospitalResource } from '../types';
import { clsx } from 'clsx';
import { useNotification } from './NotificationProvider';

interface SettingsViewProps {
  resource: HospitalResource;
  onUpdateResource: (updated: HospitalResource) => void;
  onClearAlerts: () => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ 
  resource, 
  onUpdateResource, 
  onClearAlerts,
  onResetData
}) => {
  const { notify } = useNotification();
  const [localResource, setLocalResource] = useState<HospitalResource>({ ...resource });

  const handleSaveResources = () => {
    onUpdateResource(localResource);
    notify('success', 'Configuration Saved', 'Hospital resource capacities have been updated successfully.');
  };

  const handleChange = (field: keyof HospitalResource, value: number) => {
    setLocalResource(prev => ({ ...prev, [field]: value }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-4xl"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-tighter uppercase italic">System Settings</h2>
        <p className="text-xs font-mono opacity-50 uppercase tracking-widest">Global Configuration & Resource Management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Resource Configuration */}
        <section className="bg-white border border-[#141414] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)]">
          <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-6 flex items-center gap-2">
            <Database className="w-4 h-4" />
            Resource Capacities
          </h3>
          
          <div className="space-y-4">
            <SettingInput 
              label="Total Bed Capacity" 
              value={localResource.total_beds} 
              onChange={(v) => handleChange('total_beds', v)} 
            />
            <SettingInput 
              label="ICU Bed Capacity" 
              value={localResource.icu_beds_total} 
              onChange={(v) => handleChange('icu_beds_total', v)} 
            />
            <SettingInput 
              label="ER Capacity" 
              value={localResource.er_capacity} 
              onChange={(v) => handleChange('er_capacity', v)} 
            />
            <SettingInput 
              label="Ventilators Available" 
              value={localResource.ventilators_available} 
              onChange={(v) => handleChange('ventilators_available', v)} 
            />
            <SettingInput 
              label="Oxygen Supply (%)" 
              value={localResource.oxygen_supply_level_percent} 
              onChange={(v) => handleChange('oxygen_supply_level_percent', v)} 
              max={100}
            />
          </div>

          <button 
            onClick={handleSaveResources}
            className="mt-8 w-full py-3 bg-[#141414] text-white font-mono text-xs uppercase tracking-widest font-bold hover:bg-[#141414]/90 transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Resource Config
          </button>
        </section>

        {/* System Maintenance */}
        <div className="space-y-6">
          <section className="bg-white border border-[#141414] p-6">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-6 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              Alert Management
            </h3>
            <p className="text-[10px] font-mono opacity-70 mb-6 leading-relaxed">
              Flush the active system alert feed. This action is irreversible and will clear all critical and warning notifications.
            </p>
            <button 
              onClick={() => {
                onClearAlerts();
                notify('info', 'Alerts Cleared', 'System alert feed has been flushed.');
              }}
              className="w-full py-3 border-2 border-red-600 text-red-600 font-mono text-xs uppercase tracking-widest font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
            >
              <BellOff className="w-4 h-4" />
              Flush Alert Feed
            </button>
          </section>

          <section className="bg-white border border-[#141414] p-6">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-6 flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Data Reset
            </h3>
            <p className="text-[10px] font-mono opacity-70 mb-6 leading-relaxed">
              Reset all patient vitals and resource statuses to their initial baseline values. This will also clear all simulation history.
            </p>
            <button 
              onClick={() => {
                onResetData();
                notify('error', 'System Reset', 'All clinical and resource data has been reset to baseline.');
              }}
              className="w-full py-3 border-2 border-[#141414] text-[#141414] font-mono text-xs uppercase tracking-widest font-bold hover:bg-[#141414] hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Reset Baseline Data
            </button>
          </section>
        </div>
      </div>
    </motion.div>
  );
};

function SettingInput({ label, value, onChange, max }: { label: string, value: number, onChange: (v: number) => void, max?: number }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[9px] font-mono uppercase opacity-50">{label}</label>
      <input 
        type="number" 
        value={value} 
        max={max}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        className="w-full p-2 border border-[#141414]/20 font-mono text-xs focus:outline-none focus:border-[#141414]"
      />
    </div>
  );
}
