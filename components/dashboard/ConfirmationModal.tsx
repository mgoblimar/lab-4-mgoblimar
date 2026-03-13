"use client";

interface ConfirmationModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  showPasswordInput?: boolean;
  passwordValue?: string;
  onPasswordChange?: (value: string) => void;
  error?: string;
}

export default function ConfirmationModal({
  title,
  message,
  onConfirm,
  onCancel,
  showPasswordInput = false,
  passwordValue = "",
  onPasswordChange,
  error,
}: ConfirmationModalProps) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-brand-dark/20 backdrop-blur-sm"
        onClick={onCancel}
      ></div>
      
      {/* Modal */}
      <div className="relative bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-sm w-full border-4 border-brand-primary/10 animate-in zoom-in duration-200">
        <h3 className="text-xl font-black text-brand-dark mb-4">{title}</h3>
        <p className="text-brand-dark/60 mb-6 font-medium text-sm">{message}</p>

        {showPasswordInput && (
          <div className="mb-8 space-y-2">
            <label className="text-[10px] font-black text-brand-dark/40 uppercase tracking-[0.2em] ml-1">Confirm Identity</label>
            <input
              type="password"
              placeholder="Enter your password"
              className="w-full bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl outline-none focus:border-brand-primary/30 focus:bg-white transition-all font-bold text-slate-800"
              value={passwordValue}
              onChange={(e) => onPasswordChange?.(e.target.value)}
              autoFocus
            />
            {error && <p className="text-[10px] font-bold text-rose-500 uppercase tracking-tighter ml-1">{error}</p>}
          </div>
        )}
        
        <div className="flex gap-4">
          <button
            onClick={onCancel}
            className="flex-1 py-3.5 rounded-2xl font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 active:scale-95 transition-all uppercase tracking-widest text-[10px]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              // Don't auto-close if there's a password input, the parent will handle it on success
              if (!showPasswordInput) onCancel();
            }}
            className="flex-1 py-3.5 rounded-2xl font-black bg-rose-500 text-white hover:bg-rose-600 active:scale-95 shadow-lg shadow-rose-500/20 transition-all uppercase tracking-widest text-[10px]"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
