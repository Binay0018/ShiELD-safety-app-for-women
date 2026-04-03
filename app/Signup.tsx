import { Redirect } from 'expo-router';

/** Sign-up removed — send users to the main app. */
export default function SignupRoute() {
  return <Redirect href="/(tabs)" />;
}
