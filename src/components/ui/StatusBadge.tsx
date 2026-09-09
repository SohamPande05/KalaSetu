/**
 * KalaSetu — StatusBadge Component
 * 
 * Reusable pill badge with dot indicator for status display.
 * Used in orders, inquiries, products, and quote screens.
 * 
 * Usage:
 *   <StatusBadge status="new" />
 *   <StatusBadge status="preparing" />
 *   <StatusBadge status="active" variant="product" />
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

type StatusVariant = 'order' | 'product' | 'inquiry' | 'quote';

interface StatusConfig {
  bg: string;
  text: string;
  dotColor: string;
  label: string;
}

const STATUS_MAP: Record<string, Record<string, StatusConfig>> = {
  order: {
    new:        { bg: '#BEE8DC', text: '#274E45', dotColor: Colors.secondary, label: 'New' },
    confirmed:  { bg: '#BEE8DC', text: '#274E45', dotColor: Colors.secondary, label: 'Confirmed' },
    preparing:  { bg: '#FFDDB4', text: '#633F00', dotColor: Colors.tertiary,  label: 'Preparing' },
    shipped:    { bg: '#C1EBDF', text: '#00201A', dotColor: Colors.secondary, label: 'Shipped' },
    delivered:  { bg: '#C1EBDF', text: '#00201A', dotColor: Colors.success,   label: 'Delivered' },
    completed:  { bg: '#FCE3D6', text: Colors.primary, dotColor: Colors.primary,   label: 'Completed' },
    cancelled:  { bg: Colors.errorSoft, text: Colors.error, dotColor: Colors.error, label: 'Cancelled' },
  },
  product: {
    active:   { bg: '#BEE8DC', text: '#274E45', dotColor: Colors.secondary, label: 'Active' },
    draft:    { bg: '#FFDDB4', text: '#633F00', dotColor: Colors.tertiary,  label: 'Draft' },
    sold_out: { bg: '#FCE3D6', text: Colors.primary, dotColor: Colors.primary,   label: 'Sold Out' },
  },
  inquiry: {
    new:     { bg: '#BEE8DC', text: '#274E45', dotColor: Colors.secondary, label: 'New' },
    read:    { bg: '#FFDDB4', text: '#633F00', dotColor: Colors.tertiary,  label: 'Read' },
    replied: { bg: '#C1EBDF', text: '#00201A', dotColor: Colors.secondary, label: 'Replied' },
    quoted:  { bg: '#FCE3D6', text: Colors.primary, dotColor: Colors.primary,   label: 'Quoted' },
    custom:  { bg: '#FFDDB4', text: '#633F00', dotColor: Colors.tertiary,  label: 'Custom Request' },
    closed:  { bg: Colors.backgroundElement, text: Colors.textMuted, dotColor: Colors.textMuted, label: 'Closed' },
  },
  quote: {
    draft:    { bg: '#FFDDB4', text: '#633F00', dotColor: Colors.tertiary,  label: 'Draft' },
    sent:     { bg: '#BEE8DC', text: '#274E45', dotColor: Colors.secondary, label: 'Sent' },
    accepted: { bg: '#C1EBDF', text: '#00201A', dotColor: Colors.success,   label: 'Accepted' },
    rejected: { bg: Colors.errorSoft, text: Colors.error, dotColor: Colors.error, label: 'Rejected' },
    expired:  { bg: Colors.backgroundElement, text: Colors.textMuted, dotColor: Colors.textMuted, label: 'Expired' },
  },
};

interface StatusBadgeProps {
  /** The status string (e.g. 'new', 'preparing', 'active') */
  status: string;
  /** Which entity the status belongs to. Defaults to 'order'. */
  variant?: StatusVariant;
  /** Optional custom label override */
  label?: string;
  /** Whether to show the dot indicator. Defaults to true. */
  showDot?: boolean;
}

export default function StatusBadge({ status, variant = 'order', label, showDot = true }: StatusBadgeProps) {
  const config = STATUS_MAP[variant]?.[status] ?? {
    bg: Colors.backgroundElement,
    text: Colors.textMuted,
    dotColor: Colors.textMuted,
    label: status,
  };

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      {showDot && <View style={[styles.dot, { backgroundColor: config.dotColor }]} />}
      <Text style={[styles.text, { color: config.text }]}>{label ?? config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
