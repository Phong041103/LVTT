package vn.edu.nguyendphong.backend.appointment;

import jakarta.persistence.*;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.schedule.TimeSlot;

@Entity
@Table(name = "appointments")
public class Appointment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(
            name = "booking_code",
            nullable = false,
            unique = true,
            length = 50
    )
    private String bookingCode;

    // Liên kết hồ sơ bệnh nhân
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "information_id", nullable = false)
    private Information information;

    // Liên kết khung giờ khám
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "slot_id", nullable = false)
    private TimeSlot timeSlot;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "status", nullable = false, length = 50)
    private String status = "pending";

    public Appointment() {
    }

    public Appointment(
            String bookingCode,
            Information information,
            TimeSlot timeSlot,
            String reason
    ) {
        this.bookingCode = bookingCode;
        this.information = information;
        this.timeSlot = timeSlot;
        this.reason = reason;
        this.status = "pending";
    }

    @PrePersist
    protected void onCreate() {
        if (status == null) {
            status = "pending";
        }
    }

    // Getter và Setter

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getBookingCode() {
        return bookingCode;
    }

    public void setBookingCode(String bookingCode) {
        this.bookingCode = bookingCode;
    }

    public Information getInformation() {
        return information;
    }

    public void setInformation(Information information) {
        this.information = information;
    }

    public TimeSlot getTimeSlot() {
        return timeSlot;
    }

    public void setTimeSlot(TimeSlot timeSlot) {
        this.timeSlot = timeSlot;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
