import api from "../../config/axios";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/register", userData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to register user",
      );
    }
  },
);

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/login", credentials);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to login",
      );
    }
  },
);


export const refreshAccessToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { rejectWithValue }) => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");

      const res = await api.post("/auth/refresh", { refreshToken });

      return res.data;
    } catch (err) {
      return rejectWithValue("Session expired");
    }
  }
);

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const res = await api.put("/auth/change-password", passwordData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to change password",
      );
    }
  },
);

/**
 * handleOAuthCallback
 *
 * Called by OAuthCallback.jsx after the backend redirects the user back
 * with a token / code in the URL query params.
 *
 * Sends the received token/code to the backend for validation.
 * Backend should return: { user, tokens: { accessToken, refreshToken } }
 */
export const handleOAuthCallback = createAsyncThunk(
  "auth/oauthCallback",
  async ({ token, refreshToken, code, provider }, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/oauth/callback", {
        token,
        refreshToken,
        code,
        provider,
      });
      return res.data; // { user, tokens: { accessToken, refreshToken } }
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "OAuth authentication failed"
      );
    }
  }
);