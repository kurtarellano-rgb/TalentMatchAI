package TalentMatchAI.user.repository;

import TalentMatchAI.user.entity.User;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository
        extends JpaRepository<User, UUID> {

    // Authentication

    @EntityGraph(attributePaths = {"roles"})
    Optional<User> findByEmailIgnoreCase(String email);


    // Duplicate email validation

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(
        String email,
        UUID id
    );


    // General user management

    List<User> findAllByOrderByLastNameAscFirstNameAsc();

    List<User> findByActiveTrueOrderByLastNameAscFirstNameAsc();


    // Business unit filtering

    List<User>
        findByBusinessUnit_IdOrderByLastNameAscFirstNameAsc(
            UUID businessUnitId
        );

    List<User>
        findByBusinessUnit_IdAndActiveTrueOrderByLastNameAscFirstNameAsc(
            UUID businessUnitId
        );


    // Role-based filtering

    List<User>
        findDistinctByRoles_NameAndActiveTrueOrderByLastNameAscFirstNameAsc(
            String roleName
        );


    // Employee directory search

    @Query("""
        SELECT u
        FROM User u
        WHERE u.active = true
        AND (
            LOWER(u.firstName)
                LIKE LOWER(CONCAT('%', :keyword, '%'))

            OR LOWER(u.lastName)
                LIKE LOWER(CONCAT('%', :keyword, '%'))

            OR LOWER(CONCAT(
                CONCAT(u.firstName, ' '),
                u.lastName
            ))
                LIKE LOWER(CONCAT('%', :keyword, '%'))

            OR LOWER(u.position)
                LIKE LOWER(CONCAT('%', :keyword, '%'))
        )
        ORDER BY u.lastName ASC, u.firstName ASC
        """)
    List<User> searchActiveUsers(
        @Param("keyword") String keyword
    );


    // Retrieve a user with assigned roles and business unit

    @EntityGraph(attributePaths = {
        "roles",
        "businessUnit"
    })
    @Query("""
        SELECT u
        FROM User u
        WHERE u.id = :id
        """)
    Optional<User> findByIdWithDetails(
        @Param("id") UUID id
    );

    long countDistinctByRoles_NameAndActiveTrue(
    String roleName
    );
}