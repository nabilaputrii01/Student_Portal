<?php
// tasks.php
require_once __DIR__ . '/config.php';

$database = new Database();
$db = $database->getConnection();

// GET tugas by user_id
if ($_SERVER['REQUEST_METHOD'] == 'GET' && isset($_GET['user_id'])) {
    $user_id = (int)$_GET['user_id'];
    
    $query = "SELECT * FROM tugas WHERE user_id = :user_id ORDER BY completed ASC, deadline ASC";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":user_id", $user_id);
    $stmt->execute();
    
    $tugas = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $tasks = [];
    foreach ($tugas as $task) {
        $tasks[] = [
            'id' => (int)$task['id'],
            'user_id' => (int)$task['user_id'],
            'title' => $task['nama_tugas'],
            'course_id' => $task['id_mk'] ? (int)$task['id_mk'] : null,
            'course_name' => $task['nama_mk'],
            'deadline' => $task['deadline'],
            'description' => $task['deskripsi'],
            'completed' => (bool)$task['completed'],
            'completed_at' => $task['completed_at'],
            'created_at' => $task['created_at']
        ];
    }
    
    jsonResponse($tasks);
    exit;
}

// POST new task
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    if (!$data) {
        jsonResponse(["error" => "Data JSON tidak valid"], 400);
        exit;
    }
    
    $user_id = isset($data['userId']) ? (int)$data['userId'] : null;
    $nama_tugas = isset($data['title']) ? trim($data['title']) : null;
    $id_mk = isset($data['courseId']) && $data['courseId'] ? (int)$data['courseId'] : null;
    $nama_mk = isset($data['courseName']) ? trim($data['courseName']) : '';
    $deadline = isset($data['deadline']) ? $data['deadline'] : null;
    $deskripsi = isset($data['description']) ? trim($data['description']) : '';

    if (!$user_id || !$nama_tugas || !$deadline) {
        jsonResponse(["error" => "User ID, judul, dan deadline wajib diisi"], 400);
        exit;
    }
    
    $query = "INSERT INTO tugas SET 
              user_id=:user_id, nama_tugas=:nama_tugas, id_mk=:id_mk, 
              nama_mk=:nama_mk, deadline=:deadline, deskripsi=:deskripsi,
              created_at=NOW()";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(":user_id", $user_id);
    $stmt->bindParam(":nama_tugas", $nama_tugas);
    $stmt->bindParam(":id_mk", $id_mk);
    $stmt->bindParam(":nama_mk", $nama_mk);
    $stmt->bindParam(":deadline", $deadline);
    $stmt->bindParam(":deskripsi", $deskripsi);
    
    if ($stmt->execute()) {
        jsonResponse([
            "message" => "Tugas berhasil ditambahkan", 
            "taskId" => (int)$db->lastInsertId()
        ]);
    } else {
        $errorInfo = $stmt->errorInfo();
        jsonResponse(["error" => "Gagal menambah tugas: " . $errorInfo[2]], 400);
    }
    exit;
}

// PUT toggle task completion
if ($_SERVER['REQUEST_METHOD'] == 'PUT' && isset($_GET['id']) && isset($_GET['action'])) {
    if ($_GET['action'] == 'toggle') {
        $id = (int)$_GET['id'];
        
        // Get current task status
        $query = "SELECT completed FROM tugas WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        
        if ($stmt->rowCount() == 1) {
            $task = $stmt->fetch(PDO::FETCH_ASSOC);
            $new_completed = $task['completed'] ? 0 : 1;
            $completed_at = $new_completed ? date('Y-m-d H:i:s') : null;
            
            $query = "UPDATE tugas SET completed = :completed, completed_at = :completed_at WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(":id", $id);
            $stmt->bindParam(":completed", $new_completed);
            $stmt->bindParam(":completed_at", $completed_at);
            
            if ($stmt->execute()) {
                jsonResponse([
                    "message" => "Status tugas diperbarui", 
                    "completed" => (bool)$new_completed
                ]);
            } else {
                $errorInfo = $stmt->errorInfo();
                jsonResponse(["error" => "Gagal memperbarui status: " . $errorInfo[2]], 400);
            }
        } else {
            jsonResponse(["error" => "Tugas tidak ditemukan"], 404);
        }
    }
    exit;
}

// DELETE task
if ($_SERVER['REQUEST_METHOD'] == 'DELETE' && isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    
    $query = "DELETE FROM tugas WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":id", $id);
    
    if ($stmt->execute()) {
        jsonResponse(["message" => "Tugas berhasil dihapus"]);
    } else {
        $errorInfo = $stmt->errorInfo();
        jsonResponse(["error" => "Gagal menghapus tugas: " . $errorInfo[2]], 400);
    }
    exit;
}

// Jika method tidak dikenali
jsonResponse(["error" => "Method tidak diizinkan"], 405);
?>