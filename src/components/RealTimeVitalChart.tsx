import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { VitalHistory } from '../types';

interface RealTimeVitalChartProps {
  data: VitalHistory[];
  type: 'heart_rate' | 'spo2' | 'temp' | 'resp' | 'sugar' | 'riskScore';
  color: string;
  label: string;
  unit: string;
  min?: number;
  max?: number;
}

export const RealTimeVitalChart: React.FC<RealTimeVitalChartProps> = ({ 
  data, 
  type, 
  color, 
  label, 
  unit,
  min,
  max 
}) => {
  return (
    <div className="h-48 w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-mono uppercase tracking-widest opacity-50">{label}</span>
        <span className="text-xs font-bold font-mono" style={{ color }}>
          {data.length > 0 ? data[data.length - 1][type] : '--'} {unit}
        </span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`gradient-${type}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#14141410" vertical={false} />
          <XAxis 
            dataKey="timestamp" 
            hide 
          />
          <YAxis 
            domain={[min ?? 'auto', max ?? 'auto']} 
            hide 
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#141414', 
              border: 'none', 
              borderRadius: '4px',
              fontSize: '10px',
              fontFamily: 'monospace',
              color: '#fff'
            }}
            itemStyle={{ color: '#fff' }}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey={type} 
            stroke={color} 
            strokeWidth={2}
            fillOpacity={1} 
            fill={`url(#gradient-${type})`} 
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
