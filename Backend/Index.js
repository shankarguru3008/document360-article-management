// #region Package Imports
import express from "express";
import "dotenv/config";
import jwt from "jsonwebtoken";
// #endregion

// #region Dependency Imports
import Doc360Router from "./Router/Doc360Router.js";
import { commonStatusMessages } from "./Util/CommonBO.js";
// #endregion

// #region App Setup
const app = express();
app.use(express.json());

// ---- CORS ENABLED FOR ALL ORIGINS ----
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }
    next();
});


// Read port from env
const port = Number(process?.env?.PORT) || 8080;
// #endregion

// #region GLOBAL MIDDLEWARE
function middleware(req, res, next) {
    try {
        // #region 1. Validate Request Body
        if (
            !req?.body ||
            typeof req?.body !== "object" ||
            Array.isArray(req?.body) ||
            Object.keys(req?.body)?.length === 0
        ) {
            return res.status(400).json({
                statusCode: 400,
                statusMessage: commonStatusMessages?.invalidBody
            });
        }
        // #endregion

        // #region 2. Define Open Routes (No Token Required)
        const openRoutes = ["/doc360/register", "/doc360/login"];

        if (openRoutes.includes(req?.path)) {
            return next();
        }
        // #endregion

        // #region 3. Extract Token From Body
        const token = req?.body?.token;

        if (!token) {
            return res.status(401).json({
                statusCode: 401,
                statusMessage: commonStatusMessages?.missingToken
            });
        }
        // #endregion

        // #region 4. Validate Token
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                if (err.name === "TokenExpiredError") {
                    return res.status(401).json({
                        statusCode: 401,
                        statusMessage: commonStatusMessages?.expiredToken
                    });
                }
                else if (err.name === "JsonWebTokenError") {
                    return res.status(401).json({
                        statusCode: 401,
                        statusMessage: commonStatusMessages?.invalidToken
                    });
                }
                else{
                    return res.status(401).json({
                        statusCode: 401,
                        statusMessage: commonStatusMessages?.generalError
                    });
                }
            }

            // Attach decoded token payload to request
            req.body.user = decoded;
            next();
        });
        // #endregion
    }

    // #region 5. Error Handling
    catch (error) {
        throw error;
    }
    // #endregion
}
// #endregion GLOBAL MIDDLEWARE

// #region Register Middleware + Routes
app.use(middleware);
app.use("/doc360", Doc360Router);
// #endregion

// #region Start Server
app.listen(port, () => console.log(`Server running on port ${port}`));
// #endregion