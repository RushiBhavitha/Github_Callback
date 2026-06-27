import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, GitPullRequest, AlertCircle, FolderGit2 } from "lucide-react";
import {
  fetchGithubRepo,
  fetchGithubPRs,
  fetchGithubIssues,
} from "../redux/features/githubThunks";

const GithubCallback = () => {
  const dispatch = useDispatch();
  const { repo, prs, issues } = useSelector((state) => state.github);

  useEffect(() => {
    // Dispatch all three backend GitHub API thunks on page load
    dispatch(fetchGithubRepo());
    dispatch(fetchGithubPRs());
    dispatch(fetchGithubIssues());
  }, [dispatch]);

  const renderSection = (title, icon, sectionState) => {
    const { data, isLoading, error } = sectionState;

    return (
      <div className="bg-white dark:bg-[#1E1F22] border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-md flex flex-col h-[400px]">
        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
          {icon}
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
            {title}
          </h2>
        </div>

        <div className="flex-1 overflow-auto bg-gray-50 dark:bg-zinc-950 p-4 rounded-lg border border-gray-100 dark:border-zinc-900 font-mono text-xs text-gray-700 dark:text-zinc-300">
          {isLoading ? (
            <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-gray-500 dark:text-zinc-400">
              <Loader2 className="size-6 animate-spin text-[#2457C5] dark:text-[#73FBFD]" />
              <span>Fetching data from backend...</span>
            </div>
          ) : error ? (
            <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-red-500 text-center px-4">
              <AlertCircle className="size-8" />
              <p className="font-semibold">Error loading integration</p>
              <p className="text-[11px] break-all">{error}</p>
            </div>
          ) : data ? (
            <pre className="whitespace-pre-wrap select-all">
              {JSON.stringify(data, null, 2)}
            </pre>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-gray-400">
              No data returned from API
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#111214] py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header navigation bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1E1F22] p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              GitHub API Integration Panel
            </h1>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
              Validating frontend integration for the three backend GitHub APIs.
            </p>
          </div>
          <Link
            to="/user-dashboard"
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-800 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Dashboard
          </Link>
        </div>

        {/* 3 Column Grid for Repo, PRs, and Issues */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {renderSection(
            "Repository Details (/api/github/repo)",
            <FolderGit2 className="size-5 text-blue-500" />,
            repo
          )}

          {renderSection(
            "Pull Requests (/api/github/prs)",
            <GitPullRequest className="size-5 text-green-500" />,
            prs
          )}

          {renderSection(
            "Issues (/api/github/issues)",
            <AlertCircle className="size-5 text-amber-500" />,
            issues
          )}
        </div>

      </div>
    </div>
  );
};

export default GithubCallback;