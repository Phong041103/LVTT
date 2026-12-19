package vn.edu.nguyendphong.backend.schedule;

import jakarta.persistence.*;

import java.time.LocalTime;

@Entity
@Table(
        name = "time_slots",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_time_slot_schedule_time",
                        columnNames = {"schedule_id", "start", "end"}
                )
        }
)
public class TimeSlot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Liên kết với lịch làm việc
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "schedule_id", nullable = false)
    private Schedule schedule;

    // Giờ bắt đầu
    @Column(name = "start", nullable = false)
    private LocalTime startTime;

    // Giờ kết thúc
    @Column(name = "end", nullable = false)
    private LocalTime endTime;

    // Trạng thái khung giờ
    @Column(name = "status", nullable = false, length = 50)
    private String status = "available";

    // Constructor mặc định
    public TimeSlot() {
    }

    // Constructor có tham số
    public TimeSlot(
            Schedule schedule,
            LocalTime startTime,
            LocalTime endTime
    ) {
        this.schedule = schedule;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = "available";
    }

    // Kiểm tra trước khi thêm dữ liệu
    @PrePersist
    protected void onCreate() {
        if (status == null) {
            status = "available";
        }
    }

    // Getter và Setter

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Schedule getSchedule() {
        return schedule;
    }

    public void setSchedule(Schedule schedule) {
        this.schedule = schedule;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalTime endTime) {
        this.endTime = endTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}

