'use client';

import React from 'react';
import { CircleHelp } from 'lucide-react';
import { DynamicIcon, iconNames, type IconName } from 'lucide-react/dynamic';

const ICON_NAME_SET = new Set<string>(iconNames);

export function isIconName(name: string): name is IconName {
  return ICON_NAME_SET.has(name);
}

/** Looks like an attempted icon name (kebab-case ASCII) rather than an emoji */
export function isUnknownIconName(name: string): boolean {
  return /^[a-z0-9-]+$/i.test(name) && !isIconName(name);
}

export { iconNames };

/**
 * Renders a feature icon stored as a Lucide icon name (e.g. "shield-check").
 * Misspelled names show a muted "?" icon; legacy emoji are shown as text.
 */
export default function FeatureIcon({ name, className }: { name: string; className?: string }) {
  if (isIconName(name)) {
    return <DynamicIcon name={name} className={className} />;
  }
  if (!name || isUnknownIconName(name)) {
    return (
      <span title={name ? `Unknown icon "${name}"` : 'No icon'}>
        <CircleHelp className={`${className ?? ''} opacity-40`} />
      </span>
    );
  }
  return <span className="leading-none">{name}</span>;
}
