<?php
// Vault-x — database connection
// Replace these placeholders with your own credentials.
// Do NOT commit real credentials to version control — use environment
// variables or a .env file excluded via .gitignore in production.


$host = "localhost";
$user = "root";
$pass = "";
$dbname = "vaultx";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die(json_encode([
        "status"=>"error",
        "message"=>$conn->connect_error
    ]));
}

$conn->set_charset("utf8mb4");

?>
