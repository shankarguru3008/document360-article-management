// Dependency Imports
import { Document360API } from "../Util/API.js";

/** Fetch all project versions from Document360 */
export async function fetchProjectVersionsFromD360(token) {
    try {
        return await Document360API.get(`/projectversions`, {
            headers: { api_token: token }
        });
    } catch (error) {
        console.error("Error in fetchProjectVersionsFromD360:", error?.response?.data || error.message);
        throw error;
    }
}

/** Get the user/team info associated with the token */
export async function getUserIdFromD360(token) {
    try {
        return await Document360API.get(`/Teams`, {
            headers: { api_token: token }
        });
    } catch (error) {
        console.error("Error in getUserIdFromD360:", error?.response?.data || error.message);
        throw error;
    }
}

/** Fetch categories for the given project version */
export async function fetchCategoriesFromD360(token, versionId, langCode) {
    try {
        return await Document360API.get(
            `/projectversions/${versionId}/categories`,
            {
                headers: { api_token: token },
                params: { langCode }
            }
        );
    } catch (error) {
        console.error("Error in fetchCategoriesFromD360:", error?.response?.data || error.message);
        throw error;
    }
}

/** Fetch complete article details by articleId */
export async function fetchArticleContentById(token, articleId) {
    try {
        return await Document360API.get(`/articles/${articleId}`, {
            headers: { api_token: token },
        });
    } catch (error) {
        console.error("Error fetching article content by ID:", articleId, error?.response?.data);
        throw error;
    }
}

/** Create a new article in Document360 */
export async function createArticleInD360(token, payload) {
    try {
        const body = {
            title: payload.title,
            content: payload.content,
            category_id: payload.categoryId,
            project_version_id: payload.projectVersionId,
            user_id: payload.userId,
            lang_code: payload.langCode || "en"
        };

        const response = await Document360API.post(
            `/Articles`,
            body,
            {
                headers: {
                    api_token: token,
                    "Content-Type": "application/json",
                }
            }
        );

        if (response?.data?.data) return response.data.data;

        if (response?.data?.errors?.length > 0) {
            throw { status: 400, data: response.data.errors };
        }

        throw { status: 500, data: "Unknown response format from Document360" };

    } catch (error) {
        console.error("Error in createArticleInD360:", error?.response?.data || error?.data || error.message);
        throw error;
    }
}

/** Update an existing article by articleId */
export async function updateArticleInD360(token, articleId, payload) {
    try {
        const body = {};
        if (payload?.title) body.title = payload.title;
        if (payload?.content) body.content = payload.content;

        const response = await Document360API.put(
            `/Articles/${articleId}`,
            body,
            {
                headers: { api_token: token }
            }
        );

        if (response?.data?.data) return response.data.data;

        if (response?.data?.errors?.length > 0) {
            throw { status: 400, data: response.data.errors };
        }

        throw { status: 500, data: "Unknown response format from Document360" };

    } catch (error) {
        console.error("Error in updateArticleInD360:", error?.response?.data || error?.data || error.message);
        throw error;
    }
}

/** Delete an article by articleId */
export async function deleteArticleInD360(token, { articleId }) {
    try {
        if (!articleId) throw { status: 400, data: "articleId is required" };

        const response = await Document360API.delete(
            `/Articles/${articleId}`,
            {
                headers: {
                    api_token: token,
                    "Content-Type": "application/json",
                }
            }
        );

        if (response?.data?.success) {
            return { articleId, message: "Article deleted successfully" };
        }

        if (response?.data?.errors?.length > 0) {
            throw { status: 400, data: response.data.errors };
        }

        throw { status: 500, data: "Unknown response format from Document360" };

    } catch (error) {
        console.error("Error in deleteArticleInD360:", error?.response?.data || error?.data || error.message);
        throw error;
    }
}