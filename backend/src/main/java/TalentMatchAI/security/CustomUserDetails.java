package TalentMatchAI.security;

import TalentMatchAI.user.entity.User;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.io.Serial;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public class CustomUserDetails
        implements UserDetails, CredentialsContainer {

    @Serial
    private static final long serialVersionUID = 1L;

    private final UUID userId;

    private final String email;

    private String passwordHash;

    private final boolean active;

    private final List<GrantedAuthority> authorities;


    public CustomUserDetails(User user) {

        this.userId = user.getId();

        this.email = user.getEmail();

        this.passwordHash = user.getPasswordHash();

        this.active = user.isActive();

        this.authorities = user.getRoles()
            .stream()
            .map(role ->
                (GrantedAuthority)
                    new SimpleGrantedAuthority(
                        "ROLE_" + role.getName()
                    )
            )
            .toList();
    }


    public UUID getUserId() {

        return userId;
    }


    @Override
    public Collection<? extends GrantedAuthority>
            getAuthorities() {

        return authorities;
    }


    @Override
    public String getPassword() {

        return passwordHash;
    }


    @Override
    public String getUsername() {

        return email;
    }


    @Override
    public boolean isAccountNonExpired() {

        return true;
    }


    @Override
    public boolean isAccountNonLocked() {

        return true;
    }


    @Override
    public boolean isCredentialsNonExpired() {

        return true;
    }


    @Override
    public boolean isEnabled() {

        return active;
    }


    @Override
    public void eraseCredentials() {

        this.passwordHash = null;
    }
}