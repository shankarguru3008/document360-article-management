// #region Package and Module Imports
import { Sequelize, QueryTypes } from "sequelize";
import dotenv from "dotenv";

import { manageClientQueries } from "../Util/Query.js";

dotenv.config();
// #endregion

// #region Sequelize Initialization
export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_SERVER,
    dialect: "mssql",
    dialectOptions: {
      options: {
        trustServerCertificate: true
      }
    },
    logging: false
  }
);
// #endregion

// #region Execute Query Helper
/**
 * Executes a raw SQL query using Sequelize.
 *
 * @param {string} query - SQL query string
 * @param {object} replacements - Parameterized query values
 * @param {QueryTypes} type - Query type (SELECT, INSERT, UPDATE, DELETE)
 */

export async function executeQuery(query, replacements = {}, type = QueryTypes.SELECT) {
  try {
    const result = await sequelize.query(query, {
      replacements,
      type
    });

    return result;
  } 
  catch (err) {
    console.error("Sequelize DB Error:", err);
    throw new Error("Database operation failed: " + err.message);
  }
}
// #endregion

// #region Update Access Token
export async function updateAccessTokenInDB({ manageClientId, newToken, passphrase }) {
  try {
    const [result] = await sequelize.query(manageClientQueries.updateAccessToken, {
      replacements: {
        manageClientId,
        newToken,
        pp: passphrase
      }
    });

    return result;
  } catch (error) {
    console.error("Error updating access token:", error);
    throw error;
  }
}
// endregion