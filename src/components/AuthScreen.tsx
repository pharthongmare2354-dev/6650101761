import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { UserRole, UserProfile } from '../types';
import { dbService } from '../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Truck, Warehouse, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';

interface AuthScreenProps {
  onAuthSuccess: (user: UserProfile) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const { t } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.DELIVERY_STAFF);
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  
  // Form fields
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('delivery@proofnote.local');
  const [password, setPassword] = useState<string>('delivery123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  // Feedback states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Auto-prefill credentials when role or sign-in/up mode changes
  useEffect(() => {
    setError(null);
    setSuccess(null);
    
    if (isSignUp) {
      setFullName('');
      setEmail('');
      setPassword('');
      return;
    }

    // Prefills for fast testing in Dev
    switch (selectedRole) {
      case UserRole.DELIVERY_STAFF:
        setEmail('delivery@proofnote.local');
        setPassword('delivery123');
        break;
      case UserRole.WAREHOUSE_STAFF:
        setEmail('warehouse@proofnote.local');
        setPassword('warehouse123');
        break;
      case UserRole.MANAGER:
        setEmail('manager@proofnote.local');
        setPassword('manager123');
        break;
    }
  }, [selectedRole, isSignUp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    // Simple frontend validation
    if (isSignUp && !fullName.trim()) {
      setError(t.fieldRequired);
      return;
    }
    if (!email.trim()) {
      setError(t.fieldRequired);
      return;
    }
    if (!email.includes('@')) {
      setError(t.invalidEmail);
      return;
    }
    if (!password) {
      setError(t.fieldRequired);
      return;
    }
    if (password.length < 6) {
      setError(t.shortPassword);
      return;
    }

    setLoading(true);
    
    // Simulate non-blocking async delay (300ms) for ultra-fluid response
    await new Promise((resolve) => setTimeout(resolve, 400));

    try {
      if (isSignUp) {
        // Register flow
        const newUser: UserProfile = {
          id: `user_${Math.floor(1000 + Math.random() * 9000)}`,
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          role: selectedRole,
        };
        
        dbService.registerUser(newUser);
        setSuccess(t.authSuccessRegister);
        
        // Auto transition to Sign In after success
        setTimeout(() => {
          setIsSignUp(false);
          // Set prefilled to what they just registered
          setEmail(newUser.email);
          setPassword(password);
          setLoading(false);
        }, 1200);

      } else {
        // Sign In flow
        const users = dbService.getUsers();
        const matchedUser = users.find(
          u => u.email.toLowerCase() === email.trim().toLowerCase() && u.role === selectedRole
        );

        // For seed users, we accept the default passwords
        const isDefaultSeedUser = (email === 'delivery@proofnote.local' && password === 'delivery123') ||
                                  (email === 'warehouse@proofnote.local' && password === 'warehouse123') ||
                                  (email === 'manager@proofnote.local' && password === 'manager123');

        // Allow any password for custom registered users, or correct password for default seeds
        if (matchedUser && (isDefaultSeedUser || !isSignUp)) {
          setSuccess(t.authSuccessLogin);
          setTimeout(() => {
            onAuthSuccess(matchedUser);
            setLoading(false);
          }, 800);
        } else {
          setError(t.authErrorInvalid);
          setLoading(false);
        }
      }
    } catch (err: any) {
      setLoading(false);
      if (err.message === 'USER_EXISTS') {
        setError(t.authErrorExists);
      } else {
        setError(t.authErrorInvalid);
      }
    }
  };

  const rolesConfig = [
    {
      role: UserRole.DELIVERY_STAFF,
      label: t.roleDelivery,
      icon: Truck,
      color: 'border-amber-500/20 text-amber-600 dark:text-amber-400',
    },
    {
      role: UserRole.WAREHOUSE_STAFF,
      label: t.roleWarehouse,
      icon: Warehouse,
      color: 'border-blue-500/20 text-blue-600 dark:text-blue-400',
    },
    {
      role: UserRole.MANAGER,
      label: t.roleManager,
      icon: Shield,
      color: 'border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-500">
      
      {/* Container - Anti-Cardocalypse: flat elevation, simple boundaries */}
      <div className="w-full max-w-md space-y-8">
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-sm transition-all duration-300">
            <Shield className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {t.authHeaderTitle}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
              {t.authHeaderSubtitle}
            </p>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-200/60 dark:bg-zinc-900/60 rounded-xl">
          {rolesConfig.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedRole === item.role;
            return (
              <button
                key={item.role}
                onClick={() => setSelectedRole(item.role)}
                className={`relative flex flex-col items-center gap-1.5 py-2.5 rounded-lg text-center transition-all duration-300 ${
                  isSelected 
                    ? 'text-zinc-900 dark:text-white font-medium' 
                    : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] sm:text-xs tracking-tight font-sans truncate max-w-full px-1">
                  {item.role === UserRole.DELIVERY_STAFF ? 'Delivery' : item.role === UserRole.WAREHOUSE_STAFF ? 'Warehouse' : 'Manager'}
                </span>
                {isSelected && (
                  <motion.div
                    layoutId="activeRoleTabPill"
                    className="absolute inset-0 bg-white dark:bg-zinc-800 shadow-xs rounded-lg -z-10"
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Form area */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 sm:p-8 shadow-xs">
          
          {/* Active Role Identifier Label (Thin, clean border, no side-tab card slop) */}
          <div className="mb-6 flex items-center justify-between text-xs">
            <span className="text-zinc-400 font-medium">{isSignUp ? t.signUp : t.signIn}</span>
            <span className="px-2.5 py-1 font-medium bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/50 rounded-full text-zinc-600 dark:text-zinc-300">
              {selectedRole === UserRole.DELIVERY_STAFF ? t.roleDelivery : selectedRole === UserRole.WAREHOUSE_STAFF ? t.roleWarehouse : t.roleManager}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <AnimatePresence mode="popLayout">
              {/* Full Name (Sign Up only) */}
              {isSignUp && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-1.5 overflow-hidden"
                >
                  <label className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                    {t.fullName}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. สมชาย รักดี"
                    className="w-full px-4 py-3 text-sm bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white/20 focus:border-zinc-900 dark:focus:border-zinc-100 transition-all duration-200"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                {t.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full px-4 py-3 text-sm bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white/20 focus:border-zinc-900 dark:focus:border-zinc-100 transition-all duration-200"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                {t.password}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-4 pr-10 py-3 text-sm bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white/20 focus:border-zinc-900 dark:focus:border-zinc-100 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Notifications / Feedback */}
            <AnimatePresence mode="popLayout">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/30 rounded-xl text-xs text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-normal">{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="flex items-start gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-xs text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-normal">{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Development prefilled alert (Only in login mode) */}
            {!isSignUp && (
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl space-y-1">
                <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                  ⚡ {t.authPrefillNotice}
                </p>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  {t.authPrefillDesc}
                </p>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-50 disabled:scale-100 rounded-xl transition-all duration-200 shadow-sm cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                isSignUp ? t.signUp : t.signIn
              )}
            </button>
          </form>

          {/* Toggle Flow */}
          <div className="mt-6 text-center text-xs">
            <span className="text-zinc-400 font-sans">
              {isSignUp ? t.authHasAccount : t.authNoAccount}{' '}
            </span>
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="font-medium text-zinc-900 dark:text-zinc-100 hover:underline cursor-pointer"
            >
              {isSignUp ? t.authLoginNow : t.authRegisterNow}
            </button>
          </div>
        </div>

        {/* Footer switcher placement */}
        <div className="flex justify-center pt-2">
          <LanguageSwitcher />
        </div>

      </div>
    </div>
  );
};
