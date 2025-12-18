-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: driving_school_db
-- ------------------------------------------------------
-- Server version	8.0.43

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
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slot_id` int NOT NULL,
  `client_id` int NOT NULL,
  `booking_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  PRIMARY KEY (`id`),
  KEY `slot_id` (`slot_id`),
  KEY `client_id` (`client_id`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`slot_id`) REFERENCES `scheduleslots` (`id`),
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,1,2,'2025-12-11 14:07:58','cancelled'),(2,3,2,'2025-12-11 15:39:39','pending'),(3,6,2,'2025-12-11 17:21:03','Pending'),(4,11,2,'2025-12-16 18:44:15','Pending'),(5,10,23,'2025-12-16 18:44:51','Pending'),(6,12,23,'2025-12-16 19:00:45','Pending'),(7,16,23,'2025-12-16 19:32:25','Pending');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheduleslots`
--

DROP TABLE IF EXISTS `scheduleslots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scheduleslots` (
  `id` int NOT NULL AUTO_INCREMENT,
  `instructor_id` int NOT NULL,
  `vehicle_id` int NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL,
  `is_available` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_slot` (`instructor_id`,`start_time`),
  KEY `vehicle_id` (`vehicle_id`),
  CONSTRAINT `scheduleslots_ibfk_1` FOREIGN KEY (`instructor_id`) REFERENCES `users` (`id`),
  CONSTRAINT `scheduleslots_ibfk_2` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheduleslots`
--

LOCK TABLES `scheduleslots` WRITE;
/*!40000 ALTER TABLE `scheduleslots` DISABLE KEYS */;
INSERT INTO `scheduleslots` VALUES (1,3,1,'2025-12-15 10:00:00','2025-12-15 11:00:00',1),(3,3,1,'2025-12-12 09:00:00','2025-12-12 10:00:00',0),(6,3,1,'2025-12-12 12:00:00','2025-12-12 13:00:00',0),(10,3,1,'2025-12-12 10:00:00','2025-12-12 11:00:00',0),(11,3,1,'2025-12-12 08:00:00','2025-12-12 20:00:00',0),(12,22,4,'2025-12-12 12:00:00','2025-12-12 13:00:00',0),(16,22,4,'2025-12-12 13:00:00','2025-12-12 14:00:00',0),(17,22,4,'2025-12-12 14:00:00','2025-12-12 15:00:00',1);
/*!40000 ALTER TABLE `scheduleslots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('Admin','Instructor','Client') NOT NULL,
  `vehicle_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin','$2b$10$XXSCk27sUckjVk6PXPvZ.uBTEAX3.CcUCfeq3bxfTZ7n6crfypP6u','Admin',NULL),(2,'client1','$2b$10$uQeqVvaef3TyBES0L1oHeuvXOZ8nojTsdU6B8g03haUFn0Qi.d0TS','Client',NULL),(3,'instructor1','$2b$10$3KlOL4N8fnKcMaOAgLzj4.O5ysXEC0pcnR4t0pQ.07iHiupF.w98a','Instructor',5),(9,'Адмін','$2b$10$1RQbkYJPMAP0e.T3hevNQ.GzMaKshl79isQqQjcwQjhDUdf6IrKWu','Admin',NULL),(10,'client','$2b$10$9Sde91xazqjhxLkDrQzGH.GA8/hfPVqPDC.6/jg6.xUrQz/wSkgKq','Client',NULL),(22,'instructor2','$2b$10$M9VsfkRyFeVES5UDngmiweFlGfmg6xU4yYHqiBhWjRlJM0/S0F70S','Instructor',5),(23,'client2','$2b$10$moe.W3O57ikokEA891X7iOioh1uMTptmS3xj0u2aEl4kN4D4fbfgC','Client',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vehicles`
--

DROP TABLE IF EXISTS `vehicles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `make` varchar(50) DEFAULT NULL,
  `model` varchar(50) DEFAULT NULL,
  `license_plate` varchar(20) NOT NULL,
  `status` enum('Available','In Maintenance') DEFAULT 'Available',
  `instructor_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `license_plate` (`license_plate`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vehicles`
--

LOCK TABLES `vehicles` WRITE;
/*!40000 ALTER TABLE `vehicles` DISABLE KEYS */;
INSERT INTO `vehicles` VALUES (1,'Toyota',NULL,'AA1234BB','Available',NULL),(4,'skoda','','BC5678CB','Available',NULL),(5,'NISSAN','','AA0001AA','Available',NULL);
/*!40000 ALTER TABLE `vehicles` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

