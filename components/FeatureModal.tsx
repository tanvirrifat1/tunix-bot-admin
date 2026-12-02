'use client';

import React, { useState } from 'react';
import { FeatureItem } from '@/lib/types';
import { useAdmin } from '@/context/AdminContext';
import {
  useCreateFeatureMutation,
  useUpdateFeatureMutation,
} from '@/redux/features/feature/featureApi';
import { getApiErrorMessage } from '@/redux/features/product/productApi';
import FeatureIcon, { iconNames, isIconName } from './FeatureIcon';
import { X, Sparkles, Check, Loader2 } from 'lucide-react';

interface FeatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureToEdit?: FeatureItem | null;
}

// Common storefront selling points; any Lucide icon name can also be typed in
const ICON_PRESETS = [
  'shield-check',
  'truck',
  'badge-check',
  'refresh-ccw',
  'battery-charging',
  'cpu',
  'bot',
  'zap',
  'headphones',
  'wifi',
  'lock',
  'heart',
  'award',
  'gift',
  'clock',
  'smile',
];

/** The parent remounts this modal on every open, so state is initialised from props */
export default function FeatureModal({ isOpen, onClose, featureToEdit }: FeatureModalProps) {
  const { showToast } = useAdmin();
  const [createFeature, { isLoading: isCreating }] = useCreateFeatureMutation();
  const [updateFeature, { isLoading: isUpdating }] = useUpdateFeatureMutation();
  const isLoading = isCreating || isUpdating;

  const [icon, setIcon] = useState(featureToEdit?.icon ?? 'shield-check');
  const [title, setTitle] = useState(featureToEdit?.title ?? '');
  const [description, setDescription] = useState(featureToEdit?.description ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const iconName = icon.trim().toLowerCase();
  const iconIsValid = isIconName(iconName);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!iconIsValid) return setFormError(`"${icon}" is not a valid icon name.`);
    if (!title.trim()) return setFormError('Feature title is required.');
    if (!description.trim()) return setFormError('Description is required.');

    const data = { icon: iconName, title: title.trim(), des: description.trim() };

    try {
      if (featureToEdit) {
        await updateFeature({ id: featureToEdit.id, data }).unwrap();
        showToast(`Feature "${data.title}" updated!`, 'success');
      } else {
        await createFeature(data).unwrap();
        showToast(`Feature "${data.title}" published!`, 'success');
      }
      onClose();
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        featureToEdit ? 'Could not update feature.' : 'Could not create feature.'
      );
      setFormError(message);
      showToast(message, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {featureToEdit ? `Edit Feature: ${featureToEdit.title}` : 'Add Landing Page Feature'}
              </h2>
              <p className="text-xs text-slate-400">Display highlight cards on the frontend website</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-5 space-y-4">
          {/* Icon */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Icon *</label>
            <div className="flex items-center gap-2 mb-2">
              <div
                className={`w-11 h-11 shrink-0 rounded-xl bg-slate-900 border flex items-center justify-center text-cyan-400 ${
                  iconIsValid ? 'border-cyan-500/40' : 'border-rose-500/40'
                }`}
              >
                <FeatureIcon name={iconName} className="w-5 h-5" />
              </div>
              <input
                type="text"
                list="lucide-icon-names"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="shield-check"
                className={`flex-1 bg-slate-900 border rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-slate-600 focus:outline-none ${
                  iconIsValid ? 'border-slate-800 focus:border-cyan-500' : 'border-rose-500/50 focus:border-rose-500'
                }`}
              />
              <datalist id="lucide-icon-names">
                {iconNames.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {ICON_PRESETS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setIcon(name)}
                  title={name}
                  className={`h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    iconName === name
                      ? 'bg-cyan-500/15 border-cyan-500/60 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                  }`}
                >
                  <FeatureIcon name={name} className="w-4 h-4" />
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Pick one above or type any{' '}
              <a
                href="https://lucide.dev/icons"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Lucide icon
              </a>{' '}
              name.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Feature Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 1 Year Warranty"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Official warranty with hassle-free replacement support."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {formError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{isLoading
                  ? featureToEdit
                    ? 'Saving…'
                    : 'Publishing…'
                  : featureToEdit
                    ? 'Save Changes'
                    : 'Publish Feature'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
