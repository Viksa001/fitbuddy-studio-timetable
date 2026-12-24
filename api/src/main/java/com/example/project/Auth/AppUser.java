package com.example.project.Auth;

import com.example.project.Entity.Instructor;
import jakarta.persistence.*;

// A login account. The table is not called "user" because that is a reserved word in Postgres.
@Entity
@Table(name = "app_user")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    // BCrypt hash, never the plain password
    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // only for instructor accounts: which instructor this is
    @ManyToOne
    @JoinColumn(name = "instructor_id")
    private Instructor instructor;

    public AppUser() {
    }

    public AppUser(String username, String passwordHash, Role role, Instructor instructor) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
        this.instructor = instructor;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
    public Instructor getInstructor() { return instructor; }
}
