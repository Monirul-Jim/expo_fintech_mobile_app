import { Stack } from 'expo-router';

export default function BankAccountsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="link" />
    </Stack>
  );
}
