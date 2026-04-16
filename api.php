<?php
header("Content-Type: application/json; charset=UTF-8");

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? ($_POST['action'] ?? '');

if ($method == 'GET' && $action === 'news') {
    $rssUrl = 'https://news.google.com/rss?hl=pl&gl=PL&ceid=PL:pl';
    $xml = @simplexml_load_file($rssUrl);
    if ($xml === false) {
        echo json_encode(["error" => "Błąd pobierania RSS Google News"]);
        exit();
    }
    $news = [];
    $i = 0;
    foreach ($xml->channel->item as $item) {
        if ($i >= 5) break;
        $ts = strtotime((string)$item->pubDate);
        $diff = time() - $ts;
        if ($diff < 3600) { $timeStr = floor($diff/60) . ' min temu'; }
        elseif ($diff < 86400) { $timeStr = floor($diff/3600) . ' godz. temu'; }
        else { $timeStr = date('d.m.Y', $ts); }
        
        $img = "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80";
        if (preg_match('/<img[^>]+src=[\'"]([^\'"]+)[\'"][^>]*>/i', (string)$item->description, $matches)) {
            $img = $matches[1];
        }
        // Google News titles sometimes have format "Tytuł artykułu - Nazwa Serwisu"
        $encodedTitle = (string)$item->title;
        $news[] = [
            "title" => $encodedTitle,
            "link" => (string)$item->link,
            "time" => $timeStr,
            "img" => $img
        ];
        $i++;
    }
    echo json_encode($news);
    exit();
}

// ========== KONFIGURACJA BAZY DANYCH ==========
$envPath = __DIR__ . '/.env';
$env = file_exists($envPath) ? parse_ini_file($envPath) : [];
if (!is_array($env)) $env = [];

$host = $env['DB_HOST'] ?? "localhost";
$db_name = $env['DB_NAME'] ?? "dashboard_db";
$username = $env['DB_USER'] ?? "root";
$password = $env['DB_PASS'] ?? "";
// ==============================================

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name . ";charset=utf8", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $exception) {
    // Jeśli nie można się połączyć (np. brak ustawionej bazy lokalnie), wysyłamy błąd HTTP 500
    http_response_code(500);
    echo json_encode(array("error" => "Connection error: " . $exception->getMessage()));
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    // Pobieranie wpisów
    try {
        $stmt = $conn->prepare("SELECT * FROM tasks ORDER BY created_at DESC");
        $stmt->execute();
        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($tasks);
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
} elseif ($method == 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'add') {
        $title = $_POST['title'] ?? '';
        if (!empty($title)) {
            $stmt = $conn->prepare("INSERT INTO tasks (title) VALUES (:title)");
            $stmt->bindParam(':title', $title);
            if ($stmt->execute()) {
                echo json_encode(["success" => true, "id" => $conn->lastInsertId()]);
            }
        }
    } elseif ($action === 'toggle') {
        $id = $_POST['id'] ?? 0;
        $is_completed = $_POST['is_completed'] ?? 0;
        if ($id) {
            $stmt = $conn->prepare("UPDATE tasks SET is_completed = :status WHERE id = :id");
            $stmt->bindParam(':status', $is_completed);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            echo json_encode(["success" => true]);
        }
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? 0;
        if ($id) {
            $stmt = $conn->prepare("DELETE FROM tasks WHERE id = :id");
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            echo json_encode(["success" => true]);
        }
    } else {
        echo json_encode(["error" => "Invalid action"]);
    }
}
?>
