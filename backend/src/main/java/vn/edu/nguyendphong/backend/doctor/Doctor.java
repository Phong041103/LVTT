package vn.edu.nguyendphong.backend.doctor;

import jakarta.persistence.*;
import vn.edu.nguyendphong.backend.specialty.Specialty;
import vn.edu.nguyendphong.backend.user.AppUser;

import java.math.BigDecimal;

@Entity
@Table(name = "doctor")
public class Doctor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "user_id",
            nullable = false,
            unique = true
    )
    private AppUser user;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(
            name = "specialty_id",
            nullable = true
    )
    private Specialty specialty;

    @Column(name = "degree", length = 255)
    private String degree;

    @Column(name = "experience_years", nullable = false)
    private Integer experienceYears = 0;

    @Column(name = "fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal fee = BigDecimal.ZERO;

    @Column(name = "introduction", columnDefinition = "TEXT")
    private String introduction;


    // Constructor mặc định
    public Doctor() {
    }

    // Constructor có tham số
    public Doctor(
            AppUser user,
            Specialty specialty,
            String degree,
            Integer experienceYears,
            BigDecimal fee
    ) {
        this.user = user;
        this.specialty = specialty;
        this.degree = degree;
        this.experienceYears = experienceYears == null ? 0 : experienceYears;
        this.fee = fee == null ? BigDecimal.ZERO : fee;
    }

    // Getter và Setter

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public AppUser getUser() {
        return user;
    }

    public void setUser(AppUser user) {
        this.user = user;
    }

    public Specialty getSpecialty() {
        return specialty;
    }

    public void setSpecialty(Specialty specialty) {
        this.specialty = specialty;
    }

    public String getDegree() {
        return degree;
    }

    public void setDegree(String degree) {
        this.degree = degree;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }

    public BigDecimal getFee() {
        return fee;
    }

    public void setFee(BigDecimal fee) {
        this.fee = fee;
    }

    public String getIntroduction() {
        return introduction;
    }

    public void setIntroduction(String introduction) {
        this.introduction = introduction;
    }
}
