import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  Filter, 
  User, 
  Activity, 
  AlertCircle, 
  ChevronRight,
  Clock,
  Calendar,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { PatientData, Severity, RiskAnalysis } from '../types';
import { clsx } from 'clsx';

interface PatientDirectoryViewProps {
  patients: (PatientData & { analysis: RiskAnalysis })[];
  onSelectPatient: (id: number) => void;
  onDeletePatient: (id: number) => void;
}

export const PatientDirectoryView: React.FC<PatientDirectoryViewProps> = ({ patients, onSelectPatient, onDeletePatient }) => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All');

  const filtered = patients.filter(p => {
    const matchesSearch = p.patient_id.toString().includes(search) || 
                         p.diagnosis_category.toLowerCase().includes(search.toLowerCase());
    const matchesSeverity = severityFilter === 'All' || p.analysis.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 h-full flex flex-col"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase italic">Patient Directory</h2>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">Comprehensive Clinical Database</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30" />
            <input 
              type="text" 
              placeholder="Search ID or Diagnosis..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#141414] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#141414]/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2 bg-white border border-[#141414] text-[10px] font-mono uppercase tracking-widest focus:outline-none"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as any)}
          >
            <option value="All">All Severities</option>
            <option value={Severity.CRITICAL}>Critical</option>
            <option value={Severity.MODERATE}>Moderate</option>
            <option value={Severity.STABLE}>Stable</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto flex-1 pr-2 custom-scrollbar pb-6">
        {filtered.map((patient) => (
          <PatientCard 
            key={patient.patient_id} 
            patient={patient} 
            onClick={() => onSelectPatient(patient.patient_id)} 
            onDelete={() => onDeletePatient(patient.patient_id)}
          />
        ))}
      </div>
    </motion.div>
  );
};

const PatientCard: React.FC<{ patient: PatientData & { analysis: RiskAnalysis }, onClick: () => void, onDelete: () => void }> = ({ patient, onClick, onDelete }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white border border-[#141414] p-5 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] cursor-pointer group transition-all relative"
      onClick={onClick}
    >
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-2 right-2 p-1.5 opacity-0 group-hover:opacity-50 hover:opacity-100 hover:bg-red-50 text-red-600 transition-all rounded"
      >
        <Trash2 className="w-4 h-4" />
      </button>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={clsx(
            "w-10 h-10 rounded-full flex items-center justify-center border-2",
            patient.analysis.severity === Severity.CRITICAL ? "border-red-600 bg-red-50 text-red-600" :
            patient.analysis.severity === Severity.MODERATE ? "border-orange-500 bg-orange-50 text-orange-500" :
            "border-green-600 bg-green-50 text-green-600"
          )}>
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm uppercase tracking-tight">Patient #{patient.patient_id}</h3>
            <p className="text-[10px] font-mono opacity-50 uppercase">{patient.age}Y • {patient.gender} • {patient.admission_type}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-lg font-bold font-mono">{patient.analysis.totalScore}</span>
          <span className="text-[8px] font-mono uppercase opacity-50">Risk Score</span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="p-3 bg-gray-50 border border-gray-100 rounded">
          <p className="text-[9px] font-mono uppercase opacity-50 mb-1">Primary Diagnosis</p>
          <p className="text-xs font-serif italic">{patient.diagnosis_category}</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <MiniStat label="HR" value={Math.round(patient.heart_rate_bpm)} unit="bpm" />
          <MiniStat label="O2" value={Math.round(patient.oxygen_saturation_percent)} unit="%" />
          <MiniStat label="Temp" value={patient.body_temperature_celsius.toFixed(1)} unit="°C" />
        </div>

        <div className="pt-4 border-t border-[#141414]/5 flex justify-between items-center">
          <div className="flex items-center gap-2 text-[9px] font-mono uppercase opacity-50">
            <Clock className="w-3 h-3" />
            <span>Last Updated: Just Now</span>
          </div>
          <ChevronRight className="w-4 h-4 opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </motion.div>
  );
}

function MiniStat({ label, value, unit }: { label: string, value: string | number, unit: string }) {
  return (
    <div className="text-center">
      <p className="text-[8px] font-mono uppercase opacity-40">{label}</p>
      <p className="text-xs font-bold">{value}<span className="text-[8px] font-normal opacity-50 ml-0.5">{unit}</span></p>
    </div>
  );
}
