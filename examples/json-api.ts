const userProfile = {"id": 12345, "name": "Alice Johnson", "email": "alice@example.com", "status": "active", "permissions": ["read", "write", "admin"], "metadata": {"created": "2024-01-15", "lastLogin": "2024-01-20"}};

const apiResponse = {"status": "success", "data": userProfile, "message": "User retrieved successfully", "timestamp": "2024-01-20T15:30:00Z"};

function processUser(user: object): boolean {
  console.log("Processing user:", user);
  return true;
}

function sendResponse(response: object): void {
  console.log("API Response:", response);
}

const result = processUser(userProfile);
sendResponse(apiResponse);