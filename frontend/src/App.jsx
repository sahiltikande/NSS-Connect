import { AuthProvider, useAuth } from './context/AuthContext';
import { UiProvider } from './context/UiContext';
import useHashRoute from './hooks/useHashRoute';
import useTheme from './hooks/useTheme';
import AppLayout from './components/layout/AppLayout';
import { Spinner } from './components/ui/Bits';
import AuthScreen from './pages/auth/AuthScreen';
import DashboardPage from './pages/dashboard/DashboardPage';
import EventsPage from './pages/events/EventsPage';
import AttendanceDeskPage from './pages/attendance/AttendanceDeskPage';
import MyActivityPage from './pages/attendance/MyActivityPage';
import CertificatesPage from './pages/certificates/CertificatesPage';
import ProfilePage from './pages/profile/ProfilePage';
import UsersPage from './pages/admin/UsersPage';

const PAGES = {
  dashboard: { title: 'Dashboard', component: DashboardPage },
  events: { title: 'Events', component: EventsPage },
  activity: { title: 'My activity', component: MyActivityPage },
  attendance: { title: 'Attendance desk', component: AttendanceDeskPage },
  certificates: { title: 'Certificates', component: CertificatesPage },
  users: { title: 'Users', component: UsersPage },
  profile: { title: 'My profile', component: ProfilePage },
};

/** Navigation for each kind of account. */
function navFor({ isStaff, isOfficer, isAdmin }) {
  const items = [
    { route: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { route: 'events', label: 'Events', icon: 'calendar' },
  ];
  if (isStaff) items.push({ route: 'attendance', label: 'Attendance desk', icon: 'scan' });
  else items.push({ route: 'activity', label: 'My activity', icon: 'activity' });
  items.push({ route: 'certificates', label: 'Certificates', icon: 'award' });
  if (isOfficer) {
    items.push({ section: 'Administration' });
    items.push({ route: 'users', label: isAdmin ? 'Users & roles' : 'Users', icon: 'users' });
  }
  items.push({ section: 'Account' });
  items.push({ route: 'profile', label: 'My profile', icon: 'user' });
  return items;
}

function Shell() {
  const auth = useAuth();
  const [theme, toggleTheme] = useTheme();
  const [route, navigate] = useHashRoute('dashboard');

  if (auth.loading) {
    return <div className="splash"><div className="stack" style={{ justifyItems: 'center' }}><Spinner large /><span>Loading NSS Connect…</span></div></div>;
  }
  if (!auth.me) return <AuthScreen theme={theme} toggleTheme={toggleTheme} />;

  const nav = navFor(auth);
  const allowed = new Set(nav.filter((n) => n.route).map((n) => n.route));
  const [page, param] = route.split('/');
  const key = allowed.has(page) ? page : 'dashboard';
  const { title, component: Page } = PAGES[key];

  return (
    <AppLayout nav={nav} route={key} navigate={navigate} title={title} theme={theme} toggleTheme={toggleTheme}>
      <Page key={key} param={key === page ? param : undefined} navigate={navigate} />
    </AppLayout>
  );
}

export default function App() {
  return (
    <UiProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </UiProvider>
  );
}
