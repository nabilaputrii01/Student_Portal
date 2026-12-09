<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    if (!$data) {
        jsonResponse(["error" => "Data JSON tidak valid"], 400);
    }
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (isset($data['action'])) {
        if ($data['action'] == 'signup') {
            // ⭐ GUNAKAN 'nama' BUKAN 'name'
            $nama = isset($data['nama']) ? trim($data['nama']) : null;
            $email = isset($data['email']) ? trim($data['email']) : null;
            $password = isset($data['password']) ? $data['password'] : null;

            if (!$nama || !$email || !$password) {
                jsonResponse(["error" => "Semua field harus diisi"], 400);
            }

            // Check if email already exists
            $checkQuery = "SELECT id_user FROM user WHERE email = :email";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->bindParam(":email", $email);
            $checkStmt->execute();
            
            if ($checkStmt->rowCount() > 0) {
                jsonResponse(["error" => "Email sudah terdaftar"], 400);
            }
            
            $hashedPassword = hashPassword($password);
            
            $query = "INSERT INTO user SET nama=:nama, email=:email, password=:password, created_at=NOW()";
            $stmt = $db->prepare($query);
            $stmt->bindParam(":nama", $nama);
            $stmt->bindParam(":email", $email);
            $stmt->bindParam(":password", $hashedPassword);
            
            if ($stmt->execute()) {
                jsonResponse(["message" => "Pendaftaran berhasil! Silakan login."]);
            } else {
                $errorInfo = $stmt->errorInfo();
                jsonResponse(["error" => "Gagal mendaftar: " . $errorInfo[2]], 400);
            }
            
        } elseif ($data['action'] == 'login') {
            $email = isset($data['email']) ? trim($data['email']) : null;
            $password = isset($data['password']) ? $data['password'] : null;

            if (!$email || !$password) {
                jsonResponse(["error" => "Email dan password harus diisi"], 400);
            }
            
            // ⭐ PASTIKAN SELECT FIELD 'nama' (bukan 'name')
            $query = "SELECT id_user as id, nama, email, password, created_at FROM user WHERE email = :email";
            $stmt = $db->prepare($query);
            $stmt->bindParam(":email", $email);
            $stmt->execute();
            
            if ($stmt->rowCount() == 1) {
                $user = $stmt->fetch(PDO::FETCH_ASSOC);
                if (verifyPassword($password, $user['password'])) {
                    unset($user['password']);
                    
                    // ⭐⭐ RESPONSE YANG BENAR - PASTIKAN ADA FIELD 'nama' ⭐⭐
                    jsonResponse([
                        "message" => "Login berhasil!",
                        "user" => [
                            "id" => (int)$user['id'],
                            "nama" => $user['nama'], // ⭐ INI YANG PENTING!
                            "email" => $user['email'],
                            "created_at" => $user['created_at']
                        ]
                    ]);
                } else {
                    jsonResponse(["error" => "Password salah"], 401);
                }
            } else {
                jsonResponse(["error" => "Email tidak ditemukan"], 401);
            }
        } else {
            jsonResponse(["error" => "Action tidak valid"], 400);
        }
    } else {
        jsonResponse(["error" => "Action tidak ditemukan"], 400);
    }
} else {
    jsonResponse(["error" => "Method tidak diizinkan"], 405);
}
?>