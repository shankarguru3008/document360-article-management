import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import "../style.css";

import {
  updateAccessToken,
  getArticles,
  deleteArticle,
  createArticle,
  fetchDropDownValues,
  updateArticle
} from "../Services/ClientService";

export default function Articles() {
  const navigate = useNavigate();

  /* User details from JWT token */
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState("");

  /* Access token management */
  const [originalToken, setOriginalToken] = useState("");
  const [editedToken, setEditedToken] = useState("");
  const [showTokenPanel, setShowTokenPanel] = useState(false);
  const [isEditingToken, setIsEditingToken] = useState(false);
  const [loadingTokenSave, setLoadingTokenSave] = useState(false);
  const [backendError, setBackendError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* Articles list state */
  const [allArticles, setAllArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(true);

  /* Delete confirmation */
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  /* Logout popup */
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);

  /* Unified popup (Create / Edit) */
  const [popupMode, setPopupMode] = useState(null); // "create" | "edit"
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  /* Dropdown values */
  const [dropdownData, setDropdownData] = useState([]);
  const [filteredProjectVersions, setFilteredProjectVersions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  /* Table filters & sorting */
  const [searchText, setSearchText] = useState("");
  const [recordsToShow, setRecordsToShow] = useState(5);
  const [sortField, setSortField] = useState("title");
  const [sortOrder, setSortOrder] = useState("asc");

  /* Load page and decode user token */
  useEffect(() => {
    const token = sessionStorage.getItem("a_t");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode(token);

      setUserName(decoded.name);
      setUserId(decoded.userId);
      setOriginalToken(decoded.accessToken);
      setEditedToken(decoded.accessToken);

      loadArticles();
    } catch {
      navigate("/login");
    }
  }, []);

  /* Filter project versions having categories */
  useEffect(() => {
    if (dropdownData.length > 0) {
      const filtered = dropdownData.filter(
        (v) => Array.isArray(v.categories) && v.categories.length > 0
      );
      setFilteredProjectVersions(filtered);
    }
  }, [dropdownData]);

  /* Load articles from backend */
  const loadArticles = async () => {
    setLoadingArticles(true);

    const result = await getArticles();

    if (result.success && Array.isArray(result.data)) {
      const flatList = result.data.flatMap(v =>
        (v.articles || []).map(a => ({
          id: a.articleId,
          title: a.articleTitle,
          content: a.content,
          modifiedDate: a.modifiedDateUTC,
          categoryId: a.categoryId,
          categoryName: a.categoryName,
          projectVersionId: a.projectVersionId,
          projectVersionName: a.projectVersionName
        }))
      );
      setAllArticles(flatList);
    } else {
      setAllArticles([]);
      alert(result.message || "Failed to load articles");
    }

    setRecordsToShow(5);
    setLoadingArticles(false);
  };

  /* Save updated access token */
  const handleTokenSave = async () => {
    setBackendError("");
    setLoadingTokenSave(true);

    const result = await updateAccessToken(editedToken);

    if (result.success) {
      setOriginalToken(editedToken);
      setSuccessMessage("Access Token Updated!");
      setIsEditingToken(false);

      setTimeout(() => setSuccessMessage(""), 1500);
    } else {
      setBackendError(result.message);
    }

    setLoadingTokenSave(false);
  };

  const isTokenChanged = editedToken.trim() !== originalToken.trim();

  const confirmLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  /* Open delete confirmation */
  const openDeletePopup = (article) => {
    setArticleToDelete(article);
    setShowDeletePopup(true);
  };

  /* Confirm delete */
  const confirmDelete = async () => {
    if (!articleToDelete) return;

    setIsDeleting(true);
    const result = await deleteArticle(articleToDelete.id);
    setIsDeleting(false);

    if (result.success) {
      setShowDeletePopup(false);
      setArticleToDelete(null);
      loadArticles();
    }
  };

  /* Unified popup: Create new article */
  const openCreatePopup = async () => {
    setPopupMode("create");
    setErrors({});

    setForm({
      projectVersionId: "",
      categoryId: "",
      title: "",
      content: "",
      userId: userId,
      langCode: "en"
    });

    setCategoryOptions([]);

    const result = await fetchDropDownValues();
    if (result.success) setDropdownData(result.data);
  };

  /* Unified popup: Edit article */
  const openEditPopup = (article) => {
    const cleaned = removeStyleTag(article.content);
    const plain = htmlToReadable(cleaned);

    setPopupMode("edit");
    setErrors({});

    setForm({
      articleId: article.id,
      projectVersionId: article.projectVersionId,
      projectVersionName: article.projectVersionName,
      categoryId: article.categoryId,
      categoryName: article.categoryName,
      title: article.title,
      content: plain,
      originalTitle: article.title,
      originalContent: plain
    });
  };

  const closePopup = () => {
    setPopupMode(null);
    setErrors({});
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* Update category list based on version selection */
  const handleProjectVersionChange = (e) => {
    const versionId = e.target.value;

    setForm({ ...form, projectVersionId: versionId, categoryId: "" });

    const selected = filteredProjectVersions.find(pv => pv.projectVersionId === versionId);
    setCategoryOptions(selected?.categories || []);
  };

  /* Validate create/edit form */
  const validateForm = () => {
    const err = {};

    if (popupMode === "create" && !form.projectVersionId)
      err.projectVersionId = "Project Version is required";

    if (popupMode === "create" && !form.categoryId)
      err.categoryId = "Category is required";

    if (!form.title.trim())
      err.title = "Title is required";

    if (!form.content.trim())
      err.content = "Content is required";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const isEditChanged =
    form.title !== form.originalTitle ||
    form.content !== form.originalContent;

  /* Create or update article */
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoadingSubmit(true);

    let result = null;

    if (popupMode === "create") {
      result = await createArticle({
        title: form.title,
        content: form.content,
        categoryId: form.categoryId,
        projectVersionId: form.projectVersionId,
        userId: form.userId,
        langCode: "en"
      });
    } else {
      result = await updateArticle({
        articleId: form.articleId,
        title: form.title,
        content: form.content,
        token: sessionStorage.getItem("a_t")
      });
    }

    setLoadingSubmit(false);

    if (result.success) {
      closePopup();
      loadArticles();
    } else {
      alert(result.message);
    }
  };

  const htmlToReadable = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const removeStyleTag = (html) => {
    if (!html) return "";
    return html.replace(/<style[\s\S]*?<\/style>/gi, "").trim();
  };

  /* Sorting */
  const handleSort = (field) => {
    let order = sortOrder;
    if (sortField === field) order = order === "asc" ? "desc" : "asc";

    setSortField(field);
    setSortOrder(order);
  };

  const SortUp = () => <span className="sort-icon">▲</span>;
  const SortDown = () => <span className="sort-icon">▼</span>;
  const SortDefault = () => <span className="sort-icon sort-default">⇅</span>;

  /* Filter + Pagination */
  const filteredArticles = allArticles.filter(a =>
    a.title.toLowerCase().includes(searchText.toLowerCase()) ||
    String(a.id).includes(searchText) ||
    a.projectVersionName?.toLowerCase().includes(searchText.toLowerCase()) ||
    a.categoryName?.toLowerCase().includes(searchText.toLowerCase())
  );

  /* Sort first (entire filtered list) */
  const sortedArticles = [...filteredArticles];

  sortedArticles.sort((a, b) => {
    let x = a[sortField];
    let y = b[sortField];

    if (sortField === "modifiedDate") {
      x = new Date(x);
      y = new Date(y);
    }

    if (typeof x === "string") x = x.toLowerCase();
    if (typeof y === "string") y = y.toLowerCase();

    if (x < y) return sortOrder === "asc" ? -1 : 1;
    if (x > y) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  /* THEN apply pagination */
  const sorted = sortedArticles.slice(0, recordsToShow);

  if (sortField) {
    sorted.sort((a, b) => {
      let x = a[sortField];
      let y = b[sortField];

      if (sortField === "modifiedDate") {
        x = new Date(x);
        y = new Date(y);
      }

      if (typeof x === "string") x = x.toLowerCase();
      if (typeof y === "string") y = y.toLowerCase();

      if (x < y) return sortOrder === "asc" ? -1 : 1;
      if (x > y) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }

  return (
    <div className="articles-wrapper">

      {successMessage && <div className="floating-success">{successMessage}</div>}

      {/* Header section showing username and main actions */}
      <div className="articles-header">
        <h2 className="welcome-banner">
          Welcome, <span className="welcome-name">{userName}!!</span>
        </h2>

        <div className="header-buttons">
          <button
            className="token-manage-btn"
            onClick={() => setShowTokenPanel(true)}
          >
            Manage Access Token
          </button>

          <button className="logout-btn" onClick={() => setShowLogoutPopup(true)}>
            Logout
          </button>
        </div>
      </div>

      {/* Logout popup */}
      {showLogoutPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h3>Are you sure you want to logout?</h3>
            <div className="popup-actions">
              <button className="cancel-btn" onClick={() => setShowLogoutPopup(false)}>
                Cancel
              </button>
              <button className="logout-confirm-btn" onClick={confirmLogout}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Token management panel */}
      {showTokenPanel && (
        <>
          <div className="token-overlay"></div>

          <div className="token-panel">
            <div className="token-panel-header">
              <h3>Access Token</h3>
              <span
                className="close-btn"
                onClick={() => {
                  setShowTokenPanel(false);
                  setIsEditingToken(false);
                  setEditedToken(originalToken);
                }}
              >
                ✖
              </span>
            </div>

            <input
              type="text"
              className="token-input"
              disabled={!isEditingToken || loadingTokenSave}
              value={editedToken}
              onChange={(e) => setEditedToken(e.target.value)}
            />

            {backendError && <p className="error-text">{backendError}</p>}

            {!isEditingToken && (
              <button className="edit-btn" onClick={() => setIsEditingToken(true)}>
                Edit
              </button>
            )}

            {isEditingToken && (
              <div className="token-edit-buttons">
                <button
                  className="cancel-btn"
                  disabled={loadingTokenSave || !isTokenChanged}
                  onClick={() => {
                    setEditedToken(originalToken);
                    setIsEditingToken(false);
                  }}
                >
                  Cancel
                </button>

                <button
                  className="save-btn"
                  disabled={loadingTokenSave || !isTokenChanged || editedToken.trim() === ""}
                  onClick={handleTokenSave}
                >
                  {loadingTokenSave ? "Saving..." : "Save"}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Unified popup for create and edit */}
      {(popupMode === "create" || popupMode === "edit") && (
        <div className="create-article-overlay">
          <div className="create-article-popup">

            <div className="create-article-header">
              <h3>{popupMode === "create" ? "Create New Article" : "Edit Article"}</h3>
              <span className="create-article-close" onClick={closePopup}>✖</span>
            </div>

            {/* Project Version */}
            <div className="create-article-group">
              <label>Project Version</label>

              {popupMode === "create" ? (
                <select
                  name="projectVersionId"
                  value={form.projectVersionId}
                  onChange={handleProjectVersionChange}
                  disabled={loadingSubmit}
                >
                  <option value="">-- Select Project Version --</option>
                  {filteredProjectVersions.map((pv) => (
                    <option key={pv.projectVersionId} value={pv.projectVersionId}>
                      {pv.projectVersionName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="disabled-input"
                  value={form.projectVersionName}
                  readOnly
                />
              )}

              {errors.projectVersionId && (
                <p className="create-article-error">{errors.projectVersionId}</p>
              )}
            </div>

            {/* Category */}
            <div className="create-article-group">
              <label>Category</label>

              {popupMode === "create" ? (
                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleFormChange}
                  disabled={loadingSubmit}
                >
                  <option value="">-- Select Category --</option>
                  {categoryOptions.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.categoryName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="disabled-input"
                  value={form.categoryName}
                  readOnly
                />
              )}

              {errors.categoryId && (
                <p className="create-article-error">{errors.categoryId}</p>
              )}
            </div>

            {/* Title */}
            <div className="create-article-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleFormChange}
                disabled={loadingSubmit}
              />
              {errors.title && <p className="create-article-error">{errors.title}</p>}
            </div>

            {/* Content */}
            <div className="create-article-group">
              <label>Content</label>
              <textarea
                name="content"
                value={form.content}
                onChange={handleFormChange}
                disabled={loadingSubmit}
              ></textarea>
              {errors.content && <p className="create-article-error">{errors.content}</p>}
            </div>

            {/* Actions */}
            <div className="create-article-actions">
              <button
                className="create-article-cancel"
                disabled={loadingSubmit}
                onClick={closePopup}
              >
                Cancel
              </button>

              <button
                className="create-article-submit"
                disabled={loadingSubmit || (popupMode === "edit" && !isEditChanged)}
                onClick={handleSubmit}
              >
                {loadingSubmit
                  ? popupMode === "create" ? "Creating..." : "Updating..."
                  : popupMode === "create" ? "Create" : "Update"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete popup */}
      {showDeletePopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h3>Delete Article?</h3>
            <p>Are you sure you want to delete: <b>{articleToDelete?.title}</b> ?</p>

            <div className="popup-actions">
              <button className="cancel-btn" disabled={isDeleting} onClick={() => setShowDeletePopup(false)}>
                Cancel
              </button>

              <button className="logout-confirm-btn" disabled={isDeleting} onClick={confirmDelete}>
                {isDeleting ? "Deleting..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Articles table header */}
      <div className="articles-title-wrapper">
        <h3 className="articles-title">Document 360 - Articles</h3>

        <div className="articles-action-group">
          <input
            type="text"
            className="article-search-box"
            placeholder="Search by title or ID"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <button className="create-article-btn" onClick={openCreatePopup}>
            + New Article
          </button>
        </div>
      </div>

      {/* Articles table */}
      <table className="articles-table">
        <thead>
          <tr>
            <th className="sortable" onClick={() => handleSort("title")}>
              Article Title
              {sortField !== "title" && <SortDefault />}
              {sortField === "title" && sortOrder === "asc" && <SortUp />}
              {sortField === "title" && sortOrder === "desc" && <SortDown />}
            </th>

            <th className="sortable" onClick={() => handleSort("id")}>
              Article ID
              {sortField !== "id" && <SortDefault />}
              {sortField === "id" && sortOrder === "asc" && <SortUp />}
              {sortField === "id" && sortOrder === "desc" && <SortDown />}
            </th>

            <th className="sortable" onClick={() => handleSort("modifiedDate")}>
              Modified Date (UTC)
              {sortField !== "modifiedDate" && <SortDefault />}
              {sortField === "modifiedDate" && sortOrder === "asc" && <SortUp />}
              {sortField === "modifiedDate" && sortOrder === "desc" && <SortDown />}
            </th>

            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loadingArticles ? (
            <tr>
              <td colSpan="4" className="loading-row">Loading Articles...</td>
            </tr>
          ) : sorted.length === 0 ? (
            <tr>
              <td colSpan="4" className="loading-row">No Results Found</td>
            </tr>
          ) : (
            sorted.map((a) => (
              <tr key={a.id}>
                <td>{a.title}</td>
                <td>{a.id}</td>
                <td>{new Date(a.modifiedDate).toUTCString()}</td>

                <td>
                  <button className="edit-article-btn" onClick={() => openEditPopup(a)}>
                    Edit
                  </button>

                  <button className="delete-article-btn" onClick={() => openDeletePopup(a)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Footer with record info and Load More */}
      <div className="table-footer">

        <div className="record-count">
          Showing {Math.min(recordsToShow, filteredArticles.length)} / {filteredArticles.length} records
        </div>

        {recordsToShow < filteredArticles.length && (
          <button
            className="load-more-btn"
            onClick={() => setRecordsToShow(recordsToShow + 10)}
          >
            Load More
          </button>
        )}
      </div>
    </div>
  );
}