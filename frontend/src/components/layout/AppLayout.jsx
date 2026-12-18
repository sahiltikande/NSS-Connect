import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import { Avatar } from '../ui/Bits';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import { ROLE_LABELS, asset } from '../../services/api';

export default function AppLayout({ nav, route, navigate, title, theme, toggleTheme, children }) {
  const { me, displayName, logout } = useAuth();
  const { confirm } = useUi();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [route]);

  const signOut = async () => {
    if (await confirm({ title: 'Sign out?', message: 'You will need to sign in again to use NSS Connect.', confirmText: 'Sign out' })) {
      logout();
    }
  };

  return (
    <div className={`app ${open ? 'nav-open' : ''}`}>
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <img className="brand-logo" src={asset('images/nss-logo.svg')} alt="NSS logo" width="44" height="44" />
          <div>
            <div className="brand-name">NSS Connect</div>
            <div className="brand-sub muted">{ROLE_LABELS[me.role]} portal</div>
          </div>
        </div>
        <nav className="nav">
          {nav.map((item) => item.section ? (
            <div key={item.section} className="nav-section">{item.section}</div>
          ) : (
            <a key={item.route} href={`#/${item.route}`} className={`nav-item ${route === item.route ? 'active' : ''}`}
              aria-current={route === item.route ? 'page' : undefined}>
              <Icon name={item.icon} size={19} />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-user">
          <Avatar name={displayName} />
          <div className="who">
            <strong title={displayName}>{displayName}</strong>
            <span>{ROLE_LABELS[me.role]}</span>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={signOut} title="Sign out" aria-label="Sign out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>
      <div className="scrim" onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button type="button" className="btn btn-ghost btn-icon menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <span className="crumb">{title}</span>
          <span className="spacer" />
          <button type="button" className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle dark mode" title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <button type="button" className="btn btn-ghost btn-sm hide-sm" onClick={() => navigate('profile')}>
            <Avatar name={displayName} size="sm" /> {displayName.split(' ')[0]}
          </button>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
