package TalentMatchAI.user.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "roles", schema = "talentmatch")
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(
        name = "name",
        nullable = false,
        unique = true,
        length = 50
    )
    private String name;

    @Column(
        name = "description",
        columnDefinition = "TEXT"
    )
    private String description;

    protected Role() {
    }

    public Role(String name, String description) {
        this.name = name;
        this.description = description;
    }

    // Getters

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    // Setters

    public void setDescription(String description) {
        this.description = description;
    }
}