package vn.edu.nguyendphong.backend.schedule;

import jakarta.persistence.*;
import vn.edu.nguyendphong.backend.doctor.Doctor;

import java.time.LocalDate;

@Entity
@Table(
        name = "schedules",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_schedule_doctor_date_shift",
                        columnNames = {"doctor_id", "date", "shift"}
                )
        }
)
public class Schedule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(name = "shift", nullable = false, length = 50)
    private Shift shift;

    public Schedule() {
    }

    public Schedule(Doctor doctor, LocalDate date, Shift shift) {
        this.doctor = doctor;
        this.date = date;
        this.shift = shift;
    }

    // Getter và Setter

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Doctor getDoctor() {
        return doctor;
    }

    public void setDoctor(Doctor doctor) {
        this.doctor = doctor;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public Shift getShift() {
        return shift;
    }

    public void setShift(Shift shift) {
        this.shift = shift;
    }
}
