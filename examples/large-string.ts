const config: string = "{
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "production_db",
    "username": "admin",
    "password": "secure_password_123",
    "connectionPool": {
      "min": 5,
      "max": 20,
      "timeout": 30000
    }
  },
  "api": {
    "version": "v2.1.0",
    "endpoints": [
      {"path": "/users", "method": "GET", "auth": true},
      {"path": "/users", "method": "POST", "auth": true},
      {"path": "/users/:id", "method": "PUT", "auth": true},
      {"path": "/users/:id", "method": "DELETE", "auth": true},
      {"path": "/auth/login", "method": "POST", "auth": false},
      {"path": "/auth/refresh", "method": "POST", "auth": true}
    ],
    "middleware": ["cors", "helmet", "rateLimit"],
    "security": {
      "jwtSecret": "ultra_secure_jwt_secret_key_for_production",
      "bcryptRounds": 12,
      "sessionTimeout": 86400
    }
  },
  "features": {
    "enableLogging": true,
    "enableMetrics": true,
    "enableCache": true,
    "cacheTimeout": 3600,
    "enableCompression": true,
    "compressionLevel": 6
  },
  "deployment": {
    "environment": "production",
    "region": "us-east-1",
    "replicas": 3,
    "autoScaling": {
      "enabled": true,
      "minReplicas": 2,
      "maxReplicas": 10,
      "targetCPU": 70
    }
  }
}";

function parseConfig(config: string): object {
  try {
    const parsed = JSON.parse(config);
    console.log("Configuration loaded successfully");
    console.log("Database host:", parsed.database.host);
    console.log("API version:", parsed.api.version);
    console.log("Environment:", parsed.deployment.environment);
    return parsed;
  } catch (error) {
    console.error("Failed to parse configuration:", error);
    throw new Error("Invalid configuration format");
  }
}

const result = parseConfig(config);
console.log("Configuration processed:", typeof config);