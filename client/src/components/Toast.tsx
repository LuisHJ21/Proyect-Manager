import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

type Kind = 'success' | 'error';
type Toast = { id: number; message: string; kind: Kind };
type ToastApi = { success: (message: string) => void; error: (message: string) => void };

const ToastContext = createContext<ToastApi | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  // Al desmontarse no debe quedar ningún temporizador vivo que actualice el estado.
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const show = useCallback((message: string, kind: Kind) => {
    const id = nextId++;
    setToasts((current) => [...current, { id, message, kind }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setToasts((current) => current.filter((t) => t.id !== id));
    }, kind === 'error' ? 8000 : 4000);
    timers.current.add(timer);
  }, []);

  const value = useMemo<ToastApi>(
    () => ({ success: (message) => show(message, 'success'), error: (message) => show(message, 'error') }),
    [show],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.kind === 'error' ? 'alert' : 'status'}
            className={`rounded-md px-4 py-3 text-sm shadow-lg ${toast.kind === 'error' ? 'bg-danger text-white' : 'bg-raised text-white'}`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast requiere ToastProvider');
  return value;
}
