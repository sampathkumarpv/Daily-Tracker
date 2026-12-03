package com.suvadi.auth.web.dto;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.oauth.IdentityProvider;
import com.suvadi.auth.oauth.SignInOption;

import java.util.List;

/** Request and response shapes for the auth endpoints. */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record SetupRequest(String email, String password, String displayName) {
    }

    public record LoginRequest(String email, String password) {
    }

    /** Public: tells the login screen whether to show first-time setup and which providers to offer. */
    public record StatusResponse(boolean setupRequired, List<SignInOption> providers) {
    }

    public record UserResponse(Long id, String email, String displayName) {

        public static UserResponse from(AppUser user) {
            return new UserResponse(user.getId(), user.getEmail(), user.getDisplayName());
        }
    }

    /** Whether one sign-in method is linked to the owner account. */
    public record ProviderStatus(String id, String label, boolean linked) {
    }

    /** Read-only view of the owner's account, for the profile page. */
    public record ProfileResponse(Long id, String email, String displayName, Long createdAt,
                                  boolean hasPassword, List<ProviderStatus> providers) {

        public static ProfileResponse from(AppUser user, List<IdentityProvider> enabledProviders) {
            List<ProviderStatus> statuses = enabledProviders.stream()
                    .map(p -> new ProviderStatus(p.id(), p.label(), user.subjectFor(p.type()) != null))
                    .toList();
            return new ProfileResponse(user.getId(), user.getEmail(), user.getDisplayName(),
                    user.getCreatedAt(), user.hasPassword(), statuses);
        }
    }
}
