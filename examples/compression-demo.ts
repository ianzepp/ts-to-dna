function processUserAuthentication(userCredentials: string, authenticationConfiguration: object): boolean {
  const validationResult = validateUserCredentials(userCredentials);
  const configurationManager = new AuthenticationConfigurationManager();
  const authenticationHandler = configurationManager.createAuthenticationHandler(authenticationConfiguration);
  
  if (validationResult.isValid) {
    const userSession = authenticationHandler.createUserSession(userCredentials);
    const sessionManager = new UserSessionManager();
    sessionManager.registerUserSession(userSession);
    console.log("User authentication successful");
    return true;
  } else {
    console.log("User authentication failed");
    return false;
  }
}

function validateUserCredentials(credentials: string): object {
  const credentialValidator = new CredentialValidator();
  return credentialValidator.validateCredentials(credentials);
}

class AuthenticationConfigurationManager {
  createAuthenticationHandler(configuration: object): object {
    return new AuthenticationHandler(configuration);
  }
}

class AuthenticationHandler {
  constructor(private authConfiguration: object) {}
  
  createUserSession(userCredentials: string): object {
    return { credentials: userCredentials, timestamp: Date.now() };
  }
}

class UserSessionManager {
  registerUserSession(userSession: object): void {
    console.log("Session registered:", userSession);
  }
}

class CredentialValidator {
  validateCredentials(credentials: string): object {
    return { isValid: credentials.length > 0 };
  }
}