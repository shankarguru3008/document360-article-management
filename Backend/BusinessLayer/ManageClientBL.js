// Package Imports
import "dotenv/config";
import jwt from "jsonwebtoken";
import { QueryTypes } from "sequelize";

// Dependencies
import { validateRequest, logError } from "./CommonBL.js";
import { executeQuery, updateAccessTokenInDB } from "../DataAccessLayer/CommonDL.js";
import { commonStatusMessages, manageClientstatusMessages } from "../Util/CommonBO.js";
import { loginSchema, registerClientSchema, updateAccessTokenSchema } from "../Util/ValidatorSchema.js";
import { manageClientQueries } from "../Util/Query.js";
import { getUserIdFromD360 } from "../DataAccessLayer/ArticlesDL.js";

// #region REGISTER CLIENT
export async function registerClient(req, res) {
  const payload = req?.body;
  const route = req?.originalUrl;
  const ipAddress = req?.ip;

  try {
    // #region 1. Validate Request
    const validation = validateRequest(payload, registerClientSchema);

    if (!validation.valid) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.validationError,
        errors: validation?.errors
      });
    }
    // #endregion

    // #region 2. Check Passphrase Availability
    const passphrase = process?.env?.PASSPHRASE;
    if (!passphrase) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.missingEncryptionKey
      });
    }
    // #endregion

    // #region 3. Check if Email Already Exists
    const existingClient = await executeQuery(
      manageClientQueries?.checkIfEmailExists,
      { email: payload?.email },
      QueryTypes.SELECT
    );

    if (existingClient?.length > 0) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: manageClientstatusMessages?.emailAlreadyExists
      });
    }
    // #endregion

    // #region 4. Get the user id
    let user;
    try {
      const userDetails = await getUserIdFromD360(payload?.accessToken)

      const userDetailsResult = userDetails?.data?.result;

      // Find user with matching email_id
      user = userDetailsResult.find(
        (u) => u?.email_id?.toLowerCase() === payload?.email?.toLowerCase()
      );

      if (!user || !user?.user_id) {
        return res.status(400).json({
          statusCode: 400,
          statusMessage: "Email not found in Document360",
        });
      }
    }
    catch (error) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.invalidToken,
      });
    }
    // #endregion

    // #region 5. Insert Client Record
    await executeQuery(
      manageClientQueries?.insertClientDetails,
      {
        name: payload?.name,
        email: payload?.email,
        userId: user?.user_id,
        password: payload?.password,
        passkey: await generatePasskey(),
        accessToken: payload?.accessToken,
        userId: user?.user_id,
        pp: passphrase
      },
      QueryTypes.INSERT
    );
    // #endregion

    // #region 6. Success Response
    return res.status(200).json({
      statusCode: 200,
      statusMessage: manageClientstatusMessages?.registrationSuccess
    });
    // #endregion
  }

  // #region 7. Error Handling
  catch (error) {
    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ManageClientBL",
      issueFaced: error?.stack,
      method: "registerClient",
      route,
      requestPayload: JSON.stringify(payload),
      ipAddress
    });

    return res.status(500).json({
      statusCode: 500,
      statusMessage: "Internal Server Error",
      error: error?.message
    });
  }
  // #endregion
}
// #endregion REGISTER CLIENT

// #region CLIENT LOGIN
export async function clientLogin(req, res) {
  const payload = req?.body;
  const route = req?.originalUrl;
  const ipAddress = req?.ip;

  try {
    // #region 1. Validate Request
    const validation = validateRequest(payload, loginSchema);

    if (!validation.valid) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.validationError,
        errors: validation?.errors
      });
    }
    // #endregion

    // #region 2. Check Passphrase Availability
    const passphrase = process?.env?.PASSPHRASE;
    if (!passphrase) {
      return res.status(500).json({
        statusCode: 500,
        statusMessage: commonStatusMessages?.missingEncryptionKey
      });
    }
    // #endregion

    // #region 3. Fetch User by Email
    const userData = await executeQuery(
      manageClientQueries?.checkIfEmailExistsWithPassword,
      { email: payload?.email, pp: passphrase },
      QueryTypes.SELECT
    );

    if (userData?.length === 0) {
      return res.status(404).json({
        statusCode: 404,
        statusMessage: manageClientstatusMessages?.invalidUser
      });
    }

    const user = userData[0];
    const decryptedPassword = user?.decryptedPassword;
    // #endregion

    // #region 4. Validate Password
    if (decryptedPassword !== payload?.password) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: manageClientstatusMessages?.incorrectPassword
      });
    }
    // #endregion

    // #region 5. Generate JWT Token
    const token = jwt.sign(
      {
        manageClientId: user?.manageClientId,
        name: user?.name,
        email: user?.email,
        userId: user?.userId,
        accessToken: user?.accessToken,
        passkey: user?.passkey
      },
      process.env.JWT_SECRET,
      { expiresIn: "45m" }
    );
    // #endregion

    // #region 6. Success Response
    return res.status(200).json({
      statusCode: 200,
      statusMessage: manageClientstatusMessages?.loginSuccess,
      token
    });
    // #endregion
  }

  // #region 7. Error Handling
  catch (error) {
    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ManageClientBL",
      issueFaced: error?.stack,
      method: "clientLogin",
      route,
      requestPayload: JSON.stringify(payload),
      ipAddress
    });

    return res.status(500).json({
      statusCode: 500,
      statusMessage: commonStatusMessages?.serverError,
      error: error?.message
    });
  }
  // #endregion
}
// #endregion CLIENT LOGIN

// #region GENERATE PASSKEY
async function generatePasskey(length = 8) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let passkey = "";

  for (let i = 0; i < length; i++) {
    passkey += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return passkey;
}
// #endregion GENERATE PASSKEY

// #region Update Access Token
export async function updateAccessToken(req, res) {
  try {
    const payload = req.body;

    // 1. Validate using AJV
    const validation = validateRequest(payload, updateAccessTokenSchema);

    if (!validation.valid) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages.validationError,
        errors: validation.errors
      });
    }

    let manageClientId = req?.body?.user?.manageClientId;
    let newToken = payload?.newToken

    // Ensure encryption key exists
    const passphrase = process.env.PASSPHRASE;
    if (!passphrase) {
      return res.status(500).json({
        statusCode: 500,
        statusMessage: commonStatusMessages.missingEncryptionKey
      });
    }

    // 2. Update in DB
    await updateAccessTokenInDB({
      manageClientId,
      newToken,
      passphrase
    });

    // 3. Generate JWT Token
    const updatedToken = jwt.sign(
      {
        manageClientId: req?.body?.user?.manageClientId,
        name: req?.body?.user?.name,
        email: req?.body?.user?.email,
        userId: req?.body?.user?.userId,
        accessToken: newToken,
        passkey: req?.body?.user?.passkey
      },
      process.env.JWT_SECRET,
      { expiresIn: "45m" }
    );

    return res.status(200).json({
      statusCode: 200,
      statusMessage: manageClientstatusMessages?.tokenUpdated,
      data:{
        token: updatedToken
      }
    });

  } catch (error) {
    console.error("Error in updateAccessToken:", error);

    await logError({
      manageClientId: req?.body?.manageClientId || null,
      origin: "ManageClientBL",
      issueFaced: error.message,
      method: "updateAccessToken",
      route: req?.originalUrl,
      requestPayload: JSON.stringify(req?.body),
      ipAddress: req?.ip
    });

    return res.status(500).json({
      statusCode: 500,
      statusMessage: commonStatusMessages.serverError
    });
  }
}
// #endregion