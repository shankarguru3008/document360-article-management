import axios from "../API/Axios";

// Registers a new client account
export async function registerClient(payload) {
    try {
        const response = await axios.post("/doc360/register", payload);

        return {
            success: true,
            data: response.data,
            message: "Registration successful",
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        }

        return { success: false, message };
    }
}

// Handles user login and returns tokens + user info
export async function loginUser(email, password) {
    try {
        const response = await axios.post("/doc360/login", { email, password });

        return {
            success: true,
            data: response.data,
            message: "Login successful",
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        } else if (error?.response?.status === 401) {
            message = "Invalid credentials.";
        }

        return { success: false, message };
    }
}

// Retrieves all articles for the logged-in user
export async function getArticles() {
    try {
        const payload = { token: sessionStorage?.getItem("a_t") };

        const response = await axios.post("/doc360/getArticles", payload);

        if (response?.data?.statusCode !== 200) {
            return {
                success: false,
                message: response?.data?.statusMessage || "Failed to load articles",
                data: []
            };
        }

        return {
            success: true,
            message: response?.data?.statusMessage || "Articles fetched",
            data: response?.data?.data || []
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        }

        return { success: false, message };
    }
}

// Deletes an article from Document360
export async function deleteArticle(articleId) {
    try {
        const payload = {
            token: sessionStorage?.getItem("a_t"),
            articleId
        };

        const response = await axios.post("/doc360/deleteArticle", payload);

        if (response?.data?.statusCode !== 200) {
            return {
                success: false,
                message: response?.data?.statusMessage || "Failed to delete article",
                data: []
            };
        }

        return {
            success: true,
            message: response?.data?.statusMessage || "Article deleted",
            data: response?.data?.data || []
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        }

        return { success: false, message };
    }
}

// Creates a new article in Document360
export async function createArticle(payload) {
    try {
        const requestBody = {
            token: sessionStorage?.getItem("a_t"),
            ...payload
        };

        const response = await axios.post("/doc360/createArticle", requestBody);

        if (response?.data?.statusCode !== 201) {
            return {
                success: false,
                message: response?.data?.statusMessage || "Failed to create article",
                data: null
            };
        }

        return {
            success: true,
            message: response?.data?.statusMessage || "Article created successfully",
            data: response?.data?.data || null
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        }

        return { success: false, message };
    }
}

// Updates an existing article's title/content
export async function updateArticle(payload) {
    try {
        const response = await axios.post("/doc360/updateArticle", payload);

        return {
            success: true,
            data: response.data,
            message: "Article updated successfully"
        };

    } catch (error) {
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                "Failed to update article"
        };
    }
}

// Fetches dropdown values like project versions and categories
export async function fetchDropDownValues() {
    try {
        const payload = { token: sessionStorage?.getItem("a_t") };

        const response = await axios.post("/doc360/getDropdownValues", payload);

        if (response?.data?.statusCode !== 200) {
            return {
                success: false,
                message: response?.data?.statusMessage || "Failed to load dropdown values",
                data: { projectVersions: [], categories: [] }
            };
        }

        return {
            success: true,
            message: response?.data?.statusMessage || "Dropdown data fetched",
            data: response?.data?.data || { projectVersions: [], categories: [] }
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        }

        return {
            success: false,
            message,
            data: { projectVersions: [], categories: [] }
        };
    }
}

// Updates and re-stores the encrypted access token
export async function updateAccessToken(newToken) {
    try {
        const payload = {
            newToken,
            token: sessionStorage?.getItem("a_t")
        };

        const response = await axios.post("/doc360/updateAccessToken", payload);

        sessionStorage.setItem("a_t", response?.data?.data?.token);

        return {
            success: true,
            data: response.data,
            message: "Access Token updated successfully",
        };

    } catch (error) {
        let message = "Something went wrong. Please try again.";

        if (error.message.includes("ERR_CONNECTION_REFUSED")) {
            message = "Cannot connect to server. Please try again later.";
        } else if (error?.response?.data?.statusMessage) {
            message = error.response.data.statusMessage;
        }

        return { success: false, message };
    }
}