import { useEffect, useState, type FormEvent } from "react";
import type { AgeRange, Category, Goal, User, Wish } from "./types";
import { ageRangeLabels, getEchoWishes } from "./utils/echoFilter";
import { AuthForm } from "./components/AuthForm";
import { GoalDashboard } from "./components/GoalDashboard";
import { demoUser, demoWishes, demoGoals, makeDemoGoal } from "./demoData";
import {
  ArrowRight,
  CloudSun,
  BookOpen,
  Compass,
  Heart,
  Leaf,
  LogOut,
  Plus,
  Sparkles,
  Target,
  Briefcase,
  Mountain,
  CircleCheck,
  X,
} from "lucide-react";

const cats: Category[] = [
  "CREATIVITY",
  "CAREER",
  "PERSONAL_GROWTH",
  "ADVENTURE",
  "RELATIONSHIPS",
  "HEALTH",
];
const catLabel: Record<Category, string> = {
  CAREER: "Career",
  RELATIONSHIPS: "Relationships",
  ADVENTURE: "Adventure",
  PERSONAL_GROWTH: "Growth",
  CREATIVITY: "Creativity",
  HEALTH: "Wellbeing",
};
const catIcon = {
  CAREER: Briefcase,
  RELATIONSHIPS: Heart,
  ADVENTURE: Mountain,
  PERSONAL_GROWTH: Leaf,
  CREATIVITY: Sparkles,
  HEALTH: BookOpen,
};
const params = new URLSearchParams(window.location.search);
const demoAtStart = params.get("demo") === "1";
const initialView = params.get("view") === "goals" ? "goals" : "feed";
const phonePreview = params.get("preview") === "phone";
type View = "feed" | "goals" | "create";

export default function App() {
  const [demo, setDemo] = useState(demoAtStart),
    [user, setUser] = useState<User | null>(demoAtStart ? demoUser : null),
    [wishes, setWishes] = useState<Wish[]>(demoAtStart ? demoWishes : []),
    [goals, setGoals] = useState<Goal[]>(demoAtStart ? demoGoals : []);
  const [loading, setLoading] = useState(!demoAtStart),
    [view, setView] = useState<View>(initialView),
    [filter, setFilter] = useState<Category | "ALL">("ALL"),
    [error, setError] = useState("");
  const [pursuing, setPursuing] = useState<string | null>(null);
  const [content, setContent] = useState(""),
    [category, setCategory] = useState<Category>("PERSONAL_GROWTH"),
    [age, setAge] = useState<AgeRange>("TWENTIES"),
    [submitting, setSubmitting] = useState(false),
    [notice, setNotice] = useState("");
  function setTab(v: View) {
    setView(v);
    setNotice("");
    setError("");
    if (v === "create" && user) setAge(user.ageRange);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  async function loadWishes() {
    try {
      const res = await fetch("/api/wishes");
      if (!res.ok) throw new Error("Could not load echoes.");
      setWishes(await res.json());
    } catch {
      setError("Could not load echoes. Please try again.");
    }
  }
  async function loadGoals(token = localStorage.getItem("token")) {
    if (!token) return;
    try {
      const res = await fetch("/api/goals", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!res.ok) throw new Error();
      setGoals(await res.json());
    } catch {
      setError("Could not load goals. Please try again.");
    }
  }
  async function loadUser() {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      if (!token) return;
      const res = await fetch("/api/me", {
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) {
        setUser(await res.json());
        void loadWishes();
        void loadGoals(token);
      } else if (
        res.status === 401 ||
        res.status === 403 ||
        res.status === 404
      ) {
        localStorage.removeItem("token");
      }
    } catch {
      setError("Could not load your account. Please sign in again.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (!demoAtStart) void loadUser();
  }, []);
  const login = (token: string, u: User) => {
    setUser(u);
    setDemo(false);
    setError("");
    setTab("feed");
    void loadWishes();
    void loadGoals(token);
  };
  function startDemo() {
    setDemo(true);
    setUser(demoUser);
    setWishes([...demoWishes]);
    setGoals([...demoGoals]);
    setFilter("ALL");
    setTab("feed");
  }
  function signOut() {
    setUser(null);
    setWishes([]);
    setGoals([]);
    setError("");
    setFilter("ALL");
    setTab("feed");
    if (demo) {
      setDemo(false);
      const url = new URL(location.href);
      url.searchParams.delete("demo");
      url.searchParams.delete("view");
      history.replaceState(null, "", url);
      void loadUser();
    } else localStorage.removeItem("token");
  }
  async function pursue(wish: Wish) {
    if (goals.some((g) => g.wishId === wish.id)) {
      setTab("goals");
      return;
    }
    if (demo) {
      setGoals((g) => [makeDemoGoal(wish), ...g]);
      setTab("goals");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) return;
    setPursuing(wish.id);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ wishId: wish.id }),
      });
      if (!res.ok)
        throw new Error("Could not add this goal. Please try again.");
      await loadGoals(token);
      setTab("goals");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setPursuing(null);
    }
  }
  async function submitWish(e: FormEvent) {
    e.preventDefault();
    if (!content.trim() || !user) return;
    setSubmitting(true);
    setError("");
    try {
      if (demo) {
        const w: Wish = {
          id: crypto.randomUUID(),
          content: content.trim(),
          category,
          ageRange: age,
          status: "ACTIVE",
          authorId: "demo",
          createdAt: new Date().toISOString(),
        };
        setWishes((ws) => [w, ...ws]);
      } else {
        const res = await fetch("/api/wishes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify({ content, category, ageRange: age }),
        });
        if (!res.ok)
          throw new Error("Could not save your wish. Please try again.");
        await loadWishes();
      }
      setContent("");
      setNotice(
        demo
          ? "Sample wish saved for this demo session."
          : "Your echo has been shared.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  if (loading)
    return (
      <div className="loading">
        <span className="brand-symbol">
          <CloudSun size={24} />
        </span>
        <p>Finding your echoes…</p>
      </div>
    );
  if (!user)
    return (
      <div className={phonePreview ? "phone-shell" : "root-shell"}>
        <AuthForm onLogin={login} onDemo={startDemo} />
      </div>
    );
  const echoes = getEchoWishes(user.ageRange, wishes).filter(
    (w) => filter === "ALL" || w.category === filter,
  );
  const active = goals.filter((g) => g.status === "IN_PROGRESS").length;
  return (
    <div className={phonePreview ? "phone-shell" : "root-shell"}>
      <div className="app-shell">
        <header className="app-header">
          <button
            className="brand"
            onClick={() => setTab("feed")}
            aria-label="WishEcho home"
          >
            <span className="brand-symbol">
              <CloudSun size={20} />
            </span>
            WishEcho<span className="brand-dot">.</span>
          </button>
          <div className="header-right">
            {demo && <span className="demo-badge">DEMO</span>}
            <span className="avatar" aria-label={user.name || "User"}>
              {(user.name || "U").charAt(0).toUpperCase()}
            </span>
            <button
              className="icon-button"
              onClick={signOut}
              aria-label={demo ? "Exit demo" : "Sign out"}
              title={demo ? "Exit demo" : "Sign out"}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <div className="app-body">
          <main className="main-area">
            {error && (
              <div className="error notice" role="alert">
                {error}
                <button onClick={() => setError("")} aria-label="Dismiss error">
                  <X size={16} />
                </button>
              </div>
            )}
            {view === "feed" && (
              <>
                <section className="hero">
                  <div className="hero-orbit" aria-hidden="true">
                    <svg viewBox="0 0 160 140" fill="none">
                      <circle cx="114" cy="38" r="23" fill="#F4D579" />
                      <circle
                        cx="114"
                        cy="38"
                        r="29"
                        stroke="#E5B954"
                        strokeDasharray="2 6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M35 77c-12 0-20-8-20-17 0-11 8-19 20-20 5-17 18-26 32-26 17 0 30 11 34 27 15-2 26 7 26 20 0 10-9 18-21 18H35Z"
                        fill="#FFFEF8"
                        stroke="#E2D8BF"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M58 94c-9 0-15-6-15-13 0-8 7-14 15-14 4-11 13-17 23-17 12 0 21 8 24 18 9-1 17 6 17 14s-7 13-15 13H58Z"
                        fill="#DDECF1"
                        stroke="#C6DCE2"
                        strokeWidth="1.1"
                      />
                      <path
                        d="M31 103c12 9 26 10 39 4m-33 12c13 5 27 4 37-2"
                        stroke="#8FAFAC"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <circle cx="22" cy="29" r="2.5" fill="#D99F83" />
                      <circle cx="136" cy="100" r="2.8" fill="#A8BBA0" />
                      <path
                        d="M140 12v11m-6-5.5h12M13 117v8m-4-4h8"
                        stroke="#C7A766"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="hero-copy">
                    <span className="eyebrow light">
                      A LITTLE BIT OF YESTERDAY
                    </span>
                    <h1>
                      Old dreams,
                      <br />
                      <em>new beginnings.</em>
                    </h1>
                    <p>
                      Rediscover wishes from earlier life stages, and give them
                      another little chance.
                    </p>
                  </div>
                  <button className="hero-cta" onClick={() => setTab("create")}>
                    Start with a wish <ArrowRight size={15} />
                  </button>
                </section>
                <div className="section-heading feed-heading">
                  <div>
                    <span className="eyebrow">A WISH TO KEEP</span>
                    <h2>Echoes for you</h2>
                  </div>
                  <span className="muted count">
                    {echoes.length} {echoes.length === 1 ? "echo" : "echoes"}
                  </span>
                </div>
                <div className="filters" aria-label="Filter by theme">
                  <button
                    aria-pressed={filter === "ALL"}
                    className={filter === "ALL" ? "selected" : ""}
                    onClick={() => setFilter("ALL")}
                  >
                    All
                  </button>
                  {cats.map((c) => (
                    <button
                      key={c}
                      aria-pressed={filter === c}
                      className={filter === c ? "selected" : ""}
                      onClick={() => setFilter(c)}
                    >
                      {catLabel[c]}
                    </button>
                  ))}
                </div>
                <div className="feed-grid">
                  {echoes.map((w) => {
                    const Icon = catIcon[w.category] || Sparkles;
                    const saved = goals.some((g) => g.wishId === w.id);
                    return (
                      <article className="wish-card" key={w.id}>
                        <div className="card-meta">
                          <span
                            className={
                              "category-icon cat-" + w.category.toLowerCase()
                            }
                          >
                            <Icon size={17} />
                          </span>
                          <div className="meta-text">
                            <strong>{catLabel[w.category]}</strong>
                            <span>
                              {ageRangeLabels[w.ageRange]} ·{" "}
                              {demo ? "Sample wish" : "Echo"}
                            </span>
                          </div>
                          <span className="quote-mark" aria-hidden="true">
                            “
                          </span>
                        </div>
                        <h3>{w.content}</h3>
                        <div className="wish-bottom">
                          <button
                            className="text-action"
                            onClick={() => pursue(w)}
                            disabled={pursuing === w.id}
                          >
                            {saved ? (
                              <>
                                <CircleCheck size={16} /> In your goals
                              </>
                            ) : (
                              <>
                                Make it my goal <ArrowRight size={16} />
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {!echoes.length && (
                  <div className="empty">
                    <Compass size={28} />
                    <h3>It's quiet here for now.</h3>
                    <p>Try another theme to discover more echoes.</p>
                    <button
                      className="secondary"
                      onClick={() => setFilter("ALL")}
                    >
                      See all echoes
                    </button>
                  </div>
                )}
              </>
            )}
            {view === "goals" && (
              <GoalDashboard
                goals={goals}
                demo={demo}
                onGoalUpdate={loadGoals}
                onDemoToggle={(g) =>
                  setGoals((gs) =>
                    gs.map((x) =>
                      x.id === g.id
                        ? {
                            ...x,
                            status:
                              x.status === "COMPLETED"
                                ? "IN_PROGRESS"
                                : "COMPLETED",
                          }
                        : x,
                    ),
                  )
                }
                onDiscover={() => setTab("feed")}
              />
            )}
            {view === "create" && (
              <section className="composer">
                <span className="eyebrow">A LETTER TO THE FUTURE</span>
                <h1>
                  Leave an <em>echo.</em>
                </h1>
                <p className="muted">
                  What is something you hope to do, learn, or become?
                </p>
                <form className="composer-form" onSubmit={submitWish}>
                  <label>
                    Your wish
                    <textarea
                      required
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="I wish to…"
                      rows={5}
                    />
                  </label>
                  <label>
                    Theme
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                    >
                      {cats.map((c) => (
                        <option key={c} value={c}>
                          {catLabel[c]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Life stage
                    <select
                      value={age}
                      onChange={(e) => setAge(e.target.value as AgeRange)}
                    >
                      {Object.entries(ageRangeLabels).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="primary wide"
                    disabled={submitting || !content.trim()}
                  >
                    {submitting ? "Saving…" : "Share this wish"}
                    <ArrowRight size={17} />
                  </button>
                  {notice && (
                    <p role="status" className="success">
                      {notice}
                    </p>
                  )}
                </form>
              </section>
            )}
          </main>
          <nav className="bottom-nav" aria-label="Main navigation">
            <button
              aria-current={view === "feed" ? "page" : undefined}
              className={view === "feed" ? "active" : ""}
              onClick={() => setTab("feed")}
            >
              <Compass size={22} />
              <span>Discover</span>
            </button>
            <button
              aria-current={view === "create" ? "page" : undefined}
              className={"create-nav " + (view === "create" ? "active" : "")}
              onClick={() => setTab("create")}
            >
              <span className="plus-circle">
                <Plus size={24} />
              </span>
              <span>New echo</span>
            </button>
            <button
              aria-current={view === "goals" ? "page" : undefined}
              className={view === "goals" ? "active" : ""}
              onClick={() => setTab("goals")}
            >
              <span className="nav-icon">
                <Target size={22} />
                {active > 0 && <i>{active}</i>}
              </span>
              <span>My goals</span>
            </button>
          </nav>
        </div>
        {demo && (
          <footer className="demo-footer">
            Interactive demo · fictional content · no account or AI API calls
          </footer>
        )}
      </div>
    </div>
  );
}
