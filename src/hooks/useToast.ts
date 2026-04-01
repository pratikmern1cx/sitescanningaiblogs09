import { useState, useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
    id: string;
    message: string;
    type: ToastType;
    title?: string;
}

// Global event bus for toasts
const TOAST_EVENT = 'app:toast';

export function showToast(message: string, type: ToastType = 'info', title?: string) {
    const event = new CustomEvent(TOAST_EVENT, {
        detail: { id: Date.now().toString(), message, type, title }
    });
    window.dispatchEvent(event);
}

export function useToastManager() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    useEffect(() => {
        const handler = (e: Event) => {
            const toast = (e as CustomEvent).detail as Toast;
            setToasts(prev => [...prev, toast]);

            // Auto-dismiss after 4 seconds
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== toast.id));
            }, 4000);
        };

        window.addEventListener(TOAST_EVENT, handler);
        return () => window.removeEventListener(TOAST_EVENT, handler);
    }, []);

    const dismiss = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

    return { toasts, dismiss };
}
