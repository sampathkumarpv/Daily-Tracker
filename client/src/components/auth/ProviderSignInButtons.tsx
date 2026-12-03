import type { SignInOption } from '../../api/auth';
import { authStyles } from './authStyles';

interface ProviderSignInButtonsProps {
  providers: SignInOption[];
  /** Text shown above the buttons, e.g. "Continue with". Defaults to the plain provider label. */
  prefix?: string;
}

/**
 * One button per enabled provider. Each is a plain link: sign-in starts with a full page
 * navigation to the server, which redirects to the provider. Renders nothing when none are enabled,
 * so the screen works the same whether or not a provider is configured.
 */
export function ProviderSignInButtons({ providers, prefix = 'Sign in with' }: ProviderSignInButtonsProps) {
  if (providers.length === 0) return null;

  return (
    <div name="provider-sign-in-buttons" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {providers.map((provider) => (
        <a
          key={provider.id}
          name={`provider-button-${provider.id}`}
          href={provider.startUrl}
          style={authStyles.providerButton}
        >
          {prefix} {provider.label}
        </a>
      ))}
    </div>
  );
}
