import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useToastManager } from '../hooks/useToast';
import type { Toast } from '../hooks/useToast';

const icons = {
    success: <CheckCircle size={20} />,
    error: <AlertCircle size={20} />,
    info: <Info size={20} />,
    warning: <AlertTriangle size={20} />,
};

const colors = {
    success: { accent: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.25)' },
    error:   { accent: '#f87171', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)' },
    info:    { accent: '#818cf8', bg: 'rgba(99,102,241,0.1)',  border: 'rgba(99,102,241,0.25)' },
    warning: { accent: '#fbbf24', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' },
};

const ToastItem: React.FC<{ toast: Toast; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
    const c = colors[toast.type];
    return (
        <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem',
            background: c.bg,
            border: `1px solid ${c.border}`,
            borderRadius: '16px',
            padding: '1rem 1.25rem',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            animation: 'toastSlideIn 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
            minWidth: '320px',
            maxWidth: '440px',
        }}>
            <span style={{ color: c.accent, flexShrink: 0, marginTop: '2px' }}>{icons[toast.type]}</span>
            <div style={{ flex: 1 }}>
                {toast.title && (
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#f8fafc', marginBottom: '2px' }}>
                        {toast.title}
                    </div>
                )}
                <div style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>{toast.message}</div>
            </div>
            <button
                onClick={() => onDismiss(toast.id)}
                style={{
                    background: 'none', border: 'none', color: '#64748b',
                    cursor: 'pointer', padding: '2px', flexShrink: 0,
                    display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s', marginTop: '2px',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.color = '#64748b')}
            >
                <X size={16} />
            </button>
        </div>
    );
};

const ToastContainer: React.FC = () => {
    const { toasts, dismiss } = useToastManager();

    return (
        <>
            <div style={{
                position: 'fixed',
                bottom: '2rem',
                right: '2rem',
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                alignItems: 'flex-end',
            }}>
                {toasts.map(t => (
                    <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
                ))}
            </div>
            <style>{`
                @keyframes toastSlideIn {
                    from { opacity: 0; transform: translateX(60px) scale(0.85); }
                    to   { opacity: 1; transform: translateX(0) scale(1); }
                }
            `}</style>
        </>
    );
};

export default ToastContainer;
