const databaseConfig = {"host": "localhost", "port": 5432, "database": "production", "user": "admin", "password": "secure123", "timeout": 30000, "pool": {"min": 5, "max": 20}};

const apiConfig = {"version": "v2.1.0", "baseUrl": "https://api.example.com", "endpoints": [{"path": "/users", "method": "GET"}, {"path": "/auth", "method": "POST"}], "security": {"enabled": true, "token": "jwt_secret_key"}};

const appSettings = {"environment": "production", "debug": false, "logging": {"enabled": true, "level": "info"}, "features": {"compression": true, "cache": true}};

class ConfigManager {
  constructor(private config: object) {}
  
  getDatabase(): object {
    return databaseConfig;
  }
  
  getAPI(): object {
    return apiConfig;
  }
  
  getSettings(): object {
    return appSettings;
  }
}

const manager = new ConfigManager(databaseConfig);
console.log("Database:", manager.getDatabase());
console.log("API:", manager.getAPI());
console.log("Settings:", manager.getSettings());