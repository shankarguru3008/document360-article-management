// Axios instance for Document360 API
import axios from "axios";

const API_BASE_URL = process?.env?.D360_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("D360_BASE_URL is missing in .env");
}

export const Document360API = axios.create({
  baseURL: API_BASE_URL
});
