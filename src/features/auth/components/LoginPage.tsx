import { useState, useEffect } from 'react';
import {
  Paper,
  TextInput,
  PasswordInput,
  Button,
  Title,
  Text,
  Stack,
  Center,
  Box,
  Alert,
  Divider,
  Group,
} from '@mantine/core';
import { IconMail, IconLock, IconAlertCircle, IconDroplet, IconBrandGoogle } from '@tabler/icons-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { isDemoMode } from '../../../lib/supabase';

export function LoginPage() {
  const { login, loginWithGoogle, isLoading, oauthError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Show OAuth error if present
  useEffect(() => {
    if (oauthError) {
      setError(oauthError);
    }
  }, [oauthError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    const success = await login(email, password);
    if (!success) {
      setError('Invalid email or password');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle();
      // Redirect happens automatically after Google OAuth
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google login failed');
      setIsGoogleLoading(false);
    }
  };

  return (
    <Box
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1b1e 0%, #25262b 100%)',
      }}
    >
      <Paper
        shadow="xl"
        p="xl"
        radius="md"
        style={{
          width: '100%',
          maxWidth: 420,
          margin: '1rem',
        }}
      >
        <Stack gap="lg">
          {/* Logo and Title */}
          <Center>
            <Stack gap="xs" align="center">
              <Box
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #228be6 0%, #15aabf 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconDroplet size={36} color="white" />
              </Box>
              <Title order={2} ta="center">
                VivantWater2
              </Title>
              <Text size="sm" c="dimmed" ta="center">
                Supplier & Asset Management System
              </Text>
            </Stack>
          </Center>

          {/* Error Alert */}
          {error && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              title="Login Failed"
              color="red"
              variant="light"
              withCloseButton
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          )}

          {/* Google Sign-In (Production only) */}
          {!isDemoMode && (
            <>
              <Button
                fullWidth
                size="md"
                variant="default"
                leftSection={<IconBrandGoogle size={18} />}
                onClick={handleGoogleLogin}
                loading={isGoogleLoading}
              >
                Sign in with Google
              </Button>
              <Text size="xs" c="dimmed" ta="center">
                Only @vivant.com.ph emails are allowed
              </Text>
              <Divider label="or sign in with password" labelPosition="center" />
            </>
          )}

          {isDemoMode && <Divider />}

          {/* Password Login Form */}
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Email"
                placeholder="your@email.com"
                leftSection={<IconMail size={16} />}
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                required
                autoComplete="email"
              />

              <PasswordInput
                label="Password"
                placeholder="Your password"
                leftSection={<IconLock size={16} />}
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                required
                autoComplete="current-password"
              />

              <Button
                type="submit"
                fullWidth
                loading={isLoading}
                mt="md"
                size="md"
              >
                Sign In
              </Button>
            </Stack>
          </form>

          {/* Demo Credentials (Demo mode only) */}
          {isDemoMode && (
            <>
              <Divider label="Demo Credentials" labelPosition="center" />
              <Stack gap="xs">
                <Group justify="space-between" wrap="nowrap">
                  <Text size="xs" c="dimmed">Admin:</Text>
                  <Text size="xs" ff="monospace">admin@vivant.com / admin123</Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                  <Text size="xs" c="dimmed">Viewer:</Text>
                  <Text size="xs" ff="monospace">viewer@vivant.com / viewer123</Text>
                </Group>
              </Stack>
            </>
          )}

          {/* Footer */}
          <Text size="xs" c="dimmed" ta="center">
            Vivant Corporation - Water Treatment Solutions
          </Text>
        </Stack>
      </Paper>
    </Box>
  );
}
