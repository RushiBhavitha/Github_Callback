import api from "../../config/axios";
import { createAsyncThunk } from "@reduxjs/toolkit";

// ── Mock data (shown when backend is unreachable) ────────────────────────────
const MOCK_REPO = {
  id: 1296269,
  name: "Hello-World",
  full_name: "octocat/Hello-World",
  description: "My first repository on GitHub!",
  html_url: "https://github.com/octocat/Hello-World",
  language: "JavaScript",
  stargazers_count: 1986,
  forks_count: 571,
  open_issues_count: 561,
  default_branch: "master",
  visibility: "public",
  created_at: "2011-01-26T19:01:12Z",
  updated_at: "2025-06-20T14:30:00Z",
};

const MOCK_PRS = [
  {
    id: 1,
    number: 42,
    title: "feat: add GitHub OAuth endpoints",
    state: "open",
    user: { login: "backend-dev", avatar_url: "" },
    created_at: "2025-06-18T10:00:00Z",
    html_url: "https://github.com/octocat/Hello-World/pull/42",
  },
  {
    id: 2,
    number: 41,
    title: "fix: refresh token expiry bug",
    state: "merged",
    user: { login: "backend-dev", avatar_url: "" },
    created_at: "2025-06-15T08:30:00Z",
    html_url: "https://github.com/octocat/Hello-World/pull/41",
  },
  {
    id: 3,
    number: 40,
    title: "chore: update dependencies",
    state: "closed",
    user: { login: "team-lead", avatar_url: "" },
    created_at: "2025-06-10T11:00:00Z",
    html_url: "https://github.com/octocat/Hello-World/pull/40",
  },
];

const MOCK_ISSUES = [
  {
    id: 1,
    number: 15,
    title: "GET /api/github/repo returns 500 on missing token",
    state: "open",
    user: { login: "frontend-dev", avatar_url: "" },
    labels: [{ name: "bug", color: "d73a4a" }],
    created_at: "2025-06-20T09:00:00Z",
    html_url: "https://github.com/octocat/Hello-World/issues/15",
  },
  {
    id: 2,
    number: 14,
    title: "Add pagination support for /api/github/prs",
    state: "open",
    user: { login: "team-lead", avatar_url: "" },
    labels: [{ name: "enhancement", color: "a2eeef" }],
    created_at: "2025-06-19T14:00:00Z",
    html_url: "https://github.com/octocat/Hello-World/issues/14",
  },
  {
    id: 3,
    number: 13,
    title: "Document GitHub API endpoints in README",
    state: "closed",
    user: { login: "backend-dev", avatar_url: "" },
    labels: [{ name: "documentation", color: "0075ca" }],
    created_at: "2025-06-12T10:00:00Z",
    html_url: "https://github.com/octocat/Hello-World/issues/13",
  },
];

// ── Thunks ───────────────────────────────────────────────────────────────────

/**
 * GET /api/github/repo?owner=<owner>&repo=<repo>
 * e.g. GET /api/github/repo?owner=octocat&repo=Hello-World
 */
export const fetchGithubRepo = createAsyncThunk(
  "github/fetchGithubRepo",
  async ({ owner, repo } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (owner) params.owner = owner;
      if (repo)  params.repo  = repo;
      const res = await api.get("/github/repo", { params });
      return res.data;
    } catch (err) {
      if (!err.response) {
        console.warn("[GitHub] Backend unreachable — showing mock repo data");
        return MOCK_REPO;
      }
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to fetch repository"
      );
    }
  }
);

/**
 * GET /api/github/prs?owner=<owner>&repo=<repo>
 * e.g. GET /api/github/prs?owner=octocat&repo=Hello-World
 */
export const fetchGithubPRs = createAsyncThunk(
  "github/fetchGithubPRs",
  async ({ owner, repo } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (owner) params.owner = owner;
      if (repo)  params.repo  = repo;
      const res = await api.get("/github/prs", { params });
      return res.data;
    } catch (err) {
      if (!err.response) {
        console.warn("[GitHub] Backend unreachable — showing mock PR data");
        return MOCK_PRS;
      }
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to fetch pull requests"
      );
    }
  }
);

/**
 * GET /api/github/issues?owner=<owner>&repo=<repo>
 * e.g. GET /api/github/issues?owner=octocat&repo=Hello-World
 */
export const fetchGithubIssues = createAsyncThunk(
  "github/fetchGithubIssues",
  async ({ owner, repo } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (owner) params.owner = owner;
      if (repo)  params.repo  = repo;
      const res = await api.get("/github/issues", { params });
      return res.data;
    } catch (err) {
      if (!err.response) {
        console.warn("[GitHub] Backend unreachable — showing mock issues data");
        return MOCK_ISSUES;
      }
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to fetch issues"
      );
    }
  }
);
