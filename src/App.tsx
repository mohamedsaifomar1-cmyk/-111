import React, { useState } from 'react';
import { AuthProvider, useAuth } from './lib/auth-context';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { SubscriptionModal } from './components/common/SubscriptionModal';
import { AuthModal } from './components/auth/AuthModal';
import { InitialSetupModal } from './components/auth/InitialSetupModal';
import { SuperAdminDashboard } from './components/admin/SuperAdminDashboard';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { StudentDashboard } from './components/student/StudentDashboard';
import { PublicTeacherPlatform } from './components/public/PublicTeacherPlatform';

function MainAppContent() {
  const { user, needsSetup, completeInitialSetup } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isRedeemOpen, setIsRedeemOpen] = useState(false);

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white" dir="rtl">
      {/* Initial Setup if no super admin exists yet */}
      {needsSetup && (
        <InitialSetupModal onSetupComplete={completeInitialSetup} />
      )}

      {/* Universal Header */}
      <Header
        onOpenAuth={() => handleOpenAuth('login')}
        onOpenRedeem={() => setIsRedeemOpen(true)}
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
      />

      {/* Main Dynamic Workspace Area */}
      <main className="flex-1 pb-16">
        {/* If Super Admin */}
        {user?.role === 'super_admin' ? (
          <SuperAdminDashboard />
        ) : user?.role === 'teacher' ? (
          /* If Teacher */
          <TeacherDashboard />
        ) : user?.role === 'student' ? (
          /* If Authenticated Student */
          <StudentDashboard onOpenRedeem={() => setIsRedeemOpen(true)} />
        ) : (
          /* Guest / Public Teacher Platform Website */
          <PublicTeacherPlatform
            onOpenAuth={handleOpenAuth}
            onOpenRedeem={() => setIsRedeemOpen(true)}
            onSelectCourse={() => handleOpenAuth('register')}
          />
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
      />

      <SubscriptionModal
        isOpen={isRedeemOpen}
        onClose={() => setIsRedeemOpen(false)}
      />

      {/* Universal Footer with Omar Khaled Elnaqiti Branding */}
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

export default App;
