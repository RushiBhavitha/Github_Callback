import { createSlice } from "@reduxjs/toolkit";
import {
  fetchGithubRepo,
  fetchGithubPRs,
  fetchGithubIssues,
} from "../features/githubThunks";

const initialSubState = {
  data: null,
  isLoading: false,
  error: null,
};

const initialState = {
  repo: { ...initialSubState },
  prs: { ...initialSubState },
  issues: { ...initialSubState },
};

const githubSlice = createSlice({
  name: "github",
  initialState,
  reducers: {
    clearGithubState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch Repo
      .addCase(fetchGithubRepo.pending, (state) => {
        state.repo.isLoading = true;
        state.repo.error = null;
      })
      .addCase(fetchGithubRepo.fulfilled, (state, action) => {
        state.repo.isLoading = false;
        state.repo.data = action.payload;
      })
      .addCase(fetchGithubRepo.rejected, (state, action) => {
        state.repo.isLoading = false;
        state.repo.error = action.payload;
      })

      // Fetch PRs
      .addCase(fetchGithubPRs.pending, (state) => {
        state.prs.isLoading = true;
        state.prs.error = null;
      })
      .addCase(fetchGithubPRs.fulfilled, (state, action) => {
        state.prs.isLoading = false;
        state.prs.data = action.payload;
      })
      .addCase(fetchGithubPRs.rejected, (state, action) => {
        state.prs.isLoading = false;
        state.prs.error = action.payload;
      })

      // Fetch Issues
      .addCase(fetchGithubIssues.pending, (state) => {
        state.issues.isLoading = true;
        state.issues.error = null;
      })
      .addCase(fetchGithubIssues.fulfilled, (state, action) => {
        state.issues.isLoading = false;
        state.issues.data = action.payload;
      })
      .addCase(fetchGithubIssues.rejected, (state, action) => {
        state.issues.isLoading = false;
        state.issues.error = action.payload;
      });
  },
});

export const { clearGithubState } = githubSlice.actions;
export default githubSlice.reducer;
