package TalentMatchAI.user.service;

import TalentMatchAI.common.exception.InvalidRequestException;
import TalentMatchAI.user.dto.RoleResponse;
import TalentMatchAI.user.entity.Role;
import TalentMatchAI.user.repository.RoleRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class RoleService {

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }


    // Retrieve all available system roles

    public List<RoleResponse> getAllRoles() {

        return roleRepository.findAllByOrderByNameAsc()
            .stream()
            .map(this::toResponse)
            .toList();
    }


    // Validate and retrieve requested roles

    public Set<Role> resolveRoles(
        Set<String> requestedRoles
    ) {

        if (requestedRoles == null
                || requestedRoles.isEmpty()) {

            throw new InvalidRequestException(
                "At least one role is required"
            );
        }

        Set<String> normalizedRoles = new HashSet<>();

        for (String roleName : requestedRoles) {

            if (roleName == null || roleName.isBlank()) {

                throw new InvalidRequestException(
                    "Role name must not be blank"
                );
            }

            normalizedRoles.add(
                roleName.strip()
                    .toUpperCase(Locale.ROOT)
            );
        }

        List<Role> existingRoles =
            roleRepository.findByNameIn(
                normalizedRoles
            );

        Set<String> foundRoleNames =
            existingRoles.stream()
                .map(Role::getName)
                .collect(Collectors.toSet());

        Set<String> missingRoles =
            new HashSet<>(normalizedRoles);

        missingRoles.removeAll(foundRoleNames);

        if (!missingRoles.isEmpty()) {

            throw new InvalidRequestException(
                "Invalid role names: " + missingRoles
            );
        }

        return new HashSet<>(existingRoles);
    }


    // Convert entity to response DTO

    private RoleResponse toResponse(Role role) {

        return new RoleResponse(
            role.getId(),
            role.getName(),
            role.getDescription()
        );
    }
}