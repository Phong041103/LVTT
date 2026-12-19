package vn.edu.nguyendphong.backend.user;


import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "`user`")
public class AppUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 50)
    private String role;

    @Column(nullable = false, length = 50)
    private String status = "active";

    @Column(name = "google_sub", unique = true, length = 255)
    private String googleSub;


    // Constructor mặc định
    public AppUser() {
    }

    // Constructor có tham số
    public AppUser(String email, String password,
                   String role, String status) {
        this.email = email;
        this.password = password;
        this.role = role;
        this.status = status;
    }

    // Getter và Setter

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getGoogleSub() {
        return googleSub;
    }

    public void setGoogleSub(String googleSub) {
        this.googleSub = googleSub;
    }

}
