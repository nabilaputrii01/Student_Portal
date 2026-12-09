-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Generation Time: Dec 09, 2026 at 06:56 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `student_portal`
--

-- --------------------------------------------------------

--
-- Table structure for table `mata_kuliah`
--

CREATE TABLE `mata_kuliah` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `nama_mk` varchar(100) NOT NULL,
  `dosen` varchar(100) NOT NULL,
  `ruangan` varchar(50) NOT NULL,
  `day` enum('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu') NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `catatan` text DEFAULT '{}'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `mata_kuliah`
--

INSERT INTO `mata_kuliah` (`id`, `user_id`, `nama_mk`, `dosen`, `ruangan`, `day`, `start_time`, `end_time`, `catatan`) VALUES
(1, 1, 'Praktikum Teraapan Teori Graf', 'TIM DOSEN', 'E315', 'Senin', '09:30:00', '11:30:00', '{}'),
(2, 1, 'Disain & Manajemen Jaringan Komputer', 'ARIES MUSLIM', 'E213', 'Selasa', '07:30:00', '22:30:00', '{}'),
(3, 1, 'Analisis & Perancangan Sistem Informasi', 'FEBRIANI', 'E213', 'Selasa', '10:30:00', '13:30:00', '{}'),
(4, 1, 'Tatap Muka Penulisan Ilmiah', 'ANISA LORA, FARIDA AMALYA, MURTIWIYATI', 'E227', 'Selasa', '15:30:00', '17:30:00', '{}'),
(5, 1, 'Pemodelan & Visualisasi Data', 'MARIA SRI WULANDARI', 'E346', 'Rabu', '07:30:00', '21:30:00', '{}'),
(6, 1, 'Grafik Komputer & Peng. Citra', 'ACHMAD BENNY MUTIARA QN', 'E226', 'Rabu', '09:30:00', '11:30:00', '{}'),
(8, 1, 'Sistem Berbasis Pengetahuan', 'KOKO BACHRUDIN', 'E247', 'Rabu', '15:30:00', '17:30:00', '{}'),
(9, 1, 'Manajemen Layanan Sistem Informasi', 'ANTONIUS ANGGA KURNIAWAN', 'E247', 'Rabu', '13:30:00', '15:30:00', '{}'),
(10, 1, 'Praktikum Grafik Komputer & Peng. Citra', 'Asisten Lab SI', 'E531', 'Kamis', '07:30:00', '09:30:00', '{}'),
(11, 1, 'Terapan Teori Graf', 'TEAM TEACHING', 'UGTV', 'Jumat', '11:30:00', '15:00:00', '{}'),
(12, 1, 'Praktikum Pemodelan & Visualisasi Data', 'Asisten Lab SI', 'F8531', 'Sabtu', '07:30:00', '09:30:00', '{}'),
(13, 1, 'Praktikum Analisis & Perancangan Sistem Informasi', 'Asisten Lab SI', 'F8427', 'Sabtu', '09:30:00', '11:30:00', '{}');

-- --------------------------------------------------------

--
-- Table structure for table `tugas`
--

CREATE TABLE `tugas` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `id_mk` int(11) DEFAULT NULL,
  `nama_mk` varchar(100) DEFAULT NULL,
  `nama_tugas` varchar(200) NOT NULL,
  `deadline` date NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `completed` tinyint(1) DEFAULT 0,
  `completed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tugas`
--

INSERT INTO `tugas` (`id`, `user_id`, `id_mk`, `nama_mk`, `nama_tugas`, `deadline`, `deskripsi`, `completed`, `completed_at`, `created_at`) VALUES
(4, 1, 5, 'Pemodelan & Visualisasi Data', 'Vclass PVD M12', '2026-07-07', 'membuat visualisi data dengan format PDF', 1, '2026-07-02 17:54:47', '2026-07-02 15:51:36'),
(5, 1, 9, 'Manajemen Layanan Sistem Informasi', 'Google classroom MLSI', '2026-07-08', 'kerjakan studi kasus sesuai dengan materi yang ada', 0, NULL, '2026-07-02 15:53:16'),
(6, 1, 10, 'Praktikum Grafik Komputer & Peng. Citra', 'LA LP M5', '2026-07-09', 'Membuat laporan pendahuluan dan laporan akhir praktikum', 0, NULL, '2026-07-02 15:54:35');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id_user` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id_user`, `nama`, `email`, `password`, `created_at`) VALUES
(1, 'kelompok3', 'kelompok3@gmail.com', '$2y$10$acrvFUFIfUwgFDS7TenS6eCdacFd1CuLhE0RzJxZb3t47LZFYEvqO', '2026-01-18 08:39:06'),
(2, 'kelompok03', 'kelompok03@gmail.com', '$2y$10$cdCXzby0fEp/Y9uieCFZFORpx0eOyMMt98oTYJD88JSllnGBk/7Gi', '2026-07-02 16:25:55');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `mata_kuliah`
--
ALTER TABLE `mata_kuliah`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `tugas`
--
ALTER TABLE `tugas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `id_mk` (`id_mk`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `mata_kuliah`
--
ALTER TABLE `mata_kuliah`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `tugas`
--
ALTER TABLE `tugas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `mata_kuliah`
--
ALTER TABLE `mata_kuliah`
  ADD CONSTRAINT `mata_kuliah_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id_user`) ON DELETE CASCADE;

--
-- Constraints for table `tugas`
--
ALTER TABLE `tugas`
  ADD CONSTRAINT `tugas_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id_user`) ON DELETE CASCADE,
  ADD CONSTRAINT `tugas_ibfk_2` FOREIGN KEY (`id_mk`) REFERENCES `mata_kuliah` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
