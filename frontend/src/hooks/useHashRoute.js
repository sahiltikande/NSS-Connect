import { useEffect, useState } from 'react';

/** Minimal hash router: "#/events" -> "events". Survives page refresh and supports back/forward. */
export default function useHashRoute(defaultRoute = 'dashboard') {
  const read = () => window.location.hash.replace(/^#\/?/, '') || defaultRoute;
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = (next) => {
    window.location.hash = `/${next}`;
  };
  return [route, navigate];
}
