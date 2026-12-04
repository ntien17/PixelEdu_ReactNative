const axios = require("axios");

const api = axios.create({
  baseURL: process.env.BACKEND_API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

module.exports = api;
