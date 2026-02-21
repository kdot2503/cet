import React from 'react';
import { 
  Bed, 
  Zap, 
  AlertTriangle, 
  Wind,
  Activity,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  ResponsiveContainer 
} from 'recharts';
import { clsx } from 'clsx';
import { PatientData, HospitalResource, Severity, HospitalStress } from '../types';

import { AlertFeed } from './AlertFeed';

interface DashboardViewProps {
  resource: HospitalResource | null;
  hospitalStress: HospitalStress | null;
  analyzedPatients: (PatientData & { analysis: any })[];
  selectedPatientId: number | null;
  setSelectedPatientId: (id: number | null) => void;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  filterSeverity: Severity | 'All';
  setFilterSeverity: (val: Severity | 'All') => void;
  filteredPatients: (PatientData & { analysis: any })[];
  selectedPatient: (PatientData & { analysis: any }) | null;
  bedAllocations: { patientId: number; status: string; alert: string; ventStatus?: string }[];
  alerts: { id: string; time: string; msg: string; severity: 'critical' | 'warning' }[];
  onClearAlerts: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  resource,
  hospitalStress,
  analyzedPatients,
  selectedPatientId,
  setSelectedPatientId,
  searchTerm,
  setSearchTerm,
  filterSeverity,
  setFilterSeverity,
  filteredPatients,
  selectedPatient,
  bedAllocations,
  alerts,
  onClearAlerts
}) => {
  return (
    <div className="grid grid-cols-12 gap-6 h-full">
      {/* Left Column: Resource Stats & Alerts */}
      <div className="col-span-12 lg:col-span-3 space-y-6 flex flex-col h-full">
        <section className="border border-[#141414] p-4 bg-white/50 backdrop-blur-sm shrink-0">
          <h2 className="font-serif italic text-xs uppercase opacity-50 mb-4 tracking-widest">Resource Utilization</h2>
          <div className="space-y-4">
            <ResourceItem 
              label="Bed Occupancy" 
              value={`${resource?.occupied_beds ?? 0}/${resource?.total_beds ?? 0}`} 
              percent={resource ? (resource.occupied_beds / resource.total_beds) * 100 : 0} 
              icon={<Bed className="w-4 h-4" />}
            />
            <ResourceItem 
              label="ICU Pressure" 
              value={`${resource?.icu_beds_occupied ?? 0}/${resource?.icu_beds_total ?? 0}`} 
              percent={resource ? (resource.icu_beds_occupied / resource.icu_beds_total) * 100 : 0} 
              icon={<Zap className="w-4 h-4" />}
              critical={resource ? (resource.icu_beds_occupied / resource.icu_beds_total) > 0.8 : false}
            />
            <ResourceItem 
              label="ER Load" 
              value={`${resource?.er_occupied ?? 0}/${resource?.er_capacity ?? 0}`} 
              percent={resource ? (resource.er_occupied / resource.er_capacity) * 100 : 0} 
              icon={<AlertTriangle className="w-4 h-4" />}
              critical={resource ? (resource.er_occupied / resource.er_capacity) > 0.85 : false}
            />
          </div>
        </section>

        <section className="flex-1 border border-[#141414] p-4 bg-white/30 backdrop-blur-sm overflow-hidden flex flex-col min-h-[300px]">
          <AlertFeed alerts={alerts} onClear={onClearAlerts} />
        </section>
      </div>

      {/* Middle Column: Patient List */}
      <div className="col-span-12 lg:col-span-9 space-y-6 flex flex-col h-full">
        <div className="flex-1 border border-[#141414] overflow-hidden bg-white shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] flex flex-col">
          <div className="grid grid-cols-12 bg-[#141414] text-[#E4E3E0] text-[10px] font-mono uppercase tracking-widest p-3 shrink-0">
            <div className="col-span-1">ID</div>
            <div className="col-span-2">Diagnosis</div>
            <div className="col-span-2">Severity</div>
            <div className="col-span-2">Risk Score</div>
            <div className="col-span-2">Allocation</div>
            <div className="col-span-2">Live Vitals</div>
            <div className="col-span-1"></div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#141414] custom-scrollbar">
            {filteredPatients.map((patient) => {
              const allocation = bedAllocations.find(a => a.patientId === patient.patient_id);
              return (
                <motion.div 
                  key={patient.patient_id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={clsx(
                    "grid grid-cols-12 p-3 items-center cursor-pointer transition-colors hover:bg-[#141414]/5",
                    selectedPatientId === patient.patient_id && "bg-[#141414]/10"
                  )}
                  onClick={() => setSelectedPatientId(patient.patient_id)}
                >
                  <div className="col-span-1 font-mono text-xs flex items-center gap-1">
                    {patient.analysis.isSurgeCase && <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full border border-black" title="Surge Case" />}
                    #{patient.patient_id}
                  </div>
                  <div className="col-span-2 font-serif italic text-xs truncate">{patient.diagnosis_category}</div>
                  <div className="col-span-2">
                    <span className={clsx(
                      "text-[9px] font-mono px-2 py-0.5 rounded-full border",
                      patient.analysis.severity === Severity.CRITICAL ? "bg-red-100 text-red-700 border-red-200" :
                      patient.analysis.severity === Severity.MODERATE ? "bg-orange-100 text-orange-700 border-orange-200" :
                      "bg-green-100 text-green-700 border-green-200"
                    )}>
                      {patient.analysis.severity.toUpperCase()}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-[#141414]/10 rounded-full overflow-hidden">
                        <div 
                          className={clsx(
                            "h-full rounded-full transition-all duration-1000",
                            patient.analysis.totalScore > 70 ? "bg-red-600" : 
                            patient.analysis.totalScore > 40 ? "bg-orange-600" : "bg-green-600"
                          )}
                          style={{ width: `${patient.analysis.totalScore}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px]">{patient.analysis.totalScore}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="flex flex-col">
                      <span className={clsx(
                        "text-[9px] font-mono font-bold truncate",
                        allocation?.alert ? "text-red-600" : "opacity-70"
                      )}>
                        {allocation?.status || 'Pending'}
                      </span>
                      {allocation?.ventStatus && allocation.ventStatus !== 'Not Required' && (
                        <span className={clsx(
                          "text-[7px] font-mono",
                          allocation.ventStatus.includes('Waitlist') ? "text-orange-600" : "text-blue-600"
                        )}>
                          {allocation.ventStatus}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 font-mono text-[10px]">
                    <span className={clsx(patient.heart_rate_bpm > 100 ? "text-red-600 font-bold" : "opacity-70")}>
                      {Math.round(patient.heart_rate_bpm)}
                    </span>
                    <span className="opacity-30">/</span>
                    <span className={clsx(patient.oxygen_saturation_percent < 92 ? "text-red-600 font-bold" : "opacity-70")}>
                      {Math.round(patient.oxygen_saturation_percent)}%
                    </span>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <ChevronRight className="w-4 h-4 opacity-30" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

function ResourceItem({ label, value, percent, icon, critical }: { label: string, value: string, percent: number, icon: React.ReactNode, critical?: boolean }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-[11px] font-mono uppercase">
        <div className="flex items-center gap-2 opacity-70">
          {icon}
          <span>{label}</span>
        </div>
        <span className={clsx("font-bold", critical && "text-red-600")}>{value}</span>
      </div>
      <div className="h-2 bg-[#141414]/5 rounded-full overflow-hidden border border-[#141414]/10">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, percent)}%` }}
          className={clsx(
            "h-full rounded-full",
            percent > 85 ? "bg-red-600" : percent > 60 ? "bg-orange-600" : "bg-black"
          )}
        />
      </div>
    </div>
  );
}
