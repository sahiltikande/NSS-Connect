import { asset } from '../../services/api';
import Icon from '../../components/ui/Icon';

const POINTS = [
  { icon: 'calendar', title: 'Find and join events', text: 'Cleanliness drives, blood camps, rural camps and more.' },
  { icon: 'clock', title: 'Hours tracked automatically', text: 'Check in and out at the event; hours and points add up for you.' },
  { icon: 'award', title: 'Verified certificates', text: 'Download certificates anyone can verify online.' },
];

export default function AuthLayout({ children, topRight, wide }) {
  return (
    <div className="auth-page">
      <aside className="auth-hero">
        <div className="brand" style={{ position: 'relative', zIndex: 1 }}>
          <img className="brand-logo" src={asset('images/nss-logo.svg')} alt="NSS logo" width="44" height="44" />
          <div>
            <div className="brand-name">NSS Connect</div>
            <div className="brand-sub">National Service Scheme</div>
          </div>
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1>Serve the community. Track every hour.</h1>
          <p className="lead">One place for volunteers, student heads, program officers and admins to run your NSS unit.</p>
          <span className="motto">“Not Me But You”</span>
        </div>
        <div className="hero-points">
          {POINTS.map((p) => (
            <div className="hero-point" key={p.title}>
              <span className="hp-icon"><Icon name={p.icon} size={18} /></span>
              <div><strong>{p.title}</strong><span>{p.text}</span></div>
            </div>
          ))}
        </div>
        <div className="hero-foot">© {new Date().getFullYear()} NSS Connect</div>
      </aside>
      <main className="auth-main">
        <div className="auth-main-top"><span />{topRight}</div>
        <div className={`auth-panel ${wide ? 'wide' : ''}`}>{children}</div>
      </main>
    </div>
  );
}
