package com.suvadi.auth.service;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.oauth.OAuthIdentity;
import com.suvadi.auth.repository.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Decides whether a provider sign-in belongs to the owner. Rules, in order:
 *  1. No owner yet: the verified identity becomes the owner (first-run setup).
 *  2. The provider id is already linked to the owner: it must match.
 *  3. Not linked yet: the email must match the owner's email, and that provider is linked now.
 * Anything else is refused, so a valid Zoho login for someone else's account cannot get in.
 */
@Service
@Transactional
public class OAuthAccountService {

    private final AppUserRepository userRepository;

    public OAuthAccountService(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AppUser resolveOwner(OAuthIdentity identity) {
        if (identity.email() == null || identity.subject() == null) {
            throw new AuthException(HttpStatus.FORBIDDEN, "PROVIDER_PROFILE_INCOMPLETE",
                    "Zoho did not share an email address for this account.");
        }

        if (userRepository.count() == 0) {
            return userRepository.save(AppUser.createFromProvider(
                    identity.email(), identity.displayName(), identity.provider(), identity.subject()));
        }

        AppUser owner = userRepository.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new AuthException(HttpStatus.FORBIDDEN, "NOT_OWNER",
                        "This account is not the owner of this Suvadi."));

        String linkedSubject = owner.subjectFor(identity.provider());
        if (linkedSubject != null) {
            if (linkedSubject.equals(identity.subject())) {
                return owner;
            }
            throw new AuthException(HttpStatus.FORBIDDEN, "ACCOUNT_MISMATCH",
                    "That Zoho account is not linked to this Suvadi owner.");
        }

        if (owner.getEmail().equalsIgnoreCase(identity.email())) {
            owner.linkSubject(identity.provider(), identity.subject());
            return userRepository.save(owner);
        }
        throw new AuthException(HttpStatus.FORBIDDEN, "NOT_OWNER",
                "This account is not the owner of this Suvadi.");
    }
}
