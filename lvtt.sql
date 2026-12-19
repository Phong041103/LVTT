-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: lvtt
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_code` varchar(50) NOT NULL,
  `information_id` int NOT NULL,
  `slot_id` int NOT NULL,
  `reason` text,
  `status` varchar(50) NOT NULL DEFAULT 'pending',
  `active_slot_id` int GENERATED ALWAYS AS ((case when (`status` in (_utf8mb4'cancelled',_utf8mb4'rejected')) then NULL else `slot_id` end)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_appointments_booking_code` (`booking_code`),
  UNIQUE KEY `uq_appointments_active_slot` (`active_slot_id`),
  KEY `idx_appointments_information` (`information_id`),
  KEY `idx_appointments_slot` (`slot_id`),
  KEY `idx_appointments_status` (`status`),
  CONSTRAINT `fk_appointments_information` FOREIGN KEY (`information_id`) REFERENCES `information` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_appointments_slot` FOREIGN KEY (`slot_id`) REFERENCES `time_slots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` (`id`, `booking_code`, `information_id`, `slot_id`, `reason`, `status`) VALUES (1,'LVTT-287755725A82',32,8,'','completed');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctor`
--

DROP TABLE IF EXISTS `doctor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctor` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `specialty_id` int DEFAULT NULL,
  `degree` varchar(255) DEFAULT NULL,
  `experience_years` int NOT NULL DEFAULT '0',
  `fee` decimal(12,2) NOT NULL DEFAULT '0.00',
  `introduction` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_doctor_user` (`user_id`),
  KEY `idx_doctor_specialty` (`specialty_id`),
  CONSTRAINT `fk_doctor_specialty` FOREIGN KEY (`specialty_id`) REFERENCES `specialty` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_doctor_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_doctor_experience` CHECK ((`experience_years` >= 0)),
  CONSTRAINT `chk_doctor_fee` CHECK ((`fee` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctor`
--

LOCK TABLES `doctor` WRITE;
/*!40000 ALTER TABLE `doctor` DISABLE KEYS */;
INSERT INTO `doctor` VALUES (1,2,1,'Tiến sĩ',15,350000.00,'Bác sĩ chuyên khoa Tim mạch với hơn 15 năm kinh nghiệm trong khám và điều trị các bệnh lý tim mạch, tăng huyết áp và rối loạn tuần hoàn.'),(2,3,1,'Tiến sĩ',18,300000.00,'Bác sĩ chuyên khoa Tim mạch, có nhiều năm kinh nghiệm trong chẩn đoán và điều trị bệnh tim mạch.'),(3,4,9,'Thạc sĩ',13,250000.00,'Bác sĩ chuyên khoa Thần kinh, chuyên khám và điều trị các bệnh lý liên quan đến hệ thần kinh.'),(4,5,3,'Bác sĩ CKII',15,250000.00,'Bác sĩ Nhi khoa, có kinh nghiệm chăm sóc sức khỏe trẻ em và tư vấn dinh dưỡng.'),(5,6,2,'Thạc sĩ',10,200000.00,'Bác sĩ chuyên khoa Da liễu, điều trị các bệnh lý về da và tư vấn chăm sóc da.'),(6,7,6,'Tiến sĩ',20,300000.00,'Bác sĩ Tai Mũi Họng, có kinh nghiệm trong khám và điều trị các bệnh lý tai, mũi, họng.'),(7,8,10,'Thạc sĩ',11,220000.00,'Bác sĩ Răng Hàm Mặt, chuyên tư vấn và điều trị các bệnh lý răng miệng.'),(8,9,4,'Bác sĩ CKII',17,250000.00,'Bác sĩ Nội tổng quát, có kinh nghiệm khám sức khỏe tổng quát và điều trị bệnh nội khoa.'),(9,10,7,'Tiến sĩ',16,300000.00,'Bác sĩ Sản phụ khoa, chuyên chăm sóc sức khỏe phụ nữ và tư vấn sức khỏe sinh sản.'),(10,11,11,'Thạc sĩ',12,220000.00,'Bác sĩ chuyên khoa Mắt, khám và điều trị các bệnh lý về thị lực.'),(11,12,8,'Bác sĩ CKII',14,250000.00,'Bác sĩ Cơ xương khớp, chuyên khám và điều trị các bệnh lý xương khớp.'),(12,13,1,'Tiến sĩ',16,350000.00,'Bác sĩ chuyên khoa Tim mạch, chuyên điều trị bệnh mạch vành, tăng huyết áp và các bệnh lý tim mạch.'),(13,14,9,'Thạc sĩ',12,280000.00,'Bác sĩ chuyên khoa Thần kinh, có kinh nghiệm trong khám và điều trị đau đầu, rối loạn tiền đình.'),(14,15,3,'Bác sĩ CKII',14,300000.00,'Bác sĩ Nhi khoa, chuyên khám sức khỏe định kỳ, theo dõi phát triển và điều trị bệnh thường gặp ở trẻ em.'),(15,16,2,'Thạc sĩ',9,220000.00,'Bác sĩ Da liễu, chuyên tư vấn và điều trị các vấn đề về mụn, viêm da và dị ứng da.'),(16,17,6,'Tiến sĩ',19,350000.00,'Bác sĩ Tai Mũi Họng, chuyên khám và điều trị viêm xoang, viêm họng và các bệnh lý đường hô hấp trên.'),(17,18,10,'Thạc sĩ',8,230000.00,'Bác sĩ Răng Hàm Mặt, chuyên khám tổng quát, tư vấn chăm sóc và điều trị bệnh lý răng miệng.'),(18,19,4,'Bác sĩ CKII',15,280000.00,'Bác sĩ Nội tổng quát, chuyên khám sức khỏe tổng quát và theo dõi các bệnh lý nội khoa.'),(19,20,7,'Tiến sĩ',17,320000.00,'Bác sĩ Sản phụ khoa, tư vấn sức khỏe sinh sản, chăm sóc thai kỳ và khám phụ khoa định kỳ.'),(20,21,11,'Thạc sĩ',11,250000.00,'Bác sĩ chuyên khoa Mắt, chuyên khám thị lực và tư vấn các bệnh lý về mắt.'),(21,22,8,'Bác sĩ CKII',15,280000.00,'Bác sĩ Cơ xương khớp, chuyên khám và tư vấn các bệnh lý về xương, khớp và cột sống.'),(22,23,1,'Tiến sĩ',21,400000.00,'Bác sĩ Tim mạch, chuyên theo dõi và điều trị các bệnh lý tim mạch phức tạp.'),(23,24,9,'Thạc sĩ',7,220000.00,'Bác sĩ Thần kinh, chuyên tư vấn và khám các triệu chứng đau đầu, mất ngủ và rối loạn thần kinh.'),(24,25,3,'Thạc sĩ',10,250000.00,'Bác sĩ Nhi khoa, chuyên chăm sóc trẻ nhỏ và tư vấn tiêm chủng, dinh dưỡng.'),(25,26,2,'Bác sĩ CKII',13,270000.00,'Bác sĩ Da liễu, chuyên điều trị các bệnh lý da và tư vấn chăm sóc da.'),(26,27,6,'Tiến sĩ',18,350000.00,'Bác sĩ Tai Mũi Họng, có kinh nghiệm khám và điều trị bệnh lý tai, mũi, họng.'),(27,28,10,'Thạc sĩ',7,220000.00,'Bác sĩ Răng Hàm Mặt, chuyên chăm sóc sức khỏe răng miệng và điều trị bệnh nha khoa.'),(28,29,4,'Bác sĩ CKII',13,280000.00,'Bác sĩ Nội tổng quát, có kinh nghiệm khám và quản lý các bệnh lý nội khoa.'),(29,30,7,'Thạc sĩ',10,280000.00,'Bác sĩ Sản phụ khoa, chuyên tư vấn chăm sóc sức khỏe phụ nữ và khám phụ khoa.'),(30,31,11,'Thạc sĩ',12,250000.00,'Bác sĩ Mắt, chuyên khám các bệnh lý về mắt và tư vấn chăm sóc thị lực.'),(31,32,8,'Tiến sĩ',18,350000.00,'Bác sĩ Cơ xương khớp, chuyên tư vấn và điều trị các bệnh lý xương khớp và cột sống.');
/*!40000 ALTER TABLE `doctor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `information`
--

DROP TABLE IF EXISTS `information`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `information` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `date` date DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` varchar(500) DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_information_user` (`user_id`),
  KEY `idx_information_phone` (`phone`),
  CONSTRAINT `fk_information_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `information`
--

LOCK TABLES `information` WRITE;
/*!40000 ALTER TABLE `information` DISABLE KEYS */;
INSERT INTO `information` VALUES (1,2,'Trịnh Trần Phương Tuấn',NULL,'Nam','0123456789',NULL,'/uploads/doctors/541c938a-4a7b-43e3-9a66-952e40528c2e.jpg',0),(2,3,'Nguyễn Văn Minh','1980-05-12','Nam','0901000001','Quận 1, TP. Hồ Chí Minh',NULL,0),(3,4,'Trần Thị Lan','1985-08-20','Nữ','0901000002','Quận 3, TP. Hồ Chí Minh',NULL,0),(4,5,'Lê Quốc Bảo','1982-03-15','Nam','0901000003','Quận 5, TP. Hồ Chí Minh',NULL,0),(5,6,'Phạm Thị Hương','1988-11-09','Nữ','0901000004','Quận 10, TP. Hồ Chí Minh',NULL,0),(6,7,'Hoàng Văn Tuấn','1979-06-25','Nam','0901000005','Quận Bình Thạnh, TP. Hồ Chí Minh',NULL,0),(7,8,'Võ Thị Ngọc','1987-02-14','Nữ','0901000006','Quận Phú Nhuận, TP. Hồ Chí Minh',NULL,0),(8,9,'Đặng Quốc Huy','1981-09-18','Nam','0901000007','TP. Thủ Đức, TP. Hồ Chí Minh',NULL,0),(9,10,'Nguyễn Thị Mai','1984-12-03','Nữ','0901000008','Quận 7, TP. Hồ Chí Minh',NULL,0),(10,11,'Trần Minh Khang','1986-04-22','Nam','0901000009','Quận Gò Vấp, TP. Hồ Chí Minh',NULL,0),(11,12,'Bùi Thị Thanh','1983-07-30','Nữ','0901000010','Quận Tân Bình, TP. Hồ Chí Minh',NULL,0),(12,13,'Phan Hoài Nam','1982-02-17','Nam','0901000011','Quận 1, TP. Hồ Chí Minh',NULL,0),(13,14,'Đỗ Thị Thu Hà','1986-04-12','Nữ','0901000012','Quận 3, TP. Hồ Chí Minh',NULL,0),(14,15,'Nguyễn Đức Thành','1984-09-21','Nam','0901000013','Quận 5, TP. Hồ Chí Minh',NULL,0),(15,16,'Lê Thị Bích Ngọc','1989-01-25','Nữ','0901000014','Quận 10, TP. Hồ Chí Minh',NULL,0),(16,17,'Trương Minh Đức','1980-07-14','Nam','0901000015','Quận Bình Thạnh, TP. Hồ Chí Minh',NULL,0),(17,18,'Phạm Ngọc Diệp','1990-03-08','Nữ','0901000016','Quận Phú Nhuận, TP. Hồ Chí Minh',NULL,0),(18,19,'Vũ Hoàng Long','1983-11-19','Nam','0901000017','TP. Thủ Đức, TP. Hồ Chí Minh',NULL,0),(19,20,'Ngô Thị Kim Oanh','1985-06-11','Nữ','0901000018','Quận 7, TP. Hồ Chí Minh',NULL,0),(20,21,'Lâm Quốc Việt','1987-12-05','Nam','0901000019','Quận Gò Vấp, TP. Hồ Chí Minh',NULL,0),(21,22,'Đinh Thị Thanh Trúc','1984-05-23','Nữ','0901000020','Quận Tân Bình, TP. Hồ Chí Minh',NULL,0),(22,23,'Nguyễn Thành Công','1978-08-16','Nam','0901000021','Quận 1, TP. Hồ Chí Minh',NULL,0),(23,24,'Trần Thị Mỹ Linh','1991-02-27','Nữ','0901000022','Quận 3, TP. Hồ Chí Minh',NULL,0),(24,25,'Phạm Anh Khoa','1988-10-13','Nam','0901000023','Quận 5, TP. Hồ Chí Minh',NULL,0),(25,26,'Nguyễn Thị Hồng Nhung','1987-07-06','Nữ','0901000024','Quận 10, TP. Hồ Chí Minh',NULL,0),(26,27,'Đỗ Minh Quân','1981-01-30','Nam','0901000025','Quận Bình Thạnh, TP. Hồ Chí Minh',NULL,0),(27,28,'Bùi Thị Thu Phương','1992-09-17','Nữ','0901000026','Quận Phú Nhuận, TP. Hồ Chí Minh',NULL,0),(28,29,'Hoàng Quốc Khánh','1985-04-09','Nam','0901000027','TP. Thủ Đức, TP. Hồ Chí Minh',NULL,0),(29,30,'Lê Ngọc Thảo','1989-12-22','Nữ','0901000028','Quận 7, TP. Hồ Chí Minh',NULL,0),(30,31,'Nguyễn Nhật Hào','1986-06-18','Nam','0901000029','Quận Gò Vấp, TP. Hồ Chí Minh',NULL,0),(31,32,'Phan Thị Ngọc Anh','1982-11-02','Nữ','0901000030','Quận Tân Bình, TP. Hồ Chí Minh',NULL,0),(32,33,'Nguyễn Văn Phúc','1966-01-01','Nam','0912279928','Xóm 7 - Hải Anh - Hải Hậu - Nam ĐỊnh',NULL,1),(33,33,'Trần Thị Hiền','1977-01-01','Nữ','0943379928','Xóm 7 - Hải Anh - Hải Hậu - Nam ĐỊnh',NULL,0);
/*!40000 ALTER TABLE `information` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `medical_records`
--

DROP TABLE IF EXISTS `medical_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `medical_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `appointment_id` int NOT NULL,
  `symptoms` text,
  `diagnosis` text,
  `prescription` text,
  `note` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_medical_records_appointment` (`appointment_id`),
  CONSTRAINT `fk_medical_records_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `medical_records`
--

LOCK TABLES `medical_records` WRITE;
/*!40000 ALTER TABLE `medical_records` DISABLE KEYS */;
INSERT INTO `medical_records` VALUES (1,1,'sốt 39*','ốm','paradon','uống nhiều nước');
/*!40000 ALTER TABLE `medical_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `appointment_id` int NOT NULL,
  `order_code` varchar(100) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `currency` char(3) NOT NULL DEFAULT 'VND',
  `payment_method` varchar(50) NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'pending',
  `transaction_code` varchar(255) DEFAULT NULL,
  `payment_url` text,
  `paid_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_order_code` (`order_code`),
  UNIQUE KEY `uq_payments_transaction_code` (`transaction_code`),
  KEY `idx_payments_appointment` (`appointment_id`),
  KEY `idx_payments_status` (`status`),
  KEY `idx_payments_method` (`payment_method`),
  CONSTRAINT `fk_payments_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_payments_amount` CHECK ((`amount` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'PAY-157B8B1D0B59',300000.00,'VND','VNPAY','paid','15772040','https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=30000000&vnp_Command=pay&vnp_CreateDate=20261216222438&vnp_CurrCode=VND&vnp_ExpireDate=20261216223938&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=Thanh+toan+lich+kham+LVTT-287755725A82&vnp_OrderType=other&vnp_ReturnUrl=https%3A%2F%2Fglade-overhaul-dean.ngrok-free.dev%2Fapi%2Fvnpay%2Freturn&vnp_TmnCode=4LKTJ1BJ&vnp_TxnRef=PAY-157B8B1D0B59&vnp_Version=2.1.0&vnp_SecureHash=cfe73f89815fc64cbf8046e1cf8bf92467debe606cd45e385400335df8684ee924b580f943476cff326eab55f551449b29642cbd102b289ffb7a1abd2e811cb3','2026-12-16 22:25:10','2026-12-16 22:24:38','2026-12-16 22:25:49');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `information_id` int NOT NULL,
  `doctor_id` int NOT NULL,
  `rating` int NOT NULL,
  `content` text,
  `appointment_id` int NOT NULL,
  `is_visible` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_review_appointment` (`appointment_id`),
  KEY `idx_reviews_doctor` (`doctor_id`),
  KEY `idx_reviews_information_id` (`information_id`),
  CONSTRAINT `fk_review_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`),
  CONSTRAINT `fk_reviews_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctor` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_information` FOREIGN KEY (`information_id`) REFERENCES `information` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_reviews_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,32,2,5,'rất tốt',1,1,'2026-12-16 22:30:25');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedules`
--

DROP TABLE IF EXISTS `schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doctor_id` int NOT NULL,
  `date` date NOT NULL,
  `shift` varchar(50) NOT NULL COMMENT 'morning: Ca sáng, afternoon: Ca chiều',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_schedule_doctor_date_shift` (`doctor_id`,`date`,`shift`),
  CONSTRAINT `fk_schedules_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctor` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_schedules_shift` CHECK ((`shift` in (_utf8mb4'morning',_utf8mb4'afternoon')))
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedules`
--

LOCK TABLES `schedules` WRITE;
/*!40000 ALTER TABLE `schedules` DISABLE KEYS */;
INSERT INTO `schedules` VALUES (70,1,'2026-12-18','afternoon'),(69,1,'2026-12-18','morning'),(71,1,'2026-12-19','morning'),(72,1,'2026-12-21','morning'),(73,1,'2026-12-22','afternoon'),(74,1,'2026-12-22','morning'),(76,1,'2026-12-23','afternoon'),(75,1,'2026-12-23','morning'),(78,1,'2026-12-25','afternoon'),(77,1,'2026-12-25','morning'),(79,1,'2026-12-26','morning'),(80,1,'2026-12-28','morning'),(81,1,'2026-12-29','afternoon'),(82,1,'2026-12-29','morning'),(84,1,'2026-12-30','afternoon'),(83,1,'2026-12-30','morning'),(86,1,'2027-01-01','afternoon'),(85,1,'2027-01-01','morning'),(87,1,'2027-01-02','morning'),(88,1,'2027-01-04','morning'),(89,1,'2027-01-05','afternoon'),(90,1,'2027-01-05','morning'),(92,1,'2027-01-06','afternoon'),(91,1,'2027-01-06','morning'),(94,1,'2027-01-08','afternoon'),(93,1,'2027-01-08','morning'),(95,1,'2027-01-09','morning'),(96,1,'2027-01-11','morning'),(97,1,'2027-01-12','afternoon'),(98,1,'2027-01-12','morning'),(100,1,'2027-01-13','afternoon'),(99,1,'2027-01-13','morning'),(102,1,'2027-01-15','afternoon'),(101,1,'2027-01-15','morning'),(2,2,'2026-12-17','afternoon'),(1,2,'2026-12-17','morning'),(3,2,'2026-12-18','morning'),(5,2,'2026-12-21','afternoon'),(4,2,'2026-12-21','morning'),(6,2,'2026-12-22','afternoon'),(7,2,'2026-12-23','morning'),(9,2,'2026-12-24','afternoon'),(8,2,'2026-12-24','morning'),(10,2,'2026-12-25','morning'),(12,2,'2026-12-28','afternoon'),(11,2,'2026-12-28','morning'),(13,2,'2026-12-29','afternoon'),(14,2,'2026-12-30','morning'),(16,2,'2026-12-31','afternoon'),(15,2,'2026-12-31','morning'),(18,3,'2026-12-17','afternoon'),(17,3,'2026-12-17','morning'),(20,3,'2026-12-19','afternoon'),(19,3,'2026-12-19','morning'),(22,3,'2026-12-22','afternoon'),(21,3,'2026-12-22','morning'),(24,3,'2026-12-24','afternoon'),(23,3,'2026-12-24','morning'),(26,3,'2026-12-26','afternoon'),(25,3,'2026-12-26','morning'),(28,3,'2026-12-29','afternoon'),(27,3,'2026-12-29','morning'),(30,3,'2026-12-31','afternoon'),(29,3,'2026-12-31','morning'),(32,3,'2027-01-02','afternoon'),(31,3,'2027-01-02','morning'),(34,3,'2027-01-05','afternoon'),(33,3,'2027-01-05','morning'),(36,3,'2027-01-07','afternoon'),(35,3,'2027-01-07','morning'),(38,3,'2027-01-09','afternoon'),(37,3,'2027-01-09','morning'),(40,3,'2027-01-12','afternoon'),(39,3,'2027-01-12','morning'),(42,3,'2027-01-14','afternoon'),(41,3,'2027-01-14','morning'),(44,4,'2026-12-18','afternoon'),(43,4,'2026-12-18','morning'),(46,4,'2026-12-21','afternoon'),(45,4,'2026-12-21','morning'),(48,4,'2026-12-23','afternoon'),(47,4,'2026-12-23','morning'),(50,4,'2026-12-25','afternoon'),(49,4,'2026-12-25','morning'),(52,4,'2026-12-28','afternoon'),(51,4,'2026-12-28','morning'),(54,4,'2026-12-30','afternoon'),(53,4,'2026-12-30','morning'),(56,4,'2027-01-01','afternoon'),(55,4,'2027-01-01','morning'),(58,4,'2027-01-04','afternoon'),(57,4,'2027-01-04','morning'),(60,4,'2027-01-06','afternoon'),(59,4,'2027-01-06','morning'),(62,4,'2027-01-08','afternoon'),(61,4,'2027-01-08','morning'),(64,4,'2027-01-11','afternoon'),(63,4,'2027-01-11','morning'),(66,4,'2027-01-13','afternoon'),(65,4,'2027-01-13','morning'),(68,4,'2027-01-15','afternoon'),(67,4,'2027-01-15','morning');
/*!40000 ALTER TABLE `schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `specialty`
--

DROP TABLE IF EXISTS `specialty`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `specialty` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_specialty_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `specialty`
--

LOCK TABLES `specialty` WRITE;
/*!40000 ALTER TABLE `specialty` DISABLE KEYS */;
INSERT INTO `specialty` VALUES (1,'Tim mạch','Khám và điều trị các bệnh lý về tim và hệ tuần hoàn.'),(2,'Da liễu','Khám và điều trị các bệnh về da, tóc và móng.'),(3,'Nhi khoa','Chăm sóc sức khỏe và điều trị bệnh cho trẻ em.'),(4,'Nội tổng quát','Khám và điều trị các bệnh lý nội khoa tổng quát.'),(5,'Ngoại khoa','Khám và điều trị các bệnh lý cần can thiệp ngoại khoa.'),(6,'Tai Mũi Họng','Khám và điều trị các bệnh về tai, mũi và họng.'),(7,'Sản phụ khoa','Chăm sóc sức khỏe sinh sản và phụ nữ.'),(8,'Cơ xương khớp','Khám và điều trị bệnh lý xương, khớp và cơ.'),(9,'Thần kinh','Chẩn đoán và điều trị các bệnh lý liên quan đến hệ thần kinh.'),(10,'Răng Hàm Mặt','Khám và điều trị các bệnh lý răng miệng.'),(11,'Mắt','Khám và điều trị các bệnh lý về mắt và thị lực.');
/*!40000 ALTER TABLE `specialty` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `time_slots`
--

DROP TABLE IF EXISTS `time_slots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `time_slots` (
  `id` int NOT NULL AUTO_INCREMENT,
  `schedule_id` int NOT NULL,
  `start` time NOT NULL,
  `end` time NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'available',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_time_slot_schedule_time` (`schedule_id`,`start`,`end`),
  KEY `idx_time_slots_status` (`status`),
  CONSTRAINT `fk_time_slots_schedule` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_time_slots_time` CHECK ((`end` > `start`))
) ENGINE=InnoDB AUTO_INCREMENT=747 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `time_slots`
--

LOCK TABLES `time_slots` WRITE;
/*!40000 ALTER TABLE `time_slots` DISABLE KEYS */;
INSERT INTO `time_slots` VALUES (1,1,'08:00:00','08:30:00','available'),(2,1,'08:30:00','09:00:00','available'),(3,1,'09:00:00','09:30:00','available'),(4,1,'09:30:00','10:00:00','available'),(5,1,'10:00:00','10:30:00','available'),(6,1,'10:30:00','11:00:00','available'),(7,1,'11:00:00','11:30:00','available'),(8,1,'11:30:00','12:00:00','booked'),(9,2,'13:00:00','13:30:00','available'),(10,2,'13:30:00','14:00:00','available'),(11,2,'14:00:00','14:30:00','available'),(12,2,'14:30:00','15:00:00','available'),(13,2,'15:00:00','15:30:00','available'),(14,2,'15:30:00','16:00:00','available'),(15,2,'16:00:00','16:30:00','available'),(16,2,'16:30:00','17:00:00','available'),(17,3,'08:00:00','08:30:00','available'),(18,3,'08:30:00','09:00:00','available'),(19,3,'09:00:00','09:30:00','available'),(20,3,'09:30:00','10:00:00','available'),(21,3,'10:00:00','10:30:00','available'),(22,3,'10:30:00','11:00:00','available'),(23,3,'11:00:00','11:30:00','available'),(24,3,'11:30:00','12:00:00','available'),(25,4,'08:00:00','08:30:00','available'),(26,4,'08:30:00','09:00:00','available'),(27,4,'09:00:00','09:30:00','available'),(28,4,'09:30:00','10:00:00','available'),(29,4,'10:00:00','10:30:00','available'),(30,4,'10:30:00','11:00:00','available'),(31,4,'11:00:00','11:30:00','available'),(32,4,'11:30:00','12:00:00','available'),(33,5,'13:00:00','13:30:00','available'),(34,5,'13:30:00','14:00:00','available'),(35,5,'14:00:00','14:30:00','available'),(36,5,'14:30:00','15:00:00','available'),(37,5,'15:00:00','15:30:00','available'),(38,5,'15:30:00','16:00:00','available'),(39,5,'16:00:00','16:30:00','available'),(40,5,'16:30:00','17:00:00','available'),(41,6,'13:00:00','13:30:00','available'),(42,6,'13:30:00','14:00:00','available'),(43,6,'14:00:00','14:30:00','available'),(44,6,'14:30:00','15:00:00','available'),(45,6,'15:00:00','15:30:00','available'),(46,6,'15:30:00','16:00:00','available'),(47,6,'16:00:00','16:30:00','available'),(48,6,'16:30:00','17:00:00','available'),(49,7,'08:00:00','08:30:00','available'),(50,7,'08:30:00','09:00:00','available'),(51,7,'09:00:00','09:30:00','available'),(52,7,'09:30:00','10:00:00','available'),(53,7,'10:00:00','10:30:00','available'),(54,7,'10:30:00','11:00:00','available'),(55,7,'11:00:00','11:30:00','available'),(56,7,'11:30:00','12:00:00','available'),(57,8,'08:00:00','08:30:00','available'),(58,8,'08:30:00','09:00:00','available'),(59,8,'09:00:00','09:30:00','available'),(60,8,'09:30:00','10:00:00','available'),(61,8,'10:00:00','10:30:00','available'),(62,8,'10:30:00','11:00:00','available'),(63,8,'11:00:00','11:30:00','available'),(64,8,'11:30:00','12:00:00','available'),(65,9,'13:00:00','13:30:00','available'),(66,9,'13:30:00','14:00:00','available'),(67,9,'14:00:00','14:30:00','available'),(68,9,'14:30:00','15:00:00','available'),(69,9,'15:00:00','15:30:00','available'),(70,9,'15:30:00','16:00:00','available'),(71,9,'16:00:00','16:30:00','available'),(72,9,'16:30:00','17:00:00','available'),(73,10,'08:00:00','08:30:00','available'),(74,10,'08:30:00','09:00:00','available'),(75,10,'09:00:00','09:30:00','available'),(76,10,'09:30:00','10:00:00','available'),(77,10,'10:00:00','10:30:00','available'),(78,10,'10:30:00','11:00:00','available'),(79,10,'11:00:00','11:30:00','available'),(80,10,'11:30:00','12:00:00','available'),(81,11,'08:00:00','08:30:00','available'),(82,11,'08:30:00','09:00:00','available'),(83,11,'09:00:00','09:30:00','available'),(84,11,'09:30:00','10:00:00','available'),(85,11,'10:00:00','10:30:00','available'),(86,11,'10:30:00','11:00:00','available'),(87,11,'11:00:00','11:30:00','available'),(88,11,'11:30:00','12:00:00','available'),(89,12,'13:00:00','13:30:00','available'),(90,12,'13:30:00','14:00:00','available'),(91,12,'14:00:00','14:30:00','available'),(92,12,'14:30:00','15:00:00','available'),(93,12,'15:00:00','15:30:00','available'),(94,12,'15:30:00','16:00:00','available'),(95,12,'16:00:00','16:30:00','available'),(96,12,'16:30:00','17:00:00','available'),(97,13,'13:00:00','13:30:00','available'),(98,13,'13:30:00','14:00:00','available'),(99,13,'14:00:00','14:30:00','available'),(100,13,'14:30:00','15:00:00','available'),(101,13,'15:00:00','15:30:00','available'),(102,13,'15:30:00','16:00:00','available'),(103,13,'16:00:00','16:30:00','available'),(104,13,'16:30:00','17:00:00','available'),(105,14,'08:00:00','08:30:00','available'),(106,14,'08:30:00','09:00:00','available'),(107,14,'09:00:00','09:30:00','available'),(108,14,'09:30:00','10:00:00','available'),(109,14,'10:00:00','10:30:00','available'),(110,14,'10:30:00','11:00:00','available'),(111,14,'11:00:00','11:30:00','available'),(112,14,'11:30:00','12:00:00','available'),(113,15,'08:00:00','08:30:00','available'),(114,15,'08:30:00','09:00:00','available'),(115,15,'09:00:00','09:30:00','available'),(116,15,'09:30:00','10:00:00','available'),(117,15,'10:00:00','10:30:00','available'),(118,15,'10:30:00','11:00:00','available'),(119,15,'11:00:00','11:30:00','available'),(120,15,'11:30:00','12:00:00','available'),(121,16,'13:00:00','13:30:00','available'),(122,16,'13:30:00','14:00:00','available'),(123,16,'14:00:00','14:30:00','available'),(124,16,'14:30:00','15:00:00','available'),(125,16,'15:00:00','15:30:00','available'),(126,16,'15:30:00','16:00:00','available'),(127,16,'16:00:00','16:30:00','available'),(128,16,'16:30:00','17:00:00','available'),(129,17,'08:00:00','08:30:00','available'),(130,17,'08:30:00','09:00:00','available'),(131,17,'09:00:00','09:30:00','available'),(132,17,'09:30:00','10:00:00','available'),(133,17,'10:00:00','10:30:00','available'),(134,17,'10:30:00','11:00:00','available'),(135,17,'11:00:00','11:30:00','available'),(136,17,'11:30:00','12:00:00','available'),(137,18,'13:00:00','13:30:00','available'),(138,18,'13:30:00','14:00:00','available'),(139,18,'14:00:00','14:30:00','available'),(140,18,'14:30:00','15:00:00','available'),(141,18,'15:00:00','15:30:00','available'),(142,18,'15:30:00','16:00:00','available'),(143,18,'16:00:00','16:30:00','available'),(144,18,'16:30:00','17:00:00','available'),(145,19,'08:00:00','08:30:00','available'),(146,19,'08:30:00','09:00:00','available'),(147,19,'09:00:00','09:30:00','available'),(148,19,'09:30:00','10:00:00','available'),(149,19,'10:00:00','10:30:00','available'),(150,19,'10:30:00','11:00:00','available'),(151,19,'11:00:00','11:30:00','available'),(152,19,'11:30:00','12:00:00','available'),(153,20,'13:00:00','13:30:00','available'),(154,20,'13:30:00','14:00:00','available'),(155,20,'14:00:00','14:30:00','available'),(156,20,'14:30:00','15:00:00','available'),(157,20,'15:00:00','15:30:00','available'),(158,20,'15:30:00','16:00:00','available'),(159,20,'16:00:00','16:30:00','available'),(160,20,'16:30:00','17:00:00','available'),(161,21,'08:00:00','08:30:00','available'),(162,21,'08:30:00','09:00:00','available'),(163,21,'09:00:00','09:30:00','available'),(164,21,'09:30:00','10:00:00','available'),(165,21,'10:00:00','10:30:00','available'),(166,21,'10:30:00','11:00:00','available'),(167,21,'11:00:00','11:30:00','available'),(168,21,'11:30:00','12:00:00','available'),(169,22,'13:00:00','13:30:00','available'),(170,22,'13:30:00','14:00:00','available'),(171,22,'14:00:00','14:30:00','available'),(172,22,'14:30:00','15:00:00','available'),(173,22,'15:00:00','15:30:00','available'),(174,22,'15:30:00','16:00:00','available'),(175,23,'08:00:00','08:30:00','available'),(176,23,'08:30:00','09:00:00','available'),(177,23,'09:00:00','09:30:00','available'),(178,23,'09:30:00','10:00:00','available'),(179,23,'10:00:00','10:30:00','available'),(180,23,'10:30:00','11:00:00','available'),(181,23,'11:00:00','11:30:00','available'),(182,23,'11:30:00','12:00:00','available'),(183,24,'13:00:00','13:30:00','available'),(184,24,'13:30:00','14:00:00','available'),(185,24,'14:00:00','14:30:00','available'),(186,24,'14:30:00','15:00:00','available'),(187,24,'15:00:00','15:30:00','available'),(188,24,'15:30:00','16:00:00','available'),(189,24,'16:00:00','16:30:00','available'),(190,24,'16:30:00','17:00:00','available'),(191,25,'08:00:00','08:30:00','available'),(192,25,'08:30:00','09:00:00','available'),(193,25,'09:00:00','09:30:00','available'),(194,25,'09:30:00','10:00:00','available'),(195,25,'10:00:00','10:30:00','available'),(196,25,'10:30:00','11:00:00','available'),(197,25,'11:00:00','11:30:00','available'),(198,25,'11:30:00','12:00:00','available'),(199,26,'13:00:00','13:30:00','available'),(200,26,'13:30:00','14:00:00','available'),(201,26,'14:00:00','14:30:00','available'),(202,26,'14:30:00','15:00:00','available'),(203,26,'15:00:00','15:30:00','available'),(204,26,'15:30:00','16:00:00','available'),(205,26,'16:00:00','16:30:00','available'),(206,26,'16:30:00','17:00:00','available'),(207,27,'08:00:00','08:30:00','available'),(208,27,'08:30:00','09:00:00','available'),(209,27,'09:00:00','09:30:00','available'),(210,27,'09:30:00','10:00:00','available'),(211,27,'10:00:00','10:30:00','available'),(212,27,'10:30:00','11:00:00','available'),(213,27,'11:00:00','11:30:00','available'),(214,27,'11:30:00','12:00:00','available'),(215,28,'13:00:00','13:30:00','available'),(216,28,'13:30:00','14:00:00','available'),(217,28,'14:00:00','14:30:00','available'),(218,28,'14:30:00','15:00:00','available'),(219,28,'15:00:00','15:30:00','available'),(220,28,'15:30:00','16:00:00','available'),(221,29,'08:00:00','08:30:00','available'),(222,29,'08:30:00','09:00:00','available'),(223,29,'09:00:00','09:30:00','available'),(224,29,'09:30:00','10:00:00','available'),(225,29,'10:00:00','10:30:00','available'),(226,29,'10:30:00','11:00:00','available'),(227,29,'11:00:00','11:30:00','available'),(228,29,'11:30:00','12:00:00','available'),(229,30,'13:00:00','13:30:00','available'),(230,30,'13:30:00','14:00:00','available'),(231,30,'14:00:00','14:30:00','available'),(232,30,'14:30:00','15:00:00','available'),(233,30,'15:00:00','15:30:00','available'),(234,30,'15:30:00','16:00:00','available'),(235,30,'16:00:00','16:30:00','available'),(236,30,'16:30:00','17:00:00','available'),(237,31,'08:00:00','08:30:00','available'),(238,31,'08:30:00','09:00:00','available'),(239,31,'09:00:00','09:30:00','available'),(240,31,'09:30:00','10:00:00','available'),(241,31,'10:00:00','10:30:00','available'),(242,31,'10:30:00','11:00:00','available'),(243,31,'11:00:00','11:30:00','available'),(244,31,'11:30:00','12:00:00','available'),(245,32,'13:00:00','13:30:00','available'),(246,32,'13:30:00','14:00:00','available'),(247,32,'14:00:00','14:30:00','available'),(248,32,'14:30:00','15:00:00','available'),(249,32,'15:00:00','15:30:00','available'),(250,32,'15:30:00','16:00:00','available'),(251,32,'16:00:00','16:30:00','available'),(252,32,'16:30:00','17:00:00','available'),(253,33,'08:00:00','08:30:00','available'),(254,33,'08:30:00','09:00:00','available'),(255,33,'09:00:00','09:30:00','available'),(256,33,'09:30:00','10:00:00','available'),(257,33,'10:00:00','10:30:00','available'),(258,33,'10:30:00','11:00:00','available'),(259,33,'11:00:00','11:30:00','available'),(260,33,'11:30:00','12:00:00','available'),(261,34,'13:00:00','13:30:00','available'),(262,34,'13:30:00','14:00:00','available'),(263,34,'14:00:00','14:30:00','available'),(264,34,'14:30:00','15:00:00','available'),(265,34,'15:00:00','15:30:00','available'),(266,34,'15:30:00','16:00:00','available'),(267,35,'08:00:00','08:30:00','available'),(268,35,'08:30:00','09:00:00','available'),(269,35,'09:00:00','09:30:00','available'),(270,35,'09:30:00','10:00:00','available'),(271,35,'10:00:00','10:30:00','available'),(272,35,'10:30:00','11:00:00','available'),(273,35,'11:00:00','11:30:00','available'),(274,35,'11:30:00','12:00:00','available'),(275,36,'13:00:00','13:30:00','available'),(276,36,'13:30:00','14:00:00','available'),(277,36,'14:00:00','14:30:00','available'),(278,36,'14:30:00','15:00:00','available'),(279,36,'15:00:00','15:30:00','available'),(280,36,'15:30:00','16:00:00','available'),(281,36,'16:00:00','16:30:00','available'),(282,36,'16:30:00','17:00:00','available'),(283,37,'08:00:00','08:30:00','available'),(284,37,'08:30:00','09:00:00','available'),(285,37,'09:00:00','09:30:00','available'),(286,37,'09:30:00','10:00:00','available'),(287,37,'10:00:00','10:30:00','available'),(288,37,'10:30:00','11:00:00','available'),(289,37,'11:00:00','11:30:00','available'),(290,37,'11:30:00','12:00:00','available'),(291,38,'13:00:00','13:30:00','available'),(292,38,'13:30:00','14:00:00','available'),(293,38,'14:00:00','14:30:00','available'),(294,38,'14:30:00','15:00:00','available'),(295,38,'15:00:00','15:30:00','available'),(296,38,'15:30:00','16:00:00','available'),(297,38,'16:00:00','16:30:00','available'),(298,38,'16:30:00','17:00:00','available'),(299,39,'08:00:00','08:30:00','available'),(300,39,'08:30:00','09:00:00','available'),(301,39,'09:00:00','09:30:00','available'),(302,39,'09:30:00','10:00:00','available'),(303,39,'10:00:00','10:30:00','available'),(304,39,'10:30:00','11:00:00','available'),(305,39,'11:00:00','11:30:00','available'),(306,39,'11:30:00','12:00:00','available'),(307,40,'13:00:00','13:30:00','available'),(308,40,'13:30:00','14:00:00','available'),(309,40,'14:00:00','14:30:00','available'),(310,40,'14:30:00','15:00:00','available'),(311,40,'15:00:00','15:30:00','available'),(312,40,'15:30:00','16:00:00','available'),(313,41,'08:00:00','08:30:00','available'),(314,41,'08:30:00','09:00:00','available'),(315,41,'09:00:00','09:30:00','available'),(316,41,'09:30:00','10:00:00','available'),(317,41,'10:00:00','10:30:00','available'),(318,41,'10:30:00','11:00:00','available'),(319,41,'11:00:00','11:30:00','available'),(320,41,'11:30:00','12:00:00','available'),(321,42,'13:00:00','13:30:00','available'),(322,42,'13:30:00','14:00:00','available'),(323,42,'14:00:00','14:30:00','available'),(324,42,'14:30:00','15:00:00','available'),(325,42,'15:00:00','15:30:00','available'),(326,42,'15:30:00','16:00:00','available'),(327,42,'16:00:00','16:30:00','available'),(328,42,'16:30:00','17:00:00','available'),(329,43,'08:00:00','08:30:00','available'),(330,43,'08:30:00','09:00:00','available'),(331,43,'09:00:00','09:30:00','available'),(332,43,'09:30:00','10:00:00','available'),(333,43,'10:00:00','10:30:00','available'),(334,43,'10:30:00','11:00:00','available'),(335,43,'11:00:00','11:30:00','available'),(336,43,'11:30:00','12:00:00','available'),(337,44,'14:00:00','14:30:00','available'),(338,44,'14:30:00','15:00:00','available'),(339,44,'15:00:00','15:30:00','available'),(340,44,'15:30:00','16:00:00','available'),(341,44,'16:00:00','16:30:00','available'),(342,44,'16:30:00','17:00:00','available'),(343,45,'08:00:00','08:30:00','available'),(344,45,'08:30:00','09:00:00','available'),(345,45,'09:00:00','09:30:00','available'),(346,45,'09:30:00','10:00:00','available'),(347,45,'10:00:00','10:30:00','available'),(348,45,'10:30:00','11:00:00','available'),(349,45,'11:00:00','11:30:00','available'),(350,45,'11:30:00','12:00:00','available'),(351,46,'13:00:00','13:30:00','available'),(352,46,'13:30:00','14:00:00','available'),(353,46,'14:00:00','14:30:00','available'),(354,46,'14:30:00','15:00:00','available'),(355,46,'15:00:00','15:30:00','available'),(356,46,'15:30:00','16:00:00','available'),(357,47,'08:00:00','08:30:00','available'),(358,47,'08:30:00','09:00:00','available'),(359,47,'09:00:00','09:30:00','available'),(360,47,'09:30:00','10:00:00','available'),(361,47,'10:00:00','10:30:00','available'),(362,47,'10:30:00','11:00:00','available'),(363,47,'11:00:00','11:30:00','available'),(364,47,'11:30:00','12:00:00','available'),(365,48,'13:00:00','13:30:00','available'),(366,48,'13:30:00','14:00:00','available'),(367,48,'14:00:00','14:30:00','available'),(368,48,'14:30:00','15:00:00','available'),(369,49,'08:00:00','08:30:00','available'),(370,49,'08:30:00','09:00:00','available'),(371,49,'09:00:00','09:30:00','available'),(372,49,'09:30:00','10:00:00','available'),(373,49,'10:00:00','10:30:00','available'),(374,49,'10:30:00','11:00:00','available'),(375,49,'11:00:00','11:30:00','available'),(376,49,'11:30:00','12:00:00','available'),(377,50,'14:00:00','14:30:00','available'),(378,50,'14:30:00','15:00:00','available'),(379,50,'15:00:00','15:30:00','available'),(380,50,'15:30:00','16:00:00','available'),(381,50,'16:00:00','16:30:00','available'),(382,50,'16:30:00','17:00:00','available'),(383,51,'08:00:00','08:30:00','available'),(384,51,'08:30:00','09:00:00','available'),(385,51,'09:00:00','09:30:00','available'),(386,51,'09:30:00','10:00:00','available'),(387,51,'10:00:00','10:30:00','available'),(388,51,'10:30:00','11:00:00','available'),(389,51,'11:00:00','11:30:00','available'),(390,51,'11:30:00','12:00:00','available'),(391,52,'13:00:00','13:30:00','available'),(392,52,'13:30:00','14:00:00','available'),(393,52,'14:00:00','14:30:00','available'),(394,52,'14:30:00','15:00:00','available'),(395,52,'15:00:00','15:30:00','available'),(396,52,'15:30:00','16:00:00','available'),(397,53,'08:00:00','08:30:00','available'),(398,53,'08:30:00','09:00:00','available'),(399,53,'09:00:00','09:30:00','available'),(400,53,'09:30:00','10:00:00','available'),(401,53,'10:00:00','10:30:00','available'),(402,53,'10:30:00','11:00:00','available'),(403,53,'11:00:00','11:30:00','available'),(404,53,'11:30:00','12:00:00','available'),(405,54,'13:00:00','13:30:00','available'),(406,54,'13:30:00','14:00:00','available'),(407,54,'14:00:00','14:30:00','available'),(408,54,'14:30:00','15:00:00','available'),(409,55,'08:00:00','08:30:00','available'),(410,55,'08:30:00','09:00:00','available'),(411,55,'09:00:00','09:30:00','available'),(412,55,'09:30:00','10:00:00','available'),(413,55,'10:00:00','10:30:00','available'),(414,55,'10:30:00','11:00:00','available'),(415,55,'11:00:00','11:30:00','available'),(416,55,'11:30:00','12:00:00','available'),(417,56,'14:00:00','14:30:00','available'),(418,56,'14:30:00','15:00:00','available'),(419,56,'15:00:00','15:30:00','available'),(420,56,'15:30:00','16:00:00','available'),(421,56,'16:00:00','16:30:00','available'),(422,56,'16:30:00','17:00:00','available'),(423,57,'08:00:00','08:30:00','available'),(424,57,'08:30:00','09:00:00','available'),(425,57,'09:00:00','09:30:00','available'),(426,57,'09:30:00','10:00:00','available'),(427,57,'10:00:00','10:30:00','available'),(428,57,'10:30:00','11:00:00','available'),(429,57,'11:00:00','11:30:00','available'),(430,57,'11:30:00','12:00:00','available'),(431,58,'13:00:00','13:30:00','available'),(432,58,'13:30:00','14:00:00','available'),(433,58,'14:00:00','14:30:00','available'),(434,58,'14:30:00','15:00:00','available'),(435,58,'15:00:00','15:30:00','available'),(436,58,'15:30:00','16:00:00','available'),(437,59,'08:00:00','08:30:00','available'),(438,59,'08:30:00','09:00:00','available'),(439,59,'09:00:00','09:30:00','available'),(440,59,'09:30:00','10:00:00','available'),(441,59,'10:00:00','10:30:00','available'),(442,59,'10:30:00','11:00:00','available'),(443,59,'11:00:00','11:30:00','available'),(444,59,'11:30:00','12:00:00','available'),(445,60,'13:00:00','13:30:00','available'),(446,60,'13:30:00','14:00:00','available'),(447,60,'14:00:00','14:30:00','available'),(448,60,'14:30:00','15:00:00','available'),(449,61,'08:00:00','08:30:00','available'),(450,61,'08:30:00','09:00:00','available'),(451,61,'09:00:00','09:30:00','available'),(452,61,'09:30:00','10:00:00','available'),(453,61,'10:00:00','10:30:00','available'),(454,61,'10:30:00','11:00:00','available'),(455,61,'11:00:00','11:30:00','available'),(456,61,'11:30:00','12:00:00','available'),(457,62,'14:00:00','14:30:00','available'),(458,62,'14:30:00','15:00:00','available'),(459,62,'15:00:00','15:30:00','available'),(460,62,'15:30:00','16:00:00','available'),(461,62,'16:00:00','16:30:00','available'),(462,62,'16:30:00','17:00:00','available'),(463,63,'08:00:00','08:30:00','available'),(464,63,'08:30:00','09:00:00','available'),(465,63,'09:00:00','09:30:00','available'),(466,63,'09:30:00','10:00:00','available'),(467,63,'10:00:00','10:30:00','available'),(468,63,'10:30:00','11:00:00','available'),(469,63,'11:00:00','11:30:00','available'),(470,63,'11:30:00','12:00:00','available'),(471,64,'13:00:00','13:30:00','available'),(472,64,'13:30:00','14:00:00','available'),(473,64,'14:00:00','14:30:00','available'),(474,64,'14:30:00','15:00:00','available'),(475,64,'15:00:00','15:30:00','available'),(476,64,'15:30:00','16:00:00','available'),(477,65,'08:00:00','08:30:00','available'),(478,65,'08:30:00','09:00:00','available'),(479,65,'09:00:00','09:30:00','available'),(480,65,'09:30:00','10:00:00','available'),(481,65,'10:00:00','10:30:00','available'),(482,65,'10:30:00','11:00:00','available'),(483,65,'11:00:00','11:30:00','available'),(484,65,'11:30:00','12:00:00','available'),(485,66,'13:00:00','13:30:00','available'),(486,66,'13:30:00','14:00:00','available'),(487,66,'14:00:00','14:30:00','available'),(488,66,'14:30:00','15:00:00','available'),(489,67,'08:00:00','08:30:00','available'),(490,67,'08:30:00','09:00:00','available'),(491,67,'09:00:00','09:30:00','available'),(492,67,'09:30:00','10:00:00','available'),(493,67,'10:00:00','10:30:00','available'),(494,67,'10:30:00','11:00:00','available'),(495,67,'11:00:00','11:30:00','available'),(496,67,'11:30:00','12:00:00','available'),(497,68,'14:00:00','14:30:00','available'),(498,68,'14:30:00','15:00:00','available'),(499,68,'15:00:00','15:30:00','available'),(500,68,'15:30:00','16:00:00','available'),(501,68,'16:00:00','16:30:00','available'),(502,68,'16:30:00','17:00:00','available'),(503,69,'08:00:00','08:30:00','available'),(504,69,'08:30:00','09:00:00','available'),(505,69,'09:00:00','09:30:00','available'),(506,69,'09:30:00','10:00:00','available'),(507,69,'10:00:00','10:30:00','available'),(508,69,'10:30:00','11:00:00','available'),(509,69,'11:00:00','11:30:00','available'),(510,69,'11:30:00','12:00:00','available'),(511,70,'13:00:00','13:30:00','available'),(512,70,'13:30:00','14:00:00','available'),(513,70,'14:00:00','14:30:00','available'),(514,70,'14:30:00','15:00:00','available'),(515,71,'08:00:00','08:30:00','available'),(516,71,'08:30:00','09:00:00','available'),(517,71,'09:00:00','09:30:00','available'),(518,71,'09:30:00','10:00:00','available'),(519,71,'10:00:00','10:30:00','available'),(520,71,'10:30:00','11:00:00','available'),(521,71,'11:00:00','11:30:00','available'),(522,71,'11:30:00','12:00:00','available'),(523,72,'08:00:00','08:30:00','available'),(524,72,'08:30:00','09:00:00','available'),(525,72,'09:00:00','09:30:00','available'),(526,72,'09:30:00','10:00:00','available'),(527,72,'10:00:00','10:30:00','available'),(528,72,'10:30:00','11:00:00','available'),(529,72,'11:00:00','11:30:00','available'),(530,72,'11:30:00','12:00:00','available'),(531,73,'13:00:00','13:30:00','available'),(532,73,'13:30:00','14:00:00','available'),(533,73,'14:00:00','14:30:00','available'),(534,73,'14:30:00','15:00:00','available'),(535,73,'15:00:00','15:30:00','available'),(536,73,'15:30:00','16:00:00','available'),(537,74,'08:00:00','08:30:00','available'),(538,74,'08:30:00','09:00:00','available'),(539,74,'09:00:00','09:30:00','available'),(540,74,'09:30:00','10:00:00','available'),(541,74,'10:00:00','10:30:00','available'),(542,74,'10:30:00','11:00:00','available'),(543,74,'11:00:00','11:30:00','available'),(544,74,'11:30:00','12:00:00','available'),(545,75,'08:00:00','08:30:00','available'),(546,75,'08:30:00','09:00:00','available'),(547,75,'09:00:00','09:30:00','available'),(548,75,'09:30:00','10:00:00','available'),(549,75,'10:00:00','10:30:00','available'),(550,75,'10:30:00','11:00:00','available'),(551,75,'11:00:00','11:30:00','available'),(552,75,'11:30:00','12:00:00','available'),(553,76,'13:00:00','13:30:00','available'),(554,76,'13:30:00','14:00:00','available'),(555,76,'14:00:00','14:30:00','available'),(556,76,'14:30:00','15:00:00','available'),(557,76,'15:00:00','15:30:00','available'),(558,76,'15:30:00','16:00:00','available'),(559,76,'16:00:00','16:30:00','available'),(560,76,'16:30:00','17:00:00','available'),(561,77,'08:00:00','08:30:00','available'),(562,77,'08:30:00','09:00:00','available'),(563,77,'09:00:00','09:30:00','available'),(564,77,'09:30:00','10:00:00','available'),(565,77,'10:00:00','10:30:00','available'),(566,77,'10:30:00','11:00:00','available'),(567,77,'11:00:00','11:30:00','available'),(568,77,'11:30:00','12:00:00','available'),(569,78,'13:00:00','13:30:00','available'),(570,78,'13:30:00','14:00:00','available'),(571,78,'14:00:00','14:30:00','available'),(572,78,'14:30:00','15:00:00','available'),(573,79,'08:00:00','08:30:00','available'),(574,79,'08:30:00','09:00:00','available'),(575,79,'09:00:00','09:30:00','available'),(576,79,'09:30:00','10:00:00','available'),(577,79,'10:00:00','10:30:00','available'),(578,79,'10:30:00','11:00:00','available'),(579,79,'11:00:00','11:30:00','available'),(580,79,'11:30:00','12:00:00','available'),(581,80,'08:00:00','08:30:00','available'),(582,80,'08:30:00','09:00:00','available'),(583,80,'09:00:00','09:30:00','available'),(584,80,'09:30:00','10:00:00','available'),(585,80,'10:00:00','10:30:00','available'),(586,80,'10:30:00','11:00:00','available'),(587,80,'11:00:00','11:30:00','available'),(588,80,'11:30:00','12:00:00','available'),(589,81,'13:00:00','13:30:00','available'),(590,81,'13:30:00','14:00:00','available'),(591,81,'14:00:00','14:30:00','available'),(592,81,'14:30:00','15:00:00','available'),(593,81,'15:00:00','15:30:00','available'),(594,81,'15:30:00','16:00:00','available'),(595,82,'08:00:00','08:30:00','available'),(596,82,'08:30:00','09:00:00','available'),(597,82,'09:00:00','09:30:00','available'),(598,82,'09:30:00','10:00:00','available'),(599,82,'10:00:00','10:30:00','available'),(600,82,'10:30:00','11:00:00','available'),(601,82,'11:00:00','11:30:00','available'),(602,82,'11:30:00','12:00:00','available'),(603,83,'08:00:00','08:30:00','available'),(604,83,'08:30:00','09:00:00','available'),(605,83,'09:00:00','09:30:00','available'),(606,83,'09:30:00','10:00:00','available'),(607,83,'10:00:00','10:30:00','available'),(608,83,'10:30:00','11:00:00','available'),(609,83,'11:00:00','11:30:00','available'),(610,83,'11:30:00','12:00:00','available'),(611,84,'13:00:00','13:30:00','available'),(612,84,'13:30:00','14:00:00','available'),(613,84,'14:00:00','14:30:00','available'),(614,84,'14:30:00','15:00:00','available'),(615,84,'15:00:00','15:30:00','available'),(616,84,'15:30:00','16:00:00','available'),(617,84,'16:00:00','16:30:00','available'),(618,84,'16:30:00','17:00:00','available'),(619,85,'08:00:00','08:30:00','available'),(620,85,'08:30:00','09:00:00','available'),(621,85,'09:00:00','09:30:00','available'),(622,85,'09:30:00','10:00:00','available'),(623,85,'10:00:00','10:30:00','available'),(624,85,'10:30:00','11:00:00','available'),(625,85,'11:00:00','11:30:00','available'),(626,85,'11:30:00','12:00:00','available'),(627,86,'13:00:00','13:30:00','available'),(628,86,'13:30:00','14:00:00','available'),(629,86,'14:00:00','14:30:00','available'),(630,86,'14:30:00','15:00:00','available'),(631,87,'08:00:00','08:30:00','available'),(632,87,'08:30:00','09:00:00','available'),(633,87,'09:00:00','09:30:00','available'),(634,87,'09:30:00','10:00:00','available'),(635,87,'10:00:00','10:30:00','available'),(636,87,'10:30:00','11:00:00','available'),(637,87,'11:00:00','11:30:00','available'),(638,87,'11:30:00','12:00:00','available'),(639,88,'08:00:00','08:30:00','available'),(640,88,'08:30:00','09:00:00','available'),(641,88,'09:00:00','09:30:00','available'),(642,88,'09:30:00','10:00:00','available'),(643,88,'10:00:00','10:30:00','available'),(644,88,'10:30:00','11:00:00','available'),(645,88,'11:00:00','11:30:00','available'),(646,88,'11:30:00','12:00:00','available'),(647,89,'13:00:00','13:30:00','available'),(648,89,'13:30:00','14:00:00','available'),(649,89,'14:00:00','14:30:00','available'),(650,89,'14:30:00','15:00:00','available'),(651,89,'15:00:00','15:30:00','available'),(652,89,'15:30:00','16:00:00','available'),(653,90,'08:00:00','08:30:00','available'),(654,90,'08:30:00','09:00:00','available'),(655,90,'09:00:00','09:30:00','available'),(656,90,'09:30:00','10:00:00','available'),(657,90,'10:00:00','10:30:00','available'),(658,90,'10:30:00','11:00:00','available'),(659,90,'11:00:00','11:30:00','available'),(660,90,'11:30:00','12:00:00','available'),(661,91,'08:00:00','08:30:00','available'),(662,91,'08:30:00','09:00:00','available'),(663,91,'09:00:00','09:30:00','available'),(664,91,'09:30:00','10:00:00','available'),(665,91,'10:00:00','10:30:00','available'),(666,91,'10:30:00','11:00:00','available'),(667,91,'11:00:00','11:30:00','available'),(668,91,'11:30:00','12:00:00','available'),(669,92,'13:00:00','13:30:00','available'),(670,92,'13:30:00','14:00:00','available'),(671,92,'14:00:00','14:30:00','available'),(672,92,'14:30:00','15:00:00','available'),(673,92,'15:00:00','15:30:00','available'),(674,92,'15:30:00','16:00:00','available'),(675,92,'16:00:00','16:30:00','available'),(676,92,'16:30:00','17:00:00','available'),(677,93,'08:00:00','08:30:00','available'),(678,93,'08:30:00','09:00:00','available'),(679,93,'09:00:00','09:30:00','available'),(680,93,'09:30:00','10:00:00','available'),(681,93,'10:00:00','10:30:00','available'),(682,93,'10:30:00','11:00:00','available'),(683,93,'11:00:00','11:30:00','available'),(684,93,'11:30:00','12:00:00','available'),(685,94,'13:00:00','13:30:00','available'),(686,94,'13:30:00','14:00:00','available'),(687,94,'14:00:00','14:30:00','available'),(688,94,'14:30:00','15:00:00','available'),(689,95,'08:00:00','08:30:00','available'),(690,95,'08:30:00','09:00:00','available'),(691,95,'09:00:00','09:30:00','available'),(692,95,'09:30:00','10:00:00','available'),(693,95,'10:00:00','10:30:00','available'),(694,95,'10:30:00','11:00:00','available'),(695,95,'11:00:00','11:30:00','available'),(696,95,'11:30:00','12:00:00','available'),(697,96,'08:00:00','08:30:00','available'),(698,96,'08:30:00','09:00:00','available'),(699,96,'09:00:00','09:30:00','available'),(700,96,'09:30:00','10:00:00','available'),(701,96,'10:00:00','10:30:00','available'),(702,96,'10:30:00','11:00:00','available'),(703,96,'11:00:00','11:30:00','available'),(704,96,'11:30:00','12:00:00','available'),(705,97,'13:00:00','13:30:00','available'),(706,97,'13:30:00','14:00:00','available'),(707,97,'14:00:00','14:30:00','available'),(708,97,'14:30:00','15:00:00','available'),(709,97,'15:00:00','15:30:00','available'),(710,97,'15:30:00','16:00:00','available'),(711,98,'08:00:00','08:30:00','available'),(712,98,'08:30:00','09:00:00','available'),(713,98,'09:00:00','09:30:00','available'),(714,98,'09:30:00','10:00:00','available'),(715,98,'10:00:00','10:30:00','available'),(716,98,'10:30:00','11:00:00','available'),(717,98,'11:00:00','11:30:00','available'),(718,98,'11:30:00','12:00:00','available'),(719,99,'08:00:00','08:30:00','available'),(720,99,'08:30:00','09:00:00','available'),(721,99,'09:00:00','09:30:00','available'),(722,99,'09:30:00','10:00:00','available'),(723,99,'10:00:00','10:30:00','available'),(724,99,'10:30:00','11:00:00','available'),(725,99,'11:00:00','11:30:00','available'),(726,99,'11:30:00','12:00:00','available'),(727,100,'13:00:00','13:30:00','available'),(728,100,'13:30:00','14:00:00','available'),(729,100,'14:00:00','14:30:00','available'),(730,100,'14:30:00','15:00:00','available'),(731,100,'15:00:00','15:30:00','available'),(732,100,'15:30:00','16:00:00','available'),(733,100,'16:00:00','16:30:00','available'),(734,100,'16:30:00','17:00:00','available'),(735,101,'08:00:00','08:30:00','available'),(736,101,'08:30:00','09:00:00','available'),(737,101,'09:00:00','09:30:00','available'),(738,101,'09:30:00','10:00:00','available'),(739,101,'10:00:00','10:30:00','available'),(740,101,'10:30:00','11:00:00','available'),(741,101,'11:00:00','11:30:00','available'),(742,101,'11:30:00','12:00:00','available'),(743,102,'13:00:00','13:30:00','available'),(744,102,'13:30:00','14:00:00','available'),(745,102,'14:00:00','14:30:00','available'),(746,102,'14:30:00','15:00:00','available');
/*!40000 ALTER TABLE `time_slots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'active',
  `google_sub` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_email` (`email`),
  UNIQUE KEY `uq_user_google_sub` (`google_sub`),
  KEY `idx_user_role` (`role`),
  KEY `idx_user_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'admin@lvtt.vn','$2a$10$/utPtKjIXbp5GGlq0hA6Qeng1zvMEnPDNnNeQvGKEL8PIl6FbkuhO','ADMIN','active',NULL),(2,'bs.pt@lvtt.vn','$2a$10$lwtkApgA4Kr7yriUm2d3weRcrxsTbDZn162vr9RJ83AUhr0UMhIFC','DOCTOR','active',NULL),(3,'doctor01@dt01.com','$2a$10$Zo8.M281y6x4VDpvnLt4/eJAX5tzn67Ctto2NDqfwfRG8KXKz5ITO','DOCTOR','active',NULL),(4,'doctor02@dt01.com','$2a$10$AqTuR1g/MZy/PCgQSreT2O9m.dOYm.HngcbP9tqJabfYapNh3MLoO','DOCTOR','active',NULL),(5,'doctor03@dt01.com','$2a$10$ayQKn8m6FozFirXh8RH2bOxUPPS07bM.pvmAdy8KcwSKuNOCmm/GS','DOCTOR','active',NULL),(6,'doctor04@dt01.com','$2a$10$kbtmDRf9587x3lxHdEaFzeMNj7IquPlxMg4Adt3NgcYx3iigcGnqq','DOCTOR','active',NULL),(7,'doctor05@dt01.com','$2a$10$UPaRIw2RoUy3cWAUQ4jQ1.f1tLwOymBuUPqwFIS3jaC/kksBARV5S','DOCTOR','active',NULL),(8,'doctor06@dt01.com','$2a$10$Yxn5WBjUGSIh3RhoW5IFMe72y.4J2dH7M2hpJ8pUOAWxszuI7p4cy','DOCTOR','active',NULL),(9,'doctor07@dt01.com','$2a$10$eOJHOd/gvcp1hYMG5t35Aeyy8e6baa.Amql52taiYrnyufmUjqVn2','DOCTOR','active',NULL),(10,'doctor08@dt01.com','$2a$10$uTMB5iQalZkBnbks4wLF5uZVZnPauwyuhkeQV3ej2F9yrUwoqPklu','DOCTOR','active',NULL),(11,'doctor09@dt01.com','$2a$10$jSr6zF2EqwOHlSn5U9GAher4EAOQE705xvjk81hJ9qb0iHrwbNeu6','DOCTOR','active',NULL),(12,'doctor10@dt01.com','$2a$10$v3c8553EYdebRnHG/Ucm4e5WkZZRacBBv.MyvvUqp00NWQBMZ2dcC','DOCTOR','active',NULL),(13,'doctor11@dt01.com','$2a$10$sYESwyHAqcEmIPuKOkwhtO6czQyUvvwbX1B02qetJRzFKQtqqa43i','DOCTOR','active',NULL),(14,'doctor12@dt01.com','$2a$10$ptC5fpvUOJj2AFBTf7c3ROdxdQIjn4HMlqJqYGOqQCOGSqrd7fLtO','DOCTOR','active',NULL),(15,'doctor13@dt01.com','$2a$10$JqoUD5I0l32hO5PVHKANYO3ESROSAiVcnExvNdftnkxx2RuLSJ5ZK','DOCTOR','active',NULL),(16,'doctor14@dt01.com','$2a$10$2mWMizGbjjH5jRKxstx2b.h7.CbxXWs8uHyxu/IKeEgH7OgjdPyMO','DOCTOR','active',NULL),(17,'doctor15@dt01.com','$2a$10$CA1NWqaCUDzXuzFsvBvLceovma/GGfu95v6hAPAsQ9ezx63Ri6jUq','DOCTOR','active',NULL),(18,'doctor16@dt01.com','$2a$10$iZJSe4vAJdHJH1a.8vY9bOgNxwaCQPnORY6AoQtot/lIF.M55fOoG','DOCTOR','active',NULL),(19,'doctor17@dt01.com','$2a$10$22lPMHV058LwiNFemofRJO2lMC4mnXdiR7h5Tt3kMHnCfg60qBhf.','DOCTOR','active',NULL),(20,'doctor18@dt01.com','$2a$10$Te06oFbA.PqPulinNRGCM.o6QYMJCQed/DhL3j6YY6MNF.pvslPfu','DOCTOR','active',NULL),(21,'doctor19@dt01.com','$2a$10$MtU4FcTQf4evfQUIH01t.OU9mfhS0UVgWRGWAFuvlZ6fbnYsgsSoi','DOCTOR','active',NULL),(22,'doctor20@dt01.com','$2a$10$e5XdVerYvz0fhNrldzNKIueqi5doSzxtzNUyWz0bpTHZWGrM34O0e','DOCTOR','active',NULL),(23,'doctor21@dt01.com','$2a$10$A/OSuwvUnmlSO4EUEfJUW.X4TeKvrzr99958/WTTGps8xEBkyvdg.','DOCTOR','active',NULL),(24,'doctor22@dt01.com','$2a$10$bCExXO.RyDqZ4ux/CTyN1e0Evqrc0XMIHIIlEg/4NZquj091C/bHe','DOCTOR','active',NULL),(25,'doctor23@dt01.com','$2a$10$WcdvAdmW9rfAclHX13lYH.D4.bMKimMizdiS3NcBaS2NZSkzOi2fC','DOCTOR','active',NULL),(26,'doctor24@dt01.com','$2a$10$hKaMwTLMj/0pR/mS1hz2AOLH3buTAPXXYZUxVx1fhCgRva6E.lBty','DOCTOR','active',NULL),(27,'doctor25@dt01.com','$2a$10$FK3wsOFubIstJ/K4SieMkuEC2gB5C6SF1/hSI11ZIwC00/1VhGhTa','DOCTOR','active',NULL),(28,'doctor26@dt01.com','$2a$10$YxVu/UBy/EQLLYbo.dc6HupycBbnadv.rkPbTZSNQseT0DTn.L8xq','DOCTOR','active',NULL),(29,'doctor27@dt01.com','$2a$10$K9dnBs84WKENKlIM0ZK7HuyB5dcxJP3p3wtvsC2L.m1JX0XMq8Cuy','DOCTOR','active',NULL),(30,'doctor28@dt01.com','$2a$10$7yt8KfwZPmHC.IkaG.Ix6OIDb7XtJgPpXWHk5JKBWbeB8RY0kifyK','DOCTOR','active',NULL),(31,'doctor29@dt01.com','$2a$10$SpreM1s89hP6ZLNULBjJYeU4gu3vF6gKslMvdKyxTht14eKWCS.bq','DOCTOR','active',NULL),(32,'doctor30@dt01.com','$2a$10$feovLHnbfuInvJnpSltv1OJ4ZZhYoFM9URkkUebVYVt6AgWaOFE1e','DOCTOR','active',NULL),(33,'thungocz123@gmail.com','$2a$10$XHpQL.Ch5KbhUZgCcyw8re4bbhqOSpOZN61PG5XGXsUpX7wQr0yna','PATIENT','active','112615300267853566774');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-16 23:35:27
