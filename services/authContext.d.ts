import type { ReactNode } from 'react';

/** No login — only permission onboarding + loading gate. */
export type AppBootstrapValue = {
  isLoading: boolean;
  isPermissionScreenDone: boolean;
  markPermissionScreenDone: () => Promise<void>;
};

export function AuthProvider(props: { children: ReactNode }): React.JSX.Element;
export function useAuth(): AppBootstrapValue;
