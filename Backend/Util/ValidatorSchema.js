// Schema: Register Client
export const registerClientSchema = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    email: {
      type: "string",
      pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[A-Za-z]{2,}$"
    },
    password: {
      type: "string",
      minLength: 8,
      maxLength: 25,
      pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,25}$"
    },
    accessToken: { type: "string", minLength: 1 }
  },
  required: ["name", "email", "password", "accessToken"],
  additionalProperties: false
};

// Schema: Login
export const loginSchema = {
  type: "object",
  properties: {
    email: {
      type: "string",
      pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[A-Za-z]{2,}$"
    },
    password: {
      type: "string",
      minLength: 8,
      maxLength: 25,
      pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,25}$"
    }
  },
  required: ["email", "password"],
  additionalProperties: false
};

// Schema: Create Article
export const createArticleSchema = {
  type: "object",
  properties: {
    token: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    content: { type: "string", minLength: 1 },
    categoryId: { type: "string", minLength: 1 },
    projectVersionId: { type: "string", minLength: 1 },
    userId: { type: "string", minLength: 1 },
    langCode: { type: "string", minLength: 2, maxLength: 5 },
    user: { type: "object" }
  },
  required: ["title", "content", "categoryId", "projectVersionId", "userId", "langCode"],
  additionalProperties: false
};

// Schema: Update Article
export const updateArticleSchema = {
  type: "object",
  properties: {
    token: { type: "string", minLength: 1 },
    articleId: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    content: { type: "string", minLength: 1 },
    user: { type: "object" }
  },
  required: ["articleId"],
  anyOf: [
    { required: ["title"] },
    { required: ["content"] }
  ],
  additionalProperties: false
};

// Schema: Delete Article
export const deleteArticleSchema = {
  type: "object",
  properties: {
    token: { type: "string", minLength: 1 },
    articleId: { type: "string", minLength: 1 },
    user: { type: "object" }
  },
  required: ["articleId"],
  additionalProperties: false
};

// Schema: Update access token
export const updateAccessTokenSchema = {
  type: "object",
  required: ["newToken"],
  properties: {
    token: { type: "string", minLength: 1 },
    newToken: { type: "string", minLength: 1 },
    user: { type: "object" }
  },
  additionalProperties: false
};
