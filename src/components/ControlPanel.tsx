import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/useTheme';
import { RoutePlace } from '../types/routing';

interface ControlPanelProps {
  quickDuration?: number;
  quickDistance?: number;
  safeDuration?: number;
  safeDistance?: number;
  selectedPlace?: RoutePlace | null;
  onClear: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  quickDuration,
  quickDistance,
  safeDuration,
  safeDistance,
  selectedPlace,
  onClear,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { colors } = useTheme();

  const formatTimeAndDistance = (seconds?: number, meters?: number) => {
    if (seconds === undefined || isNaN(seconds)) return '-- ' + t('controlPanel.metrics.minutes');
    const minutesText = Math.ceil(seconds / 60) + ' ' + t('controlPanel.metrics.minutes');
    if (meters === undefined || isNaN(meters) || meters === 0) return minutesText;

    let distanceText = '';
    if (meters >= 1000) {
      distanceText = `${(meters / 1000).toFixed(1)} ${t('controlPanel.metrics.kilometers')}`;
    } else {
      distanceText = `${Math.round(meters)} m`;
    }
    return `${minutesText} (${distanceText})`;
  };

  return (
    <View style={[styles.container, { bottom: Math.max(insets.bottom, 20), backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('controlPanel.title')}</Text>
        <TouchableOpacity
          onPress={onClear}
          hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
          style={[styles.closeBtn, { backgroundColor: colors.background }]}
        >
          <Ionicons name="close" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.statsBox, { backgroundColor: colors.background }]}>
        <View style={styles.routeRow}>
          <View style={styles.labelCol}>
            <View style={[styles.bullet, { backgroundColor: '#F59E0B' }]} />
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('controlPanel.quickRoute')}</Text>
          </View>
          <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{formatTimeAndDistance(quickDuration, quickDistance)}</Text>
        </View>

        <View style={styles.routeRow}>
          <View style={styles.labelCol}>
            <View style={[styles.bullet, { backgroundColor: '#10B981' }]} />
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{t('controlPanel.safeRoute')}</Text>
          </View>
          <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{formatTimeAndDistance(safeDuration, safeDistance)}</Text>
        </View>


      </View>

      {selectedPlace && (
        <View style={[styles.statsBox, styles.businessBox, { backgroundColor: colors.background }]}>
          <View style={styles.businessHeader}>
            <Text style={[styles.bizName, { color: colors.textPrimary }]}>{selectedPlace.name || 'Unnamed Place'}</Text>
            <Text style={[styles.bizType, { color: colors.textSecondary }]}>
              {selectedPlace.type ? (selectedPlace.type.charAt(0).toUpperCase() + selectedPlace.type.slice(1)) : 'Business'}
            </Text>
          </View>

          <View style={[styles.routeRow, styles.businessBorder, { borderTopColor: colors.divider || '#f2f2f7' }]}>
            <View style={styles.labelCol}>
              <View style={[styles.bullet, { backgroundColor: '#10B981' }]} />
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>Has electricity</Text>
            </View>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>Yes</Text>
          </View>

          <View style={styles.routeRow}>
            <View style={styles.labelCol}>
              <View style={[styles.bullet, { backgroundColor: '#10B981' }]} />
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>Has Wi-Fi</Text>
            </View>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>Yes</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
  },
  routeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  labelCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  lampsBorder: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  businessBox: {
    marginTop: 12,
  },
  businessHeader: {
    marginBottom: 8,
  },
  bizName: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  bizType: {
    fontSize: 12,
    fontWeight: '600',
  },
  businessBorder: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
  },
});
