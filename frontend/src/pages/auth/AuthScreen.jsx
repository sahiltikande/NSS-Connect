import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import AuthLayout from './AuthLayout';
import PortalPicker from './PortalPicker';
import LoginForm from './LoginForm';
import SignupWizard from './SignupWizard';
import VerifyCertificateModal from '../certificates/VerifyCertificateModal';
import { useAuth } from '../../context/AuthContext';

export default function AuthScreen({ theme, toggleTheme }) {
  const { lastPortal, sessionExpired } = useAuth();
  const [view, setView] = useState(lastPortal ? { name: 'login', portal: lastPortal } : { name: 'choose' });
  const [verifyOpen, setVerifyOpen] = useState(false);

  const themeButton = (
    <button type="button" className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode">
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );

  return (
    <AuthLayout topRight={themeButton} wide={view.name === 'signup'}>
      {view.name === 'choose' && (
        <PortalPicker
          lastPortal={lastPortal}
          onPick={(portal) => setView({ name: 'login', portal })}
          onSignup={() => setView({ name: 'signup' })}
          onVerify={() => setVerifyOpen(true)}
        />
      )}
      {view.name === 'login' && (
        <LoginForm
          key={view.portal}
          portalId={view.portal}
          initialEmail={view.email}
          notice={sessionExpired ? 'Your session has ended. Please sign in again.' : undefined}
          onBack={() => setView({ name: 'choose' })}
          onSwitchPortal={(portal, email) => setView({ name: 'login', portal, email })}
          onSignup={() => setView({ name: 'signup' })}
        />
      )}
      {view.name === 'signup' && <SignupWizard onBack={() => setView({ name: 'login', portal: 'VOLUNTEER' })} />}
      {verifyOpen && <VerifyCertificateModal onClose={() => setVerifyOpen(false)} />}
    </AuthLayout>
  );
}
