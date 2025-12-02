// Package and depedency imports
import express from "express";
import { clientLogin, registerClient, updateAccessToken } from "../BusinessLayer/ManageClientBL.js";
import { createArticle, deleteArticle, getArticles, getProjectVersionsAndCategories, updateArticle } from "../BusinessLayer/ArticlesBL.js";

const Doc360Router = express.Router();

// Routing to the respective functions
Doc360Router.post("/register", (req, res) => {
  registerClient(req, res);
});

Doc360Router.post("/login", (req, res) => {
  clientLogin(req, res);
});

Doc360Router.post("/getArticles", (req, res) => {
  getArticles(req, res);
});

Doc360Router.post("/createArticle", (req, res) => {
  createArticle(req, res);
});

Doc360Router.post("/updateArticle", (req, res) => {
  updateArticle(req, res);
});

Doc360Router.post("/deleteArticle", (req, res) => {
  deleteArticle(req, res);
});

Doc360Router.post("/getDropdownValues", (req, res) => {
  getProjectVersionsAndCategories(req, res);
});

Doc360Router.post("/updateAccessToken", (req, res) => {
  updateAccessToken(req, res);
});

export default Doc360Router;
