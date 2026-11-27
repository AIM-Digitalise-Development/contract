import React, { forwardRef, useState, useEffect, useRef } from 'react';
import { Calendar } from 'lucide-react';

function isoToDisplay(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
}

function displayToIso(disp) {
  if (!disp || typeof disp !== 'string') return '';
  const m = disp.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 1900 || yyyy > 2100) return null;
  const test = new Date(yyyy, mm - 1, dd);
  if (test.getFullYear() !== yyyy || test.getMonth() !== mm - 1 || test.getDate() !== dd) return null;
  return `${String(yyyy).padStart(4, '0')}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

const Input = forwardRef(function Input(
  {
    label,
    name,
    id,
    type = 'text',
    error,
    helperText,
    required = false,
    className = '',
    containerClassName = '',
    value,
    onChange,
    min,
    max,
    ...props
  },
  ref
) {
  const inputId = id || name;
  const [textDate, setTextDate] = useState(() => (type === 'date' ? isoToDisplay(value) : ''));
  const nativeDateRef = useRef(null);

  useEffect(() => {
    if (type === 'date') {
      setTextDate(isoToDisplay(value || ''));
    }
  }, [type, value]);

  if (type === 'date') {
    const emitChange = (nextIso) => {
      if (onChange) {
        onChange({ target: { name, id: inputId, value: nextIso } });
      }
    };

    const handleTextChange = (e) => {
      let raw = e.target.value.replace(/[^\d-]/g, '');
      // Auto-insert hyphens as user types DDMMYYYY
      const digits = raw.replace(/-/g, '');
      if (digits.length >= 3 && digits.length <= 4 && !raw.includes('-')) {
        raw = `${digits.slice(0, 2)}-${digits.slice(2)}`;
      } else if (digits.length >= 5 && digits.length <= 8 && raw.split('-').length < 3) {
        raw = `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4, 8)}`;
      }
      if (raw.length > 10) raw = raw.slice(0, 10);

      setTextDate(raw);
      if (raw === '') {
        emitChange('');
      } else {
        const parsedIso = displayToIso(raw);
        if (parsedIso) {
          emitChange(parsedIso);
        }
      }
    };

    const handleBlur = () => {
      if (textDate && !displayToIso(textDate)) {
        // Revert invalid partial input back to current valid value
        setTextDate(isoToDisplay(value || ''));
      }
    };

    const handleNativeChange = (e) => {
      const nextIso = e.target.value;
      setTextDate(isoToDisplay(nextIso));
      emitChange(nextIso);
    };

    const openPicker = () => {
      if (props.disabled) return;
      if (nativeDateRef.current) {
        if (typeof nativeDateRef.current.showPicker === 'function') {
          try {
            nativeDateRef.current.showPicker();
            return;
          } catch {
            // fallback to focus/click
          }
        }
        nativeDateRef.current.focus();
        nativeDateRef.current.click();
      }
    };

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold text-slate-700">
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="text"
            inputMode="numeric"
            placeholder="DD-MM-YYYY"
            value={textDate}
            onChange={handleTextChange}
            onBlur={handleBlur}
            required={required}
            disabled={props.disabled}
            className={`w-full rounded-lg border px-3.5 py-2 pr-9 text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed font-mono ${
              error
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300'
            } ${className}`}
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={openPicker}
            disabled={props.disabled}
            title="Select date (DD-MM-YYYY)"
            className="absolute right-2.5 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Calendar className="w-4 h-4" />
          </button>
          <input
            ref={nativeDateRef}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            value={value || ''}
            min={min}
            max={max}
            onChange={handleNativeChange}
            className="sr-only"
          />
        </div>
        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
        {!error && helperText && <p className="text-xs text-slate-500">{helperText}</p>}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-slate-700">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        required={required}
        className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-slate-200 hover:border-slate-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
      {!error && helperText && <p className="text-xs text-slate-500">{helperText}</p>}
    </div>
  );
});

export default Input;
