import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/app-context';
import './NetworkStatus.css';

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showReconnected, setShowReconnected] = useState(false);
  const { refreshContent } = useAppContext();
  const wasOfflineRef = useRef(false);
  const reconnectTimerRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOfflineRef.current) {
        setShowReconnected(true);
        reconnectTimerRef.current = window.setTimeout(() => {
          setShowReconnected(false);
          refreshContent();
        }, 1600);
      }
      wasOfflineRef.current = false;
    };

    const handleOffline = () => {
      setIsOnline(false);
      wasOfflineRef.current = true;
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshContent]);

  if (isOnline && !showReconnected) return null;

  return (
    <div className={`network-banner ${isOnline ? 'network-online' : 'network-offline'}`}>
      {showReconnected
        ? '✅ CONNECTION RESTORED — REFRESHING CONTENT...'
        : '⚠ NO INTERNET CONNECTION — RUNNING IN OFFLINE MODE'}
    </div>
  );
}
