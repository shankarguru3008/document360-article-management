// Dependency Imports
import { logError } from "./CommonBL.js";

// Define Custom Error Messages
export async function handleD360Error(error) {
  try {
    const status = error?.response?.status || error?.status || 500;
    const messageFromServer = error?.response?.data || null;

    let statusMessage = "Unexpected Error";

    switch (status) {
      case 400:
        statusMessage = "Bad Request: Invalid or malformed request";
        break;

      case 401:
        statusMessage = "Unauthorized: Missing or invalid API token";
        break;

      case 403:
        statusMessage = "Forbidden: You do not have permission to access this resource";
        break;

      case 404:
        statusMessage = "Not Found: The requested resource does not exist";
        break;

      case 429:
        statusMessage = "Too Many Requests: API rate limit exceeded";
        break;

      case 500:
        statusMessage = "Internal Server Error: Document360 encountered an issue";
        break;

      case 503:
        statusMessage = "Service Unavailable: Document360 is under maintenance or down";
        break;

      default:
        statusMessage = "Unexpected API Error";
    }

    return {
      statusCode: status,
      statusMessage,
      error: messageFromServer || error.message,
    };
  }
  catch (error) {
    throw error;
  }
}

// HANDLE UNCAUGHT EXCEPTIONS
process.on("uncaughtException", async (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);

  try {
    await logError({
      origin: "GLOBAL_HANDLER",
      issueFaced: err.stack,
      method: "uncaughtException",
      route: "N/A",
      requestPayload: "N/A",
      ipAddress: "N/A"
    });
  } catch (logErr) {
    console.error("Error while logging uncaught exception:", logErr);
  }

  process.exit(1); // Mandatory safe exit
});

// HANDLE UNHANDLED PROMISE REJECTIONS
process.on("unhandledRejection", async (reason, promise) => {
  console.error("UNHANDLED REJECTION:", reason);

  try {
    await logError({
      origin: "GLOBAL_HANDLER",
      issueFaced: reason?.stack || reason,
      method: "unhandledRejection",
      route: "N/A",
      requestPayload: "N/A",
      ipAddress: "N/A"
    });
  } catch (logErr) {
    console.error("Error while logging unhandled rejection:", logErr);
  }

  process.exit(1);
});
