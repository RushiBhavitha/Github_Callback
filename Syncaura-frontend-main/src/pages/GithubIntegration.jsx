import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  GitPullRequest,
  AlertCircle,
  FolderGit2,
  Search,
  RefreshCw,
  ExternalLink,
  Star,
  GitFork,
  CircleDot,
  GitMerge,
  GitBranch,
  Tag,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  Info,
} from "lucide-react";
import {
  fetchGithubRepo,
  fetchGithubPRs,
  fetchGithubIssues,
} from "../redux/features/githubThunks";

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const STATE_CONFIG = {
  open:   { label: "Open",   cls: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",  Icon: CircleDot  },
  closed: { label: "Closed", cls: "bg-red-100   text-red-700   dark:bg-red-900/30   dark:text-red-400",    Icon: XCircle    },
  merged: { label: "Merged", cls: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400", Icon: GitMerge },
};

const StateBadge = ({ state }) => {
  const cfg = STATE_CONFIG[state] || STATE_CONFIG.open;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${cfg.cls}`}>
      <cfg.Icon className="size-2.5" />
      {cfg.label}
    </span>
  );
};

// ── Section renderers ────────────────────────────────────────────────────────

const LoadingState = ({ label }) => (
  <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400 dark:text-zinc-500 py-12">
    <Loader2 className="size-8 animate-spin text-[#2457C5] dark:text-[#73FBFD]" />
    <span className="text-sm">{label}</span>
  </div>
);

const ErrorState = ({ error }) => (
  <div className="flex-1 flex flex-col items-center justify-center gap-3 text-red-500 text-center px-6 py-12">
    <AlertCircle className="size-10" />
    <p className="font-semibold text-sm">Failed to load data</p>
    <p className="text-[11px] text-red-400 break-all">{error}</p>
  </div>
);

const EmptyState = ({ label }) => (
  <div className="flex-1 flex flex-col items-center justify-center gap-2 text-gray-400 dark:text-zinc-600 py-12">
    <Info className="size-8" />
    <p className="text-sm">{label}</p>
  </div>
);

// ── Repo card ────────────────────────────────────────────────────────────────

const RepoDisplay = ({ data }) => {
  if (!data) return <EmptyState label="No repository data. Enter owner & repo above and click Fetch." />;
  return (
    <div className="flex flex-col gap-4 overflow-auto flex-1 py-1 pr-1">
      {/* Title + link */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-base font-bold text-gray-900 dark:text-white">{data.full_name || data.name}</p>
          <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">{data.description || "No description provided."}</p>
        </div>
        {data.html_url && (
          <a href={data.html_url} target="_blank" rel="noreferrer"
            className="flex items-center gap-1 text-xs font-semibold text-[#2457C5] dark:text-[#73FBFD] hover:underline shrink-0">
            View <ExternalLink className="size-3" />
          </a>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { Icon: Star,       val: data.stargazers_count ?? "—", label: "Stars"  },
          { Icon: GitFork,    val: data.forks_count       ?? "—", label: "Forks"  },
          { Icon: CircleDot,  val: data.open_issues_count ?? "—", label: "Issues" },
        ].map(({ Icon, val, label }) => (
          <div key={label} className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 py-3">
            <Icon className="size-4 text-[#2457C5] dark:text-[#73FBFD]" />
            <p className="text-base font-bold text-gray-800 dark:text-white">{val}</p>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Meta info */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        {[
          { label: "Language",       val: data.language       || "—" },
          { label: "Visibility",     val: data.visibility     || "—" },
          { label: "Default Branch", val: data.default_branch || "—" },
          { label: "Created",        val: fmt(data.created_at) },
          { label: "Last Updated",   val: fmt(data.updated_at) },
          { label: "Repo ID",        val: data.id || "—" },
        ].map(({ label, val }) => (
          <div key={label} className="flex flex-col gap-0.5 bg-gray-50 dark:bg-zinc-900 rounded-lg px-3 py-2 border border-gray-100 dark:border-zinc-800">
            <span className="text-gray-400 dark:text-zinc-500 text-[10px] uppercase tracking-wide">{label}</span>
            <span className="font-semibold text-gray-700 dark:text-zinc-300 truncate capitalize">{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── PR list ──────────────────────────────────────────────────────────────────

const PRDisplay = ({ data }) => {
  if (!data || !Array.isArray(data) || data.length === 0)
    return <EmptyState label="No pull requests found for this repository." />;

  return (
    <div className="flex flex-col gap-2 overflow-auto flex-1 pr-1">
      {data.map((pr) => (
        <div key={pr.id || pr.number}
          className="flex flex-col gap-1.5 rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-gray-800 dark:text-zinc-200 leading-snug">{pr.title}</p>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] text-gray-400 dark:text-zinc-500">#{pr.number}</span>
              <StateBadge state={pr.state} />
            </div>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-gray-400 dark:text-zinc-500">
            <span className="flex items-center gap-1"><User className="size-3" />{pr.user?.login || "unknown"}</span>
            <span className="flex items-center gap-1"><Clock className="size-3" />{fmt(pr.created_at)}</span>
            {pr.html_url && (
              <a href={pr.html_url} target="_blank" rel="noreferrer"
                className="ml-auto flex items-center gap-0.5 text-[#2457C5] dark:text-[#73FBFD] hover:underline font-semibold">
                Open <ExternalLink className="size-2.5" />
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// ── Issue list ───────────────────────────────────────────────────────────────

const IssueDisplay = ({ data }) => {
  if (!data || !Array.isArray(data) || data.length === 0)
    return <EmptyState label="No issues found for this repository." />;

  return (
    <div className="flex flex-col gap-2 overflow-auto flex-1 pr-1">
      {data.map((issue) => (
        <div key={issue.id || issue.number}
          className="flex flex-col gap-1.5 rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-gray-800 dark:text-zinc-200 leading-snug">{issue.title}</p>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] text-gray-400 dark:text-zinc-500">#{issue.number}</span>
              <StateBadge state={issue.state} />
            </div>
          </div>

          {/* Labels */}
          {issue.labels?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {issue.labels.map((lbl) => (
                <span key={lbl.name}
                  style={{ backgroundColor: `#${lbl.color}22`, color: `#${lbl.color}`, borderColor: `#${lbl.color}55` }}
                  className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full border">
                  <Tag className="size-2" />{lbl.name}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 text-[10px] text-gray-400 dark:text-zinc-500">
            <span className="flex items-center gap-1"><User className="size-3" />{issue.user?.login || "unknown"}</span>
            <span className="flex items-center gap-1"><Clock className="size-3" />{fmt(issue.created_at)}</span>
            {issue.html_url && (
              <a href={issue.html_url} target="_blank" rel="noreferrer"
                className="ml-auto flex items-center gap-0.5 text-[#2457C5] dark:text-[#73FBFD] hover:underline font-semibold">
                Open <ExternalLink className="size-2.5" />
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// ── Section wrapper card ─────────────────────────────────────────────────────

const SectionCard = ({ title, endpoint, icon, sectionState, children }) => {
  const { isLoading, error } = sectionState;
  return (
    <div className="bg-white dark:bg-[#1E1F22] border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col h-[480px]">
      {/* Card header */}
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          {icon}
          <div>
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-100">{title}</h2>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono">{endpoint}</p>
          </div>
        </div>
        {/* Status dot */}
        <span className={`size-2.5 rounded-full ${isLoading ? "bg-yellow-400 animate-pulse" : error ? "bg-red-400" : "bg-green-400"}`} />
      </div>

      {/* Content */}
      {isLoading ? <LoadingState label={`Fetching ${title.toLowerCase()}…`} /> :
       error    ? <ErrorState error={error} /> :
                  children}
    </div>
  );
};

// ── Main page ────────────────────────────────────────────────────────────────

const GithubIntegration = () => {
  const dispatch = useDispatch();
  const { repo, prs, issues } = useSelector((state) => state.github);

  const [owner, setOwner] = useState("octocat");
  const [repoName, setRepoName] = useState("Hello-World");
  const [submitted, setSubmitted] = useState(false);
  const [lastFetched, setLastFetched] = useState(null);

  // Auto-fetch on first load with defaults
  useEffect(() => {
    handleFetch();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFetch = (e) => {
    if (e) e.preventDefault();
    const params = { owner: owner.trim(), repo: repoName.trim() };
    dispatch(fetchGithubRepo(params));
    dispatch(fetchGithubPRs(params));
    dispatch(fetchGithubIssues(params));
    setSubmitted(true);
    setLastFetched(new Date());
  };

  const isAnyLoading = repo.isLoading || prs.isLoading || issues.isLoading;

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#111214] py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* ── Header bar ── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1E1F22] p-5 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#2457C5]/10 dark:bg-[#73FBFD]/10">
              <FolderGit2 className="size-5 text-[#2457C5] dark:text-[#73FBFD]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">GitHub Integration</h1>
              <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">
                Test the 3 backend GitHub API endpoints with any public repository
              </p>
            </div>
          </div>
          <Link
            to="/user-dashboard"
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Dashboard
          </Link>
        </div>

        {/* ── Owner / Repo input form ── */}
        <div className="bg-white dark:bg-[#1E1F22] border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-widest mb-3">
            Repository Target
          </p>
          <form onSubmit={handleFetch} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            {/* Owner */}
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-zinc-400">
                Owner / Organisation
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="e.g. octocat"
                  required
                  className="w-full pl-8 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-800 dark:text-zinc-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2457C5]/40 dark:focus:ring-[#73FBFD]/30 transition"
                />
              </div>
            </div>

            {/* Slash separator */}
            <span className="hidden sm:flex items-center text-gray-300 dark:text-zinc-600 text-xl font-light pb-1">/</span>

            {/* Repo */}
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="text-xs font-semibold text-gray-600 dark:text-zinc-400">
                Repository Name
              </label>
              <div className="relative">
                <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
                <input
                  type="text"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  placeholder="e.g. Hello-World"
                  required
                  className="w-full pl-8 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-800 dark:text-zinc-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2457C5]/40 dark:focus:ring-[#73FBFD]/30 transition"
                />
              </div>
            </div>

            {/* Fetch button */}
            <button
              type="submit"
              disabled={isAnyLoading}
              className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#2457C5] dark:bg-[#73FBFD] text-white dark:text-black text-sm font-bold hover:opacity-90 active:scale-95 transition disabled:opacity-60 shrink-0"
            >
              {isAnyLoading
                ? <Loader2 className="size-4 animate-spin" />
                : <Search className="size-4" />
              }
              {isAnyLoading ? "Fetching…" : "Fetch"}
            </button>
          </form>

          {/* Endpoint preview strip */}
          {submitted && (
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { path: "repo",   color: "blue"   },
                { path: "prs",    color: "green"  },
                { path: "issues", color: "amber"  },
              ].map(({ path, color }) => {
                const colorMap = {
                  blue:  "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400",
                  green: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400",
                  amber: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400",
                };
                return (
                  <span key={path} className={`font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full border ${colorMap[color]}`}>
                    GET /api/github/{path}?owner={owner}&repo={repoName}
                  </span>
                );
              })}
              {lastFetched && (
                <span className="ml-auto text-[10px] text-gray-400 dark:text-zinc-500 flex items-center gap-1 self-center">
                  <RefreshCw className="size-2.5" />
                  Last fetched: {lastFetched.toLocaleTimeString("en-IN")}
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── 3-column grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          <SectionCard
            title="Repository"
            endpoint="GET /api/github/repo"
            icon={<FolderGit2 className="size-5 text-blue-500" />}
            sectionState={repo}
          >
            <RepoDisplay data={repo.data} />
          </SectionCard>

          <SectionCard
            title="Pull Requests"
            endpoint="GET /api/github/prs"
            icon={<GitPullRequest className="size-5 text-green-500" />}
            sectionState={prs}
          >
            <PRDisplay data={prs.data} />
          </SectionCard>

          <SectionCard
            title="Issues"
            endpoint="GET /api/github/issues"
            icon={<AlertCircle className="size-5 text-amber-500" />}
            sectionState={issues}
          >
            <IssueDisplay data={issues.data} />
          </SectionCard>

        </div>

        {/* ── Note banner ── */}
        <div className="flex items-start gap-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-2xl px-5 py-4 text-sm text-blue-700 dark:text-blue-300">
          <Info className="size-4 shrink-0 mt-0.5" />
          <p>
            <span className="font-bold">Note:</span> GitHub OAuth login is not yet implemented by the backend team.
            This page tests the 3 read-only GitHub API endpoints directly.
            When the backend is unreachable, mock data is shown automatically so you can review the UI.
          </p>
        </div>

      </div>
    </div>
  );
};

export default GithubIntegration;
