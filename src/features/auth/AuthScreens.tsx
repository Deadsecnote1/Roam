import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { authErrorCleared, login, register } from './authSlice';
import { loginSchema, registerSchema, type LoginValues, type RegisterValues } from './validation';
import {
  AppText,
  Brand,
  Button,
  Field,
  Icon,
  Notice,
  Screen,
  textStyles,
} from '../../shared/components/ui';
import { tokens, useTheme } from '../../shared/theme/theme';

function AuthFrame({
  children,
  registering = false,
}: {
  children: ReactNode;
  registering?: boolean;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 820;
  const { colors } = useTheme();
  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
            <ImageBackground
              source={require('../../../assets/destinations/hero.jpg')}
              imageStyle={{ width: '100%', height: '100%' }}
              style={{
                width: wide ? '48%' : '100%',
                minHeight: wide ? 760 : 230,
                justifyContent: 'space-between',
              }}
            >
              <LinearGradient
                colors={['rgba(13,31,23,0.35)', 'rgba(13,31,23,0.82)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ padding: wide ? 44 : 24 }}>
                <View style={styles.brandTag}>
                  <Icon name="navigation" color="#FFFFFF" size={23} />
                  <AppText style={styles.whiteBrand}>roam.</AppText>
                </View>
              </View>
              <View style={{ padding: wide ? 44 : 24, gap: tokens.space.md }}>
                <AppText style={[textStyles.eyebrow, { color: '#E2EEDC' }]}>
                  LESS SCROLLING. MORE EXPLORING.
                </AppText>
                <AppText
                  style={[
                    textStyles.display,
                    {
                      color: '#FFFFFF',
                      fontSize: wide ? tokens.type.heroWide : tokens.type.brand,
                      lineHeight: wide ? 57 : 35,
                    },
                  ]}
                >
                  A little curiosity.{'\n'}A whole world.
                </AppText>
                {wide ? (
                  <AppText style={{ color: '#E1EADF', maxWidth: 330 }}>
                    Find your next favourite place. Take your discoveries with you, wherever the
                    connection goes.
                  </AppText>
                ) : null}
              </View>
            </ImageBackground>
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                padding: wide ? 48 : 24,
                backgroundColor: colors.background,
              }}
            >
              <View style={{ width: '100%', maxWidth: 410, alignSelf: 'center', gap: 22 }}>
                {wide ? <Brand small /> : null}
                <View style={{ gap: tokens.space.sm }}>
                  <AppText style={textStyles.title}>
                    {registering ? 'Your next chapter starts here.' : 'Welcome, explorer.'}
                  </AppText>
                  <AppText muted>
                    {registering
                      ? 'Create your discovery profile.'
                      : 'Sign in and find a place that feels like you.'}
                  </AppText>
                </View>
                {children}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                  }}
                >
                  <Icon name="globe" size={14} color={colors.muted} />
                  <AppText muted style={{ fontSize: tokens.type.label }}>
                    A world of places. Ready to go offline.
                  </AppText>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

export function LoginScreen() {
  const dispatch = useAppDispatch();
  const { busy, error } = useAppSelector((state) => state.auth);
  const online = useAppSelector((state) => state.connectivity.online);
  const { colors } = useTheme();
  const { control, handleSubmit, setValue } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });
  useEffect(() => {
    dispatch(authErrorCleared());
  }, [dispatch]);
  return (
    <AuthFrame>
      {!online ? (
        <Notice tone="error">
          Connect to the internet to sign in for the first time. Previously signed-in sessions
          restore automatically on mobile.
        </Notice>
      ) : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      <View style={{ gap: tokens.space.lg }}>
        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Field
              label="Username"
              placeholder="Your username"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Field
              label="Password"
              placeholder="Your password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              autoComplete="current-password"
              error={fieldState.error?.message}
              onSubmitEditing={() => void handleSubmit((values) => dispatch(login(values)))()}
            />
          )}
        />
        <Button
          title="Let’s explore"
          icon="arrow-right"
          loading={busy}
          disabled={!online}
          onPress={() => void handleSubmit((values) => dispatch(login(values)))()}
        />
      </View>
      <View
        style={{
          backgroundColor: colors.accentSoft,
          borderRadius: 12,
          padding: tokens.space.lg,
          gap: 7,
        }}
      >
        <AppText style={{ fontWeight: '700', fontSize: tokens.type.helper }}>
          Just looking around?
        </AppText>
        <AppText muted style={{ fontSize: tokens.type.caption, lineHeight: 19 }}>
          Use the public demo account: emilys / emilyspass
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fill demo credentials"
          onPress={() => {
            setValue('username', 'emilys');
            setValue('password', 'emilyspass');
          }}
          style={{
            minHeight: tokens.touch,
            flexDirection: 'row',
            alignItems: 'center',
            gap: tokens.space.sm,
          }}
        >
          <AppText
            style={{ fontSize: tokens.type.helper, fontWeight: '700', color: colors.accent }}
          >
            Fill demo details
          </AppText>
          <Icon name="arrow-up-right" size={16} color={colors.accent} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push('/register')}
        style={{ minHeight: tokens.touch, justifyContent: 'center' }}
      >
        <AppText style={{ textAlign: 'center', fontSize: tokens.type.helper }}>
          New to Roam?{' '}
          <AppText
            style={{ fontWeight: '700', color: colors.accent, fontSize: tokens.type.helper }}
          >
            Create a profile
          </AppText>
        </AppText>
      </Pressable>
    </AuthFrame>
  );
}

export function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { busy, error } = useAppSelector((state) => state.auth);
  const online = useAppSelector((state) => state.connectivity.online);
  const [success, setSuccess] = useState(false);
  const { colors } = useTheme();
  const { control, handleSubmit, reset } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });
  useEffect(() => {
    dispatch(authErrorCleared());
  }, [dispatch]);
  const submit = async (values: RegisterValues) => {
    const result = await dispatch(register(values));
    if (register.fulfilled.match(result)) {
      reset();
      setSuccess(true);
    }
  };
  return (
    <AuthFrame registering>
      <Notice>
        Registration is a demo. The service simulates creating a profile; sign in afterward with an
        existing demo account.
      </Notice>
      {success ? (
        <Notice tone="success">
          Demo profile submitted successfully. Continue to sign in using emilys / emilyspass.
        </Notice>
      ) : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      <View style={{ gap: 14 }}>
        {(
          [
            ['firstName', 'First name', false],
            ['lastName', 'Last name', false],
            ['username', 'Username', false],
            ['email', 'Email', false],
            ['password', 'Password', true],
            ['confirmPassword', 'Confirm password', true],
          ] as const
        ).map(([name, label, secure]) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field: { onChange, onBlur, value }, fieldState }) => (
              <Field
                label={label}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry={secure}
                error={fieldState.error?.message}
                autoCapitalize={name.includes('Name') ? 'words' : 'none'}
                autoCorrect={false}
                keyboardType={name === 'email' ? 'email-address' : 'default'}
                autoComplete={secure ? 'new-password' : name === 'email' ? 'email' : 'off'}
              />
            )}
          />
        ))}
        <Button
          title="Create demo profile"
          loading={busy}
          disabled={!online}
          onPress={() => void handleSubmit(submit)()}
        />
        <Pressable
          accessibilityRole="link"
          onPress={() => router.replace('/login')}
          style={{ minHeight: tokens.touch, alignItems: 'center', justifyContent: 'center' }}
        >
          <AppText style={{ color: colors.accent, fontWeight: '700' }}>Back to sign in</AppText>
        </Pressable>
      </View>
    </AuthFrame>
  );
}
const styles = StyleSheet.create({
  brandTag: { flexDirection: 'row', gap: tokens.space.sm, alignItems: 'center' },
  whiteBrand: {
    color: '#FFFFFF',
    fontSize: tokens.type.brandLarge,
    fontWeight: '900',
    letterSpacing: -1,
    lineHeight: 40,
  },
});
