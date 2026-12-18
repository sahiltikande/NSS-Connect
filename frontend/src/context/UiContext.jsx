import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Icon from '../components/ui/Icon';
import Modal from '../components/ui/Modal';

const UiContext = createContext(null);

/** Toast notifications and promise-based confirmation dialogs. */
export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const toast = useCallback((message, type = 'success') => {
    const id = ++idRef.current;
    setToasts((list) => [...list.slice(-3), { id, message, type }]);
    setTimeout(() => dismiss(id), type === 'error' ? 6000 : 3500);
  }, [dismiss]);

  const confirm = useCallback((options) => new Promise((resolve) => {
    setDialog({ ...options, resolve });
  }), []);

  const close = (result) => {
    dialog?.resolve(result);
    setDialog(null);
  };

  // Stable object so components can safely list `ui` in effect dependencies.
  const ui = useMemo(() => ({
    toast,
    success: (m) => toast(m, 'success'),
    error: (m) => toast(m, 'error'),
    info: (m) => toast(m, 'info'),
    confirm,
  }), [toast, confirm]);

  return (
    <UiContext.Provider value={ui}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon name={t.type === 'success' ? 'checkCircle' : t.type === 'error' ? 'alert' : 'info'} className="toast-icon" />
            <div className="toast-msg">{t.message}</div>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss"><Icon name="x" size={16} /></button>
          </div>
        ))}
      </div>
      {dialog && (
        <Modal
          title={dialog.title || 'Are you sure?'}
          onClose={() => close(false)}
          footer={(
            <>
              <button type="button" className="btn btn-secondary" onClick={() => close(false)}>{dialog.cancelText || 'Cancel'}</button>
              <button type="button" className={`btn ${dialog.danger ? 'btn-danger' : ''}`} onClick={() => close(true)}>
                {dialog.confirmText || 'Confirm'}
              </button>
            </>
          )}
        >
          <p className="muted">{dialog.message}</p>
        </Modal>
      )}
    </UiContext.Provider>
  );
}

export const useUi = () => useContext(UiContext);
