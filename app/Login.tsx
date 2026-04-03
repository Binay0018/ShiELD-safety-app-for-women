import { Redirect } from 'expo-router';

/** Login removed — send users to the main app. */
export default function LoginRoute() {
  return <Redirect href="/(tabs)" />;
}
