import React from 'react';
import { useArsa } from '../context/ArsaContext';
import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

export const OfflineBanner: React.FC = () => {
  const { isOnline, offlineQueue, flushOfflineQueue, t } = useArsa();

  if (isOnline && offlineQueue.length === 0) return null;

  return (
    <div
      role="status"
      className="w-full bg-[var(--status-warning)]/15 border-b border-[var(--status-warning)]/35 px-4 py-2 text-xs text-[var(--text-primary)]"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <WifiOff className="w-4 h-4 text-[var(--status-warning)] shrink-0" />
          <span>
            {!isOnline
              ? t('offline.banner')
              : `${offlineQueue.length} queued offline action(s) ready to sync.`}
          </span>
        </div>
        {isOnline && offlineQueue.length > 0 && (
          <Button size="sm" variant="secondary" leftIcon={<RefreshCw className="w-3.5 h-3.5" />} onClick={flushOfflineQueue}>
            Sync Now
          </Button>
        )}
      </div>
    </div>
  );
};
