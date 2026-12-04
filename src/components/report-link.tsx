import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ReportLinkProps = {
  target: 'business' | 'product' | 'review' | 'profile';
  id: string;
  name?: string;
  label?: string;
};

// Enlace discreto para denunciar contenido (exigido por Google Play).
export function ReportLink({ target, id, name, label = 'Denunciar' }: ReportLinkProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push({ pathname: '/denunciar', params: { target, id, name: name ?? '' } })}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
      <Icon sf="flag" md="flag" size={16} color={theme.textSecondary} />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    alignSelf: 'center',
    paddingVertical: Spacing.two,
  },
});
