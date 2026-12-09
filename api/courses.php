<?php
// courses.php
require_once __DIR__ . '/config.php';

$database = new Database();
$db = $database->getConnection();

// GET mata_kuliah by user_id
if ($_SERVER['REQUEST_METHOD'] == 'GET' && isset($_GET['user_id'])) {
    $user_id = $_GET['user_id'];
    
    $query = "SELECT * FROM mata_kuliah WHERE user_id = :user_id ORDER BY 
              FIELD(day, 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'), 
              start_time";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":user_id", $user_id);
    $stmt->execute();
    
    $mata_kuliah = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $course = [
            'id' => (int)$row['id'],
            'user_id' => (int)$row['user_id'],
            'name' => $row['nama_mk'],
            'lecturer' => $row['dosen'],
            'room' => $row['ruangan'],
            'day' => $row['day'],
            'start_time' => $row['start_time'],
            'end_time' => $row['end_time'],
            'notes' => $row['catatan'] ? json_decode($row['catatan'], true) : []
        ];
        $mata_kuliah[] = $course;
    }
    
    jsonResponse($mata_kuliah);
    exit;
}

// POST new mata_kuliah
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    if (!$data) {
        jsonResponse(["error" => "Data JSON tidak valid"], 400);
        exit;
    }
    
    $user_id = isset($data['userId']) ? (int)$data['userId'] : null;
    $nama_mk = isset($data['name']) ? trim($data['name']) : null;
    $dosen = isset($data['lecturer']) ? trim($data['lecturer']) : null;
    $ruangan = isset($data['room']) ? trim($data['room']) : null;
    $day = isset($data['day']) ? $data['day'] : null;
    $start_time = isset($data['startTime']) ? $data['startTime'] : null;
    $end_time = isset($data['endTime']) ? $data['endTime'] : null;

    if (!$user_id || !$nama_mk || !$dosen || !$ruangan || !$day || !$start_time || !$end_time) {
        jsonResponse(["error" => "Semua field harus diisi"], 400);
        exit;
    }
    
    $query = "INSERT INTO mata_kuliah SET 
              user_id=:user_id, nama_mk=:nama_mk, dosen=:dosen, ruangan=:ruangan, 
              day=:day, start_time=:start_time, end_time=:end_time, catatan='{}'";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":user_id", $user_id);
    $stmt->bindParam(":nama_mk", $nama_mk);
    $stmt->bindParam(":dosen", $dosen);
    $stmt->bindParam(":ruangan", $ruangan);
    $stmt->bindParam(":day", $day);
    $stmt->bindParam(":start_time", $start_time);
    $stmt->bindParam(":end_time", $end_time);
    
    if ($stmt->execute()) {
        jsonResponse([
            "message" => "Mata kuliah berhasil ditambahkan", 
            "courseId" => (int)$db->lastInsertId()
        ]);
    } else {
        $errorInfo = $stmt->errorInfo();
        jsonResponse(["error" => "Gagal menambah mata kuliah: " . $errorInfo[2]], 400);
    }
    exit;
}

// PUT update mata_kuliah
if ($_SERVER['REQUEST_METHOD'] == 'PUT' && isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    if (!$data) {
        jsonResponse(["error" => "Data JSON tidak valid"], 400);
        exit;
    }
    
    $nama_mk = isset($data['name']) ? trim($data['name']) : null;
    $dosen = isset($data['lecturer']) ? trim($data['lecturer']) : null;
    $ruangan = isset($data['room']) ? trim($data['room']) : null;
    $day = isset($data['day']) ? $data['day'] : null;
    $start_time = isset($data['startTime']) ? $data['startTime'] : null;
    $end_time = isset($data['endTime']) ? $data['endTime'] : null;
    $catatan = isset($data['notes']) ? json_encode($data['notes']) : '{}';

    if (!$nama_mk || !$dosen || !$ruangan || !$day || !$start_time || !$end_time) {
        jsonResponse(["error" => "Semua field harus diisi"], 400);
        exit;
    }
    
    $query = "UPDATE mata_kuliah SET 
              nama_mk=:nama_mk, dosen=:dosen, ruangan=:ruangan, day=:day, 
              start_time=:start_time, end_time=:end_time, catatan=:catatan 
              WHERE id=:id";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":id", $id);
    $stmt->bindParam(":nama_mk", $nama_mk);
    $stmt->bindParam(":dosen", $dosen);
    $stmt->bindParam(":ruangan", $ruangan);
    $stmt->bindParam(":day", $day);
    $stmt->bindParam(":start_time", $start_time);
    $stmt->bindParam(":end_time", $end_time);
    $stmt->bindParam(":catatan", $catatan);
    
    if ($stmt->execute()) {
        jsonResponse(["message" => "Mata kuliah berhasil diperbarui"]);
    } else {
        $errorInfo = $stmt->errorInfo();
        jsonResponse(["error" => "Gagal memperbarui mata kuliah: " . $errorInfo[2]], 400);
    }
    exit;
}

// DELETE mata_kuliah
if ($_SERVER['REQUEST_METHOD'] == 'DELETE' && isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    
    $query = "DELETE FROM mata_kuliah WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":id", $id);
    
    if ($stmt->execute()) {
        jsonResponse(["message" => "Mata kuliah berhasil dihapus"]);
    } else {
        $errorInfo = $stmt->errorInfo();
        jsonResponse(["error" => "Gagal menghapus mata kuliah: " . $errorInfo[2]], 400);
    }
    exit;
}

// Jika method tidak dikenali
jsonResponse(["error" => "Method tidak diizinkan"], 405);
?>