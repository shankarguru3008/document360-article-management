// Dependency Imports
import { handleD360Error } from "./ErrorHandlerBL.js";
import { validateRequest, logError } from "./CommonBL.js";
import {
  fetchProjectVersionsFromD360, fetchCategoriesFromD360,
  fetchArticleContentById, createArticleInD360,
  updateArticleInD360, deleteArticleInD360
} from "../DataAccessLayer/ArticlesDL.js";
import { createArticleSchema, deleteArticleSchema, updateArticleSchema } from "../Util/ValidatorSchema.js";
import { articleMessages, commonStatusMessages } from "../Util/CommonBO.js";

//#region GET ARTICLES
// Fetches all articles across all project versions and recursively processes categories.
export async function getArticles(req, res) {
  try {
    const token = req?.body?.user?.accessToken;

    // Validate token
    if (!token || typeof token !== "string" || token.trim() === "") {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.missingToken,
      });
    }

    const langCode = req.query.langCode || "en";

    // Step 1: Fetch all versions
    const projectVersionsRes = await fetchProjectVersionsFromD360(token);
    const projectVersions = projectVersionsRes?.data?.data || [];

    if (!Array.isArray(projectVersions) || projectVersions.length === 0) {
      return res.status(200).json({
        statusCode: 200,
        statusMessage: articleMessages?.noRecords,
        data: [],
      });
    }

    const finalResult = [];

    // Step 2: Iterate each version
    for (const version of projectVersions) {
      const versionId = version.id;
      const versionName = version.version_code_name;

      try {
        const categoriesRes = await fetchCategoriesFromD360(
          token,
          versionId,
          langCode
        );

        const categories = categoriesRes?.data?.data || [];
        const articles = [];

        // Step 3: Process categories
        for (const cat of categories) {

          // Direct articles
          if (Array.isArray(cat.articles) && cat.articles.length > 0) {
            for (const a of cat.articles) {
              const contentData = await fetchArticleContentById(token, a.id);

              articles.push({
                articleId: a.id,
                articleName: a.name,
                articleTitle: a.title,
                content: contentData?.data?.data?.html_content || "",
                modifiedDateUTC: new Date(a.modified_at).toISOString(),
                categoryId: cat.id,
                categoryName: cat.name,
                projectVersionId: versionId,
                projectVersionName: versionName,
              });
            }
          }

          // Child categories (recursive)
          if (Array.isArray(cat.child_categories) && cat.child_categories.length > 0) {
            await extractChildArticles(
              cat.child_categories,
              versionId,
              versionName,
              articles,
              token
            );
          }
        }

        finalResult.push({
          projectVersionId: versionId,
          projectVersionName: versionName,
          languageVersions: version.language_versions,
          articles,
        });

      } catch (innerError) {
        console.error(`Error fetching categories for version ${versionId}`, innerError);
      }
    }

    return res.status(200).json({
      statusCode: 200,
      statusMessage: articleMessages?.recordsFetched,
      data: finalResult,
    });

  } catch (error) {
    const errResponse = await handleD360Error(error);

    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ArticlesBL",
      issueFaced: JSON.stringify(errResponse, null, 2),
      method: "getArticles",
      route: req?.originalUrl || "",
      requestPayload: JSON.stringify(req?.body || {}),
      ipAddress: req?.ip || "N/A",
    });

    return res.status(errResponse.statusCode).json(errResponse);
  }
}
//#endregion

//#region EXTRACT CHILD ARTICLES
// Recursive helper to process nested categories and their articles.
export async function extractChildArticles(
  childCategories,
  versionId,
  versionName,
  articlesArr,
  token
) {
  for (const child of childCategories) {

    // Direct child articles
    if (Array.isArray(child.articles) && child.articles.length > 0) {
      for (const a of child.articles) {
        let contentData = null;

        try {
          contentData = await fetchArticleContentById(token, a.id);
        } catch (err) {
          console.error("Failed to fetch content for article id:", a.id);
        }

        articlesArr.push({
          articleId: a.id,
          articleName: a.name,
          articleTitle: a.title,
          content: contentData?.data?.content || "",
          modifiedDateUTC: new Date(a.modified_at).toISOString(),
          categoryId: child.id,
          categoryName: child.name,
          projectVersionId: versionId,
          projectVersionName: versionName,
        });
      }
    }

    // Recursively process nested categories
    if (Array.isArray(child.child_categories) && child.child_categories.length > 0) {
      await extractChildArticles(
        child.child_categories,
        versionId,
        versionName,
        articlesArr,
        token
      );
    }
  }
}
//#endregion

//#region CREATE ARTICLE
// Validates input via AJV and creates a new KB article.
export async function createArticle(req, res) {
  try {
    const token = req?.body?.user?.accessToken;

    // Validate access token
    if (
      !token ||
      typeof token !== "string" ||
      token.trim() === "" ||
      ["null", "undefined"].includes(token.trim())
    ) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.missingToken,
      });
    }

    // Validate payload
    const validation = validateRequest(req.body, createArticleSchema);

    if (!validation.valid) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.validationError,
        errors: validation.errors,
      });
    }

    // Extract validated fields
    const {
      title,
      content,
      categoryId,
      projectVersionId,
      userId,
      langCode = "en",
    } = req.body;

    // Call Data Layer
    const response = await createArticleInD360(token, {
      title,
      content,
      categoryId,
      projectVersionId,
      userId,
      langCode,
    });

    return res.status(201).json({
      statusCode: 201,
      statusMessage: articleMessages?.articleCreated,
      data: response.data,
    });

  } catch (error) {
    console.error("Error creating article:", error?.response?.data || error?.data || error.message);

    const errResponse = await handleD360Error(error);

    if (!errResponse?.error) {
      errResponse.error = error.data;
    }

    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ArticlesBL",
      issueFaced: JSON.stringify(errResponse, null, 2),
      method: "createArticle",
      route: req?.originalUrl || "",
      requestPayload: JSON.stringify(req?.body || {}),
      ipAddress: req?.ip || "N/A"
    });

    return res.status(errResponse.statusCode).json(errResponse);
  }
}
//#endregion

//#region UPDATE ARTICLE
// Validates request and updates an existing article.
export async function updateArticle(req, res) {
  try {
    const payload = req?.body;

    // AJV Validation
    const validation = validateRequest(payload, updateArticleSchema);

    if (!validation.valid) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.validationError,
        errors: validation.errors
      });
    }

    const token = payload?.user?.accessToken;
    const { articleId, title, content } = payload;

    // Update via Data Layer
    const updatedArticle = await updateArticleInD360(token, articleId, {
      title,
      content
    });

    return res.status(200).json({
      statusCode: 200,
      statusMessage: articleMessages?.articleUpdated,
      data: updatedArticle
    });

  } catch (error) {
    console.error("Error updating article:", error?.response?.data || error?.data || error.message);

    const errResponse = await handleD360Error(error);

    if (!errResponse?.error) {
      errResponse.error = error.data;
    }

    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ArticlesBL",
      issueFaced: JSON.stringify(errResponse, null, 2),
      method: "updateArticle",
      route: req?.originalUrl || "",
      requestPayload: JSON.stringify(req?.body || {}),
      ipAddress: req?.ip || "N/A"
    });

    return res.status(errResponse.statusCode).json(errResponse);
  }
}
//#endregion

//#region DELETE ARTICLE
// Validates request and deletes an existing KB article.
export async function deleteArticle(req, res) {
  try {
    const payload = req?.body;

    // AJV Validation
    const validation = validateRequest(payload, deleteArticleSchema);

    if (!validation.valid) {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.validationError,
        errors: validation.errors
      });
    }

    const token = payload?.user?.accessToken;
    const { articleId } = payload;

    // Delete via Data Layer
    const deletedArticle = await deleteArticleInD360(token, {
      articleId
    });

    return res.status(200).json({
      statusCode: 200,
      statusMessage: articleMessages?.articleDeleted,
      data: deletedArticle
    });

  } catch (error) {
    console.error(
      "Error deleting article:",
      error?.response?.data || error?.data || error.message
    );

    const errResponse = await handleD360Error(error);

    if (!errResponse?.error) {
      errResponse.error = error.data;
    }

    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ArticlesBL",
      issueFaced: JSON.stringify(errResponse, null, 2),
      method: "deleteArticle",
      route: req?.originalUrl || "",
      requestPayload: JSON.stringify(req?.body || {}),
      ipAddress: req?.ip || "N/A"
    });

    return res.status(errResponse.statusCode).json(errResponse);
  }
}
//#endregion

//#region Fetch Dropdown Values
// Validates request and obtains the project versions and categories
export async function getProjectVersionsAndCategories(req, res) {
  try {
    const token = req?.body?.user?.accessToken;

    // Validate token
    if (!token || typeof token !== "string" || token.trim() === "") {
      return res.status(400).json({
        statusCode: 400,
        statusMessage: commonStatusMessages?.missingToken,
      });
    }

    const langCode = req.query.langCode || "en";

    // Step 1 — Fetch project versions
    const projectVersionsRes = await fetchProjectVersionsFromD360(token);
    const projectVersions = projectVersionsRes?.data?.data || [];

    if (!Array.isArray(projectVersions) || projectVersions.length === 0) {
      return res.status(200).json({
        statusCode: 200,
        statusMessage: articleMessages?.noRecords,
        data: [],
      });
    }

    const finalResult = [];

    // Step 2 — Loop each version (categories only)
    for (const version of projectVersions) {
      const versionId = version.id;
      const versionName = version.version_code_name;

      try {
        const catRes = await fetchCategoriesFromD360(
          token,
          versionId,
          langCode
        );

        const categories = catRes?.data?.data || [];
        const formattedCategories = [];

        // Step 3 — Process all categories recursively
        await extractCategoriesOnly(categories, formattedCategories);

        finalResult.push({
          projectVersionId: versionId,
          projectVersionName: versionName,
          languageVersions: version.language_versions,
          categories: formattedCategories,
        });

      } catch (innerError) {
        console.error(`Error fetching categories for version ${versionId}`, innerError);
      }
    }

    return res.status(200).json({
      statusCode: 200,
      statusMessage: articleMessages?.dropdownFetched,
      data: finalResult,
    });

  } catch (error) {
    const errResponse = await handleD360Error(error);

    await logError({
      manageClientId: req?.body?.user?.manageClientId || null,
      origin: "ArticlesBL",
      issueFaced: JSON.stringify(errResponse, null, 2),
      method: "getProjectVersionsAndCategories",
      route: req?.originalUrl || "",
      requestPayload: JSON.stringify(req?.body || {}),
      ipAddress: req?.ip || "N/A",
    });

    return res.status(errResponse.statusCode).json(errResponse);
  }
}
// #endregion

// #region Extract the Categories
export async function extractCategoriesOnly(categoryList, output) {
  for (const cat of categoryList) {
    output.push({
      categoryId: cat.id,
      categoryName: cat.name,
      parentCategoryId: cat.parent_category_id || null,
    });

    if (Array.isArray(cat.child_categories) && cat.child_categories.length > 0) {
      await extractCategoriesOnly(cat.child_categories, output);
    }
  }
}
//endregion