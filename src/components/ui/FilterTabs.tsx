/**
 * KalaSetu — FilterTabs Component
 * 
 * Horizontal scrolling filter pill row.
 * Used in Orders, Inquiries/Messages, and Products screens.
 * 
 * Usage:
 *   <FilterTabs
 *     tabs={[
 *       { key: 'all', label: 'All', count: 3 },
 *       { key: 'new', label: 'New', count: 1 },
 *     ]}
 *     activeKey={filter}
 *     onSelect={setFilter}
 *   />
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

export interface FilterTab {
  /** Unique key for this tab */
  key: string;
  /** Display label */
  label: string;
  /** Optional count to show beside label */
  count?: number;
}

interface FilterTabsProps {
  /** Array of tab items */
  tabs: FilterTab[];
  /** Currently active tab key */
  activeKey: string;
  /** Called when a tab is pressed */
  onSelect: (key: string) => void;
  /** Whether to show a checkmark on the active tab. Defaults to true. */
  showCheckmark?: boolean;
}

export default function FilterTabs({ tabs, activeKey, onSelect, showCheckmark = true }: FilterTabsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {tabs.map((tab) => {
        const isActive = activeKey === tab.key;
        return (
          <Pressable
            key={tab.key}
            style={[styles.pill, isActive && styles.pillActive]}
            onPress={() => onSelect(tab.key)}
          >
            {isActive && showCheckmark && (
              <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
            )}
            <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
              {tab.label}{tab.count !== undefined ? ` (${tab.count})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 2,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FCE3D6',
  },
  pillActive: {
    backgroundColor: Colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
