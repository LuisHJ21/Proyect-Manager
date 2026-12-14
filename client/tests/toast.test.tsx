import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from '../src/components/Toast';

afterEach(() => vi.useRealTimers());

describe('ToastProvider', () => {
  it('al desmontarse cancela los temporizadores de los avisos pendientes', () => {
    vi.useFakeTimers();
    let toast: ReturnType<typeof useToast> | undefined;
    function Capture() {
      toast = useToast();
      return null;
    }
    const { unmount } = render(
      <ToastProvider>
        <Capture />
      </ToastProvider>,
    );
    act(() => toast!.success('Guardado'));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    // Un temporizador vivo dispararía setState sin entorno (error «window is not defined» en las pruebas).
    expect(vi.getTimerCount()).toBe(0);
  });
});
