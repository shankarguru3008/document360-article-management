// Messages: Common Status Responses
export const commonStatusMessages = {
  invalidBody: "Invalid request. Request body must not be empty.",
  missingEncryptionKey: "ENCRYPTION_PASSPHRASE missing in environment",
  serverError: "Internal Server Error",
  validationError: "Validation Failed",
  missingToken: "No token provided",
  expiredToken: "Token expired, login again",
  invalidToken: "Invalid token provided",
  generalError: "Something went wrong. Please try again after some time."
};

// Messages: Manage Client Responses
export const manageClientstatusMessages = {
  emailAlreadyExists: "Email already exists. Use a different email",
  registrationSuccess: "Client Details Inserted Successfully",
  loginSuccess: "Login Successful",
  invalidUser: "User Not Found",
  incorrectPassword: "Invalid Password Provided",
  tokenUpdated:"Access token updated successfully"
};

// Messages: Article Responses
export const articleMessages = {
  noRecords: "No Records Found",
  recordsFetched: "Articles fetched successfully",
  articleCreated: "Article created successfully",
  articleUpdated: "Article updated successfully",
  articleDeleted: "Article deleted successfully",
  dropdownFetched:"Dropdown values fetched successfully"
};