import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './components/LanguageContext';
import { AuthScreen } from './components/AuthScreen';
import { DeliveryDashboard } from './components/DeliveryDashboard';
import { WarehouseDashboard } from './components/WarehouseDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { UserProfile, UserRole } from './types';
import { dbService } from './lib/db';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize DB and restore auth state on load
  useEffect(() => {
    dbService.init();
    
    const savedUser = localStorage.getItem('pnm_current_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse cached user', e);
      }
    }
    
    setLoading(false);
  }, []);

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('pnm_current_user', JSON.stringify(user));
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    localStorage.removeItem('pnm_current_user');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="w-6 h-6 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <LanguageProvider>
      <AnimatePresence mode="wait">
        {!currentUser ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <AuthScreen onAuthSuccess={handleAuthSuccess} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {currentUser.role === UserRole.DELIVERY_STAFF && (
              <DeliveryDashboard user={currentUser} onSignOut={handleSignOut} />
            )}
            {currentUser.role === UserRole.WAREHOUSE_STAFF && (
              <WarehouseDashboard user={currentUser} onSignOut={handleSignOut} />
            )}
            {currentUser.role === UserRole.MANAGER && (
              <ManagerDashboard user={currentUser} onSignOut={handleSignOut} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </LanguageProvider>
  );
}
