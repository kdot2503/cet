import React from 'react';
import { motion } from 'motion/react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Zap, 
  PhoneCall, 
  MapPin,
  ArrowRight,
  Activity,
  Users,
  Radio
} from 'lucide-react';
import { HospitalStress, HospitalResource } from '../types';
import { clsx } from 'clsx';
import { useNotification } from './NotificationProvider';

interface EmergencyHubViewProps {
  stress: HospitalStress;
  resource: HospitalResource;
  erDecision: { decision: string; action: string } | null;
}

export const EmergencyHubView: React.FC<EmergencyHubViewProps> = ({ stress, resource, erDecision }) => {
  const { notify } = useNotification();
  const isHighStress = stress.overallStressIndex > 0.7;

  const handleProtocol = (title: string) => {
    notify('info', 'Protocol Activated', `${title} has been initiated and broadcast to regional command.`);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6 h-full flex flex-col"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase italic">Emergency Hub</h2>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">Crisis Management & Escalation</p>
        </div>
        <div className="flex items-center gap-4">
          {erDecision && (
            <div className={clsx(
              "px-4 py-2 border font-mono text-[10px] uppercase tracking-widest",
              erDecision.decision === 'Admit' ? "border-green-600 text-green-600" : "border-red-600 text-red-600"
            )}>
              ER Decision: {erDecision.decision} → {erDecision.action}
            </div>
          )}
          <div className={clsx(
            "px-6 py-3 border-2 flex items-center gap-4 animate-pulse",
            isHighStress ? "border-red-600 bg-red-50 text-red-600" : "border-[#141414] bg-white text-[#141414]"
          )}>
            <ShieldAlert className="w-6 h-6" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono uppercase tracking-widest leading-none">Status</span>
              <span className="text-sm font-bold uppercase">{isHighStress ? 'CRITICAL ALERT' : 'NORMAL OPERATIONS'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 overflow-hidden min-h-0">
        {/* Active Alerts & Comms */}
        <div className="lg:col-span-4 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 flex items-center gap-2">
              <Radio className="w-3 h-3" />
              Active Alerts
            </h3>
            
            <AlertItem 
              title="ER Capacity Warning" 
              desc="ER load exceeds 80%. Consider redirection protocols." 
              active={resource.er_occupied / resource.er_capacity > 0.8}
              severity="high"
            />
            <AlertItem 
              title="ICU Bed Shortage" 
              desc="Only 2 ICU beds remaining. Triage required for new admissions." 
              active={resource.icu_beds_total - resource.icu_beds_occupied < 5}
              severity="high"
            />
            <AlertItem 
              title="Oxygen Supply Check" 
              desc="Supply levels at 91%. Routine maintenance scheduled." 
              active={resource.oxygen_supply_level_percent < 95}
              severity="low"
            />
          </div>

          <div className="p-4 border border-[#141414] bg-white/50">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-4">Regional Comms</h3>
            <div className="space-y-3">
              <CommStatus label="St. Jude Medical" status="Online" load="Low" />
              <CommStatus label="City General" status="Online" load="High" />
              <CommStatus label="Mercy Health" status="Offline" load="N/A" />
            </div>
          </div>
        </div>

        {/* Escalation Protocols */}
        <div className="lg:col-span-8 bg-[#141414] text-[#E4E3E0] p-8 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] overflow-y-auto custom-scrollbar">
          <h3 className="font-serif italic text-2xl mb-8">Escalation Protocols</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProtocolAction 
              title="Redirect ER Admissions" 
              desc="Temporarily freeze new ER intakes and route to nearest facility."
              icon={<MapPin className="w-5 h-5" />}
              disabled={!isHighStress}
              onClick={() => handleProtocol("Redirect ER Admissions")}
            />
            <ProtocolAction 
              title="Activate Surge Staffing" 
              desc="Call in on-call medical personnel for immediate duty."
              icon={<Users className="w-5 h-5" />}
              disabled={stress.overallStressIndex < 0.5}
              onClick={() => handleProtocol("Surge Staffing")}
            />
            <ProtocolAction 
              title="Emergency Supply Request" 
              desc="Request immediate replenishment of critical medical supplies."
              icon={<Zap className="w-5 h-5" />}
              disabled={resource.oxygen_supply_level_percent > 85}
              onClick={() => handleProtocol("Supply Request")}
            />
            <ProtocolAction 
              title="Contact Regional Command" 
              desc="Escalate hospital status to regional healthcare authority."
              icon={<PhoneCall className="w-5 h-5" />}
              disabled={!isHighStress}
              onClick={() => handleProtocol("Regional Command")}
            />
          </div>

          <div className="mt-12 pt-8 border-t border-white/10">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-6">Real-time Stress Vector</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
              <StressVector label="Bed Load" val={1 - (resource.total_beds - resource.occupied_beds) / resource.total_beds} />
              <StressVector label="ICU Load" val={1 - (resource.icu_beds_total - resource.icu_beds_occupied) / resource.icu_beds_total} />
              <StressVector label="ER Load" val={resource.er_occupied / resource.er_capacity} />
              <StressVector label="Op Load" val={resource.ongoing_operations_count / resource.available_doctors} />
              <StressVector label="Venti Load" val={stress.ventilatorPressureIndex} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

function CommStatus({ label, status, load }: { label: string, status: string, load: string }) {
  return (
    <div className="flex justify-between items-center text-[10px] font-mono">
      <span className="opacity-70">{label}</span>
      <div className="flex gap-3">
        <span className={clsx(status === 'Online' ? "text-green-600" : "text-red-600")}>{status}</span>
        <span className="opacity-30">|</span>
        <span className="opacity-70">Load: {load}</span>
      </div>
    </div>
  );
}

function AlertItem({ title, desc, active, severity }: { title: string, desc: string, active: boolean, severity: 'high' | 'low' }) {
  if (!active) return null;
  return (
    <div className={clsx(
      "p-4 border-l-4 flex gap-4",
      severity === 'high' ? "bg-red-50 border-red-600" : "bg-orange-50 border-orange-600"
    )}>
      <AlertTriangle className={clsx("w-6 h-6 shrink-0", severity === 'high' ? "text-red-600" : "text-orange-600")} />
      <div>
        <h4 className="font-bold text-sm uppercase tracking-tight">{title}</h4>
        <p className="text-xs opacity-70 mt-1">{desc}</p>
      </div>
    </div>
  );
}

function ProtocolAction({ title, desc, icon, disabled, onClick }: { title: string, desc: string, icon: React.ReactNode, disabled?: boolean, onClick: () => void }) {
  return (
    <button 
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        "w-full flex items-center gap-4 p-5 border border-white/10 text-left transition-all",
        disabled ? "opacity-20 cursor-not-allowed" : "hover:bg-white hover:text-[#141414] hover:scale-[1.02]"
      )}
    >
      <div className="p-3 bg-white/5 rounded">{icon}</div>
      <div className="flex-1">
        <h4 className="font-bold text-sm uppercase tracking-tight">{title}</h4>
        <p className="text-[10px] opacity-50 mt-1">{desc}</p>
      </div>
      <ArrowRight className="w-4 h-4 opacity-30" />
    </button>
  );
}

function StressVector({ label, val }: { label: string, val: number }) {
  const percent = Math.min(100, val * 100);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-16 h-16">
        <svg className="w-full h-full transform -rotate-90">
          <circle 
            cx="32" cy="32" r="28" 
            stroke="currentColor" strokeWidth="4" fill="transparent" 
            className="text-white/5"
          />
          <circle 
            cx="32" cy="32" r="28" 
            stroke="currentColor" strokeWidth="4" fill="transparent" 
            strokeDasharray={175.9}
            strokeDashoffset={175.9 - (175.9 * percent) / 100}
            className={clsx(
              "transition-all duration-1000",
              percent > 80 ? "text-red-600" : percent > 50 ? "text-orange-600" : "text-green-400"
            )}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-white">
          {percent.toFixed(0)}%
        </div>
      </div>
      <span className="text-[9px] font-mono uppercase tracking-widest opacity-50 text-white">{label}</span>
    </div>
  );
}
