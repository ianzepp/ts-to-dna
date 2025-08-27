const apiResponse: string = "Successfully processed user authentication request. Token expires in 3600 seconds. User permissions include: read, write, admin. Session ID: abc123def456. Please store this securely.";

function logMessage(message: string): void {
  const timestamp = "2024-01-15T10:30:00.000Z";
  console.log("[" + timestamp + "] " + message);
}

logMessage(apiResponse);