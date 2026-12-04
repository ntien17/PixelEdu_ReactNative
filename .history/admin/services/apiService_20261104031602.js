const axios = require("axios");

const api = axios.create({
  baseURL: process.env.BACKEND_API_URL || "http://127.0.0.1:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

module.exports = api;
