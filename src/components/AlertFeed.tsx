import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Bell, Clock } from 'lucide-react';
import { clsx } from 'clsx';

interface Alert {
  id: string;
  time: string;
  msg: string;
  severity: 'critical' | 'warning';
}

interface AlertFeedProps {
  alerts: Alert[];
  onClear?: () => void;
}

export const AlertFeed: React.FC<AlertFeedProps> = ({ alerts, onClear }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 opacity-50" />
          <h3 className="text-xs font-mono uppercase tracking-widest opacity-50">System Alert Feed</h3>
        </div>
        {onClear && alerts.length > 0 && (
          <button 
            onClick={onClear}
            className="text-[9px] font-mono uppercase opacity-30 hover:opacity-100 transition-opacity"
          >
            Clear All
          </button>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
        <AnimatePresence initial={false}>
          {alerts.length > 0 ? alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={clsx(
                "p-3 border-l-2 text-[10px] font-mono leading-tight",
                alert.severity === 'critical' 
                  ? "bg-red-50 border-red-600 text-red-700" 
                  : "bg-orange-50 border-orange-600 text-orange-700"
              )}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold uppercase flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {alert.severity}
                </span>
                <span className="opacity-50 flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  {alert.time}
                </span>
              </div>
              <p>{alert.msg}</p>
            </motion.div>
          )) : (
            <div className="h-full flex items-center justify-center opacity-20 italic text-[10px] font-mono">
              No active alerts
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
