// Module Imports
import Ajv from "ajv";
import { QueryTypes } from "sequelize";

// Dependency Imports
import { executeQuery } from "../DataAccessLayer/CommonDL.js";
import { commonQueries } from "../Util/Query.js";

const ajv = new Ajv({ allErrors: true });

// Request validator
export function validateRequest(payload, schema) {
  try {
    const validate = ajv.compile(schema);
    const valid = validate(payload);

    if (!valid) {
      const errors = validate.errors.map(e =>
        `${e.instancePath || "/"} ${e.message}`
      );

      return { valid: false, errors };
    }

    return { valid: true, errors: [] };
  }
  catch (error) {
    throw error
  }
}

// Error Logger
export async function logError(errorObj = {}) {
  try {
    const {
      manageClientId = null,
      origin = null,
      issueFaced = null,
      method = null,
      route = null,
      requestPayload = null,
      ipAddress = null
    } = errorObj;

    const query = commonQueries?.insertErrorLogs;

    await executeQuery(
      query,
      {
        manageClientId,
        origin,
        issueFaced,
        method,
        route,
        requestPayload,
        ipAddress
      },
      QueryTypes.INSERT
    );

  } catch (err) {
    console.error("Error logging failed:", err.message);
    throw err;
  }
}