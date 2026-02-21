import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { motion } from 'motion/react';
import { 
  Activity, 
  Users, 
  Bed, 
  Zap, 
  Thermometer,
  ShieldAlert,
  TrendingUp
} from 'lucide-react';
import { HospitalResource, HospitalStress } from '../types';
import { clsx } from 'clsx';

interface ResourceAnalyticsViewProps {
  resource: HospitalResource;
  stress: HospitalStress;
}

export const ResourceAnalyticsView: React.FC<ResourceAnalyticsViewProps> = ({ resource, stress }) => {
  const bedData = [
    { name: 'General', occupied: resource.occupied_beds - resource.icu_beds_occupied, total: resource.total_beds - resource.icu_beds_total },
    { name: 'ICU', occupied: resource.icu_beds_occupied, total: resource.icu_beds_total },
    { name: 'ER', occupied: resource.er_occupied, total: resource.er_capacity },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase italic">Resource Analytics</h2>
          <p className="text-xs font-mono opacity-50 uppercase tracking-widest">Hospital-wide Capacity & Load Balancing</p>
        </div>
        <div className="flex gap-4 font-mono text-[10px] uppercase">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span>Real-time Sync Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Capacity Chart */}
        <div className="lg:col-span-2 bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
          <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-6">Ward Capacity Distribution</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bedData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#14141410" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip 
                  cursor={{ fill: '#14141405' }}
                  contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#fff', fontSize: '10px', fontFamily: 'monospace' }}
                />
                <Bar dataKey="occupied" fill="#141414" radius={[0, 4, 4, 0]} barSize={30} />
                <Bar dataKey="total" fill="#14141410" radius={[0, 4, 4, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stress Metrics */}
        <div className="space-y-6">
          <div className="bg-[#141414] text-[#E4E3E0] p-6">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-4">Stress Vector Analysis</h3>
            <div className="space-y-4">
              <StressMetric label="Bed Load" value={1 - stress.bedAvailabilityRatio} />
              <StressMetric label="ICU Pressure" value={1 - stress.icuAvailabilityRatio} />
              <StressMetric label="ER Saturation" value={stress.erLoadRatio} />
              <StressMetric label="Op Intensity" value={stress.operationLoadRatio} />
            </div>
          </div>

          <div className="bg-white border border-[#141414] p-6">
            <h3 className="text-xs font-mono uppercase tracking-widest opacity-50 mb-4">Staffing Availability</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 border border-gray-100">
                <Users className="w-4 h-4 mb-2 opacity-50" />
                <p className="text-2xl font-bold">{resource.available_doctors}</p>
                <p className="text-[8px] font-mono uppercase opacity-50">Doctors On-duty</p>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-100">
                <Activity className="w-4 h-4 mb-2 opacity-50" />
                <p className="text-2xl font-bold">{resource.available_nurses}</p>
                <p className="text-[8px] font-mono uppercase opacity-50">Nurses On-duty</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard icon={<Zap className="w-4 h-4" />} label="Oxygen Supply" value={`${resource.oxygen_supply_level_percent}%`} status={resource.oxygen_supply_level_percent < 90 ? 'warning' : 'normal'} />
        <MetricCard icon={<Bed className="w-4 h-4" />} label="Ambulance Fleet" value={resource.ambulance_available_count} status={resource.ambulance_available_count < 3 ? 'warning' : 'normal'} />
        <MetricCard icon={<Thermometer className="w-4 h-4" />} label="Avg Ward Temp" value={`${resource.room_temperature_celsius}°C`} status="normal" />
        <MetricCard icon={<TrendingUp className="w-4 h-4" />} label="Patient Turnover" value="4.2/hr" status="normal" />
      </div>
    </motion.div>
  );
};

function StressMetric({ label, value }: { label: string, value: number }) {
  const percent = Math.min(100, value * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[9px] font-mono uppercase">
        <span>{label}</span>
        <span>{percent.toFixed(0)}%</span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          className={clsx(
            "h-full transition-all duration-1000",
            percent > 80 ? "bg-red-500" : percent > 50 ? "bg-orange-500" : "bg-green-400"
          )}
        />
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, status }: { icon: React.ReactNode, label: string, value: string | number, status: 'normal' | 'warning' | 'critical' }) {
  return (
    <div className="bg-white border border-[#141414] p-4 flex items-center gap-4">
      <div className={clsx(
        "p-2 rounded",
        status === 'warning' ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"
      )}>
        {icon}
      </div>
      <div>
        <p className="text-[9px] font-mono uppercase opacity-50">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );
}
