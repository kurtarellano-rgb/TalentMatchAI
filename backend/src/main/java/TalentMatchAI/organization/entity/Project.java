package TalentMatchAI.organization.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "projects",
    schema = "talentmatch",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_projects_business_unit_name",
            columnNames = {
                "business_unit_id",
                "name"
            }
        )
    }
)
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(
        fetch = FetchType.LAZY,
        optional = false
    )
    @JoinColumn(
        name = "business_unit_id",
        nullable = false
    )
    private BusinessUnit businessUnit;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(
        name = "created_at",
        nullable = false,
        updatable = false
    )
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    // Required by JPA
    protected Project() {
    }

    // Constructor for creating projects
    public Project(
            BusinessUnit businessUnit,
            String name,
            String description) {

        this.businessUnit = businessUnit;
        this.name = name;
        this.description = description;
    }

    // Lifecycle callbacks
    @PrePersist
    private void onCreate() {

        Instant now = Instant.now();

        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    private void onUpdate() {

        this.updatedAt = Instant.now();
    }

    // Getters
    public UUID getId() {
        return id;
    }

    public BusinessUnit getBusinessUnit() {
        return businessUnit;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    // Setters
    public void setBusinessUnit(
            BusinessUnit businessUnit) {

        this.businessUnit = businessUnit;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}