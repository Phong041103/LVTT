package vn.edu.nguyendphong.backend.payment;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    // Tìm thanh toán theo mã đơn
    Optional<Payment> findByOrderCode(String orderCode);

    // Tìm theo mã giao dịch
    Optional<Payment> findByTransactionCode(
            String transactionCode
    );

    // Lấy danh sách thanh toán của một lịch hẹn
    List<Payment> findByAppointment_Id(Integer appointmentId);

    // Lấy thanh toán theo trạng thái
    List<Payment> findByStatus(String status);

    // Kiểm tra mã đơn đã tồn tại
    boolean existsByOrderCode(String orderCode);

    long countByStatus(String status);

    @Query("""
                SELECT COALESCE(SUM(p.amount), 0)
                FROM Payment p
                WHERE LOWER(p.status) = LOWER(:status)
            """)
    BigDecimal sumAmountByStatus(
            @Param("status") String status
    );

    // Tìm các khoản thanh toán chờ quá thời hạn
    List<Payment> findByStatusAndCreatedAtBefore(
            String status,
            LocalDateTime createdAt
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
                SELECT p
                FROM Payment p
                WHERE p.orderCode = :orderCode
            """)
    Optional<Payment> findByOrderCodeForUpdate(
            @Param("orderCode") String orderCode
    );

    @Query("""
    SELECT p FROM Payment p
    JOIN p.appointment a
    JOIN a.information i
    JOIN i.user u
    WHERE p.orderCode = :orderCode
    AND LOWER(u.email) = LOWER(:email)
""")
    Optional<Payment> findOwnedPaymentByOrderCode(
            @Param("orderCode") String orderCode,
            @Param("email") String email
    );

    // Đếm thanh toán theo trạng thái và thời gian thanh toán
    @Query("""
    SELECT COUNT(p)
    FROM Payment p
    WHERE LOWER(p.status) = LOWER(:status)
      AND p.paidAt >= :startDate
      AND p.paidAt < :endDate
""")
    long countByStatusAndPaidAtRange(
            @Param("status") String status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Tính doanh thu theo trạng thái và thời gian thanh toán
    @Query("""
    SELECT COALESCE(SUM(p.amount), 0)
    FROM Payment p
    WHERE LOWER(p.status) = LOWER(:status)
      AND p.paidAt >= :startDate
      AND p.paidAt < :endDate
""")
    BigDecimal sumAmountByStatusAndPaidAtRange(
            @Param("status") String status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}
