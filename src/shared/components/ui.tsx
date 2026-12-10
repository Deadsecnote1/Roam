import Feather from '@expo/vector-icons/Feather';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { useTheme, tokens } from '../theme/theme';

export type IconName = ComponentProps<typeof Feather>['name'];
export function AppText({
  children,
  style,
  muted = false,
  ...props
}: ComponentProps<typeof Text> & { muted?: boolean }) {
  const { colors } = useTheme();
  return (
    <Text
      {...props}
      style={[
        { fontSize: tokens.type.body, lineHeight: 23, color: muted ? colors.muted : colors.text },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Icon({
  name,
  size = 20,
  color,
}: {
  name: IconName;
  size?: number;
  color?: ComponentProps<typeof Feather>['color'];
}) {
  const { colors } = useTheme();
  return <Feather name={name} size={size} color={color ?? colors.text} />;
}
export function IconButton({
  icon,
  label,
  onPress,
  selected = false,
  style,
  disabled = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed || disabled ? 0.6 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} color={selected ? colors.accent : colors.text} />
    </Pressable>
  );
}
export function Button({
  title,
  onPress,
  icon,
  loading,
  disabled,
  secondary = false,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: secondary ? colors.surface : colors.text,
          borderColor: secondary ? colors.border : colors.text,
          opacity: pressed || disabled ? 0.6 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? colors.text : colors.surface} />
      ) : icon ? (
        <Icon name={icon} color={secondary ? colors.text : colors.surface} size={18} />
      ) : null}
      <AppText style={{ color: secondary ? colors.text : colors.surface, fontWeight: '700' }}>
        {title}
      </AppText>
    </Pressable>
  );
}
export function Field({
  label,
  error,
  secureTextEntry,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <AppText style={{ fontWeight: '600', fontSize: tokens.type.helper }}>{label}</AppText>
      <View
        style={[
          styles.inputRow,
          { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border },
        ]}
      >
        <TextInput
          {...props}
          accessibilityLabel={label}
          secureTextEntry={secureTextEntry && !visible}
          placeholderTextColor={colors.muted}
          style={[styles.input, { color: colors.text }]}
        />
        {secureTextEntry ? (
          <IconButton
            icon={visible ? 'eye-off' : 'eye'}
            label={visible ? 'Hide password' : 'Show password'}
            onPress={() => setVisible(!visible)}
            style={{ borderWidth: 0 }}
          />
        ) : null}
      </View>
      {error ? (
        <AppText
          accessibilityRole="alert"
          style={{ color: colors.danger, fontSize: tokens.type.caption }}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
export function Notice({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'error' | 'success';
}) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      style={[
        styles.notice,
        {
          backgroundColor:
            tone === 'success'
              ? colors.greenSoft
              : tone === 'error'
                ? colors.warningSoft
                : colors.soft,
        },
      ]}
    >
      <Icon
        name={tone === 'success' ? 'check-circle' : tone === 'error' ? 'alert-circle' : 'info'}
        color={tone === 'success' ? colors.green : colors.muted}
        size={18}
      />
      <AppText style={{ flex: 1, fontSize: tokens.type.helper, lineHeight: 20 }}>
        {children}
      </AppText>
    </View>
  );
}
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}>
        <Icon name={icon} size={30} color={colors.accent} />
      </View>
      <AppText style={styles.title}>{title}</AppText>
      <AppText muted style={{ textAlign: 'center', maxWidth: 340 }}>
        {description}
      </AppText>
      {action}
    </View>
  );
}
export function Screen({
  children,
  insetTop = true,
  insetBottom = true,
}: {
  children: ReactNode;
  insetTop?: boolean;
  insetBottom?: boolean;
}) {
  const { colors } = useTheme();
  const edges: Edge[] = ['left', 'right'];
  if (insetTop) edges.push('top');
  if (insetBottom) edges.push('bottom');
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.background }}>
      {children}
    </SafeAreaView>
  );
}
export function Brand({ small = false }: { small?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <View
        style={{
          width: small ? 30 : 36,
          height: small ? 30 : 36,
          borderRadius: tokens.radius.sm,
          backgroundColor: colors.accentFill,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="navigation" size={small ? 18 : 22} color="#FFFFFF" />
      </View>
      <AppText
        style={{
          fontSize: small ? tokens.type.brandSmall : tokens.type.brand,
          fontWeight: '900',
          lineHeight: 38,
          letterSpacing: -1.5,
        }}
      >
        roam<AppText style={{ color: colors.accentFill, fontSize: tokens.type.brand }}>.</AppText>
      </AppText>
    </View>
  );
}
export const textStyles = StyleSheet.create({
  display: {
    fontSize: tokens.type.display,
    lineHeight: 43,
    letterSpacing: -1.5,
    fontWeight: '800',
  } as TextStyle,
  title: {
    fontSize: tokens.type.title,
    lineHeight: 33,
    letterSpacing: -0.6,
    fontWeight: '700',
  } as TextStyle,
  eyebrow: { fontSize: tokens.type.label, letterSpacing: 1.8, fontWeight: '700' } as TextStyle,
});
const styles = StyleSheet.create({
  button: {
    minHeight: tokens.touch + 4,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: tokens.space.md,
  },
  iconButton: {
    width: tokens.touch,
    minHeight: tokens.touch,
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    minHeight: tokens.touch + 6,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: tokens.type.body,
    flex: 1,
    minWidth: 0,
  },
  notice: {
    padding: 14,
    flexDirection: 'row',
    gap: 10,
    borderRadius: tokens.radius.sm,
    alignItems: 'flex-start',
  },
  empty: { padding: 30, paddingVertical: 42, gap: 14, alignItems: 'center' },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: tokens.radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: tokens.type.cardTitle, fontWeight: '700', textAlign: 'center' },
});
