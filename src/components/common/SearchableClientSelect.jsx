import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, Check, X, Briefcase, MapPin } from 'lucide-react';

/**
 * Searchable Client Select Combobox
 * Matches SearchableProductSelect UX:
 * - Dynamic live filtering by Name, Contact Number, Location, Work Details, or Email
 * - Clearable selection
 * - Keyboard Escape support & click-outside close
 */
export default function SearchableClientSelect({
  clients = [],
  value,
  onChange,
  label,
  placeholder = 'Search & select client by name, phone, or location...',
  required = false,
  error,
  helperText,
  disabled = false,
  className = '',
  containerClassName = '',
  id,
  name,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 320, openUp: false });
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 320 && rect.top > spaceBelow;
    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, 280),
      openUp,
    });
  }, []);

  const selectedClient = useMemo(() => {
    if (!value && value !== 0) return null;
    return clients.find((c) => String(c.id) === String(value)) || null;
  }, [clients, value]);

  const filteredClients = useMemo(() => {
    if (!searchTerm.trim()) {
      return clients;
    }
    const q = searchTerm.toLowerCase().trim();
    return clients.filter((c) => {
      const nameMatch = c.name && c.name.toLowerCase().includes(q);
      const phoneMatch = c.contact_number && String(c.contact_number).toLowerCase().includes(q);
      const locMatch = c.location && c.location.toLowerCase().includes(q);
      const emailMatch = c.email && c.email.toLowerCase().includes(q);
      const workMatch = c.work_details && c.work_details.toLowerCase().includes(q);
      return nameMatch || phoneMatch || locMatch || emailMatch || workMatch;
    });
  }, [clients, searchTerm]);

  useEffect(() => {
    function handleClickOutside(event) {
      const inContainer = containerRef.current && containerRef.current.contains(event.target);
      const inDropdown = dropdownRef.current && dropdownRef.current.contains(event.target);
      if (!inContainer && !inDropdown) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      updatePosition();
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSelect = (client) => {
    if (onChange) {
      onChange(client.id, client);
    }
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (onChange) {
      onChange('', null);
    }
    setSearchTerm('');
  };

  return (
    <div ref={containerRef} className={`flex flex-col gap-1.5 relative ${containerClassName}`} onKeyDown={handleKeyDown}>
      {label && (
        <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
          <span>
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
          {selectedClient?.location && (
            <span className="text-[11px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 truncate max-w-[180px]">
              {selectedClient.location}
            </span>
          )}
        </label>
      )}

      <input type="hidden" name={name} id={id} value={value || ''} />

      <div
        ref={triggerRef}
        onClick={() => {
          if (!disabled) setIsOpen(!isOpen);
        }}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-expanded={isOpen}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-lg border text-sm bg-white flex items-center justify-between transition-all cursor-pointer ${
          disabled
            ? 'bg-slate-50 text-slate-400 cursor-not-allowed border-slate-200'
            : isOpen
            ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-sm'
            : error
            ? 'border-rose-400 hover:border-rose-500 ring-rose-500/20'
            : 'border-slate-300 hover:border-slate-400'
        } ${className}`}
      >
        <div className="flex-1 flex items-center gap-2 overflow-hidden mr-2">
          {selectedClient ? (
            <div className="flex items-center gap-2 truncate">
              <span className="font-medium text-slate-900 truncate">
                {selectedClient.name}
              </span>
              {selectedClient.location && (
                <span className="text-xs text-slate-500 truncate">
                  ({selectedClient.location})
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400 truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedClient && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-600' : ''}`}
          />
        </div>
      </div>

      {isOpen && !disabled && createPortal(
        <div
          ref={dropdownRef}
          style={{
            position: 'fixed',
            top: coords.openUp ? 'auto' : `${coords.top}px`,
            bottom: coords.openUp ? `${window.innerHeight - coords.top}px` : 'auto',
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            zIndex: 9999,
          }}
          className="bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[340px]"
        >
          <div className="p-2.5 bg-slate-50 border-b border-slate-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Type client name, phone, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchTerm('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between mt-1.5 px-1 text-[11px] text-slate-500">
              <span>Showing {filteredClients.length} of {clients.length} clients</span>
              <span>ESC to close</span>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
            {filteredClients.length === 0 ? (
              <div className="py-8 px-4 text-center">
                <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-600">No matching clients found</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Try searching with a different client name, phone, or location
                </p>
              </div>
            ) : (
              filteredClients.map((client) => {
                const isSelected = String(client.id) === String(value);
                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => handleSelect(client)}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/90 text-blue-900'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className={`text-sm font-semibold truncate ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>
                        {client.name}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 truncate">
                        {client.location && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                            {client.location}
                          </span>
                        )}
                        {client.contact_number && (
                          <span className="shrink-0 font-mono text-[11px]">• {client.contact_number}</span>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )}

      {error && <span className="text-xs text-rose-600 font-medium">{error}</span>}
      {!error && helperText && <span className="text-xs text-slate-500">{helperText}</span>}
    </div>
  );
}

