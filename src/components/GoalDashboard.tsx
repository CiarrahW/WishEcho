import { useState } from "react";
import type { Goal } from "../types";
import {
  Check,
  CheckCircle2,
  Circle,
  ArrowUpRight,
  Sparkles,
  Target,
  Loader2,
} from "lucide-react";
import { sampleSteps } from "../demoData";

type Props = {
  goals: Goal[];
  demo?: boolean;
  onGoalUpdate: () => void;
  onDemoToggle?: (goal: Goal) => void;
  onDiscover: () => void;
};
const label = (s?: string) =>
  s
    ?.toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase()) || "Goal";
export function GoalDashboard({
  goals,
  demo,
  onGoalUpdate,
  onDemoToggle,
  onDiscover,
}: Props) {
  const [steps, setSteps] = useState<Record<string, string[]>>(() =>
    demo
      ? Object.fromEntries(
          goals
            .filter((g) => g.status === "IN_PROGRESS" && sampleSteps[g.wishId])
            .map((g) => [g.id, sampleSteps[g.wishId]]),
        )
      : {},
  );
  const [busy, setBusy] = useState<Record<string, boolean>>({}),
    [errors, setErrors] = useState<Record<string, string>>({});
  const complete = goals.filter((g) => g.status === "COMPLETED").length;
  const active = goals.filter((g) => g.status === "IN_PROGRESS").length;
  async function generate(goal: Goal) {
    setErrors((p) => ({ ...p, [goal.id]: "" }));
    if (demo) {
      setSteps((p) => ({
        ...p,
        [goal.id]: sampleSteps[goal.wishId] || [
          "Write down why this goal matters to you.",
          "Choose one small step you can finish in ten minutes.",
          "Schedule the next action and reflect on how it went.",
        ],
      }));
      return;
    }
    setBusy((p) => ({ ...p, [goal.id]: true }));
    try {
      const res = await fetch("/api/generate-steps", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({ wishContent: goal.wishContent }),
      });
      if (!res.ok)
        throw new Error("Could not generate steps. Please try again.");
      const data = await res.json();
      if (
        !Array.isArray(data.steps) ||
        !data.steps.every((s: unknown) => typeof s === "string")
      )
        throw new Error("Unexpected response. Please try again.");
      setSteps((p) => ({ ...p, [goal.id]: data.steps }));
    } catch (e) {
      setErrors((p) => ({
        ...p,
        [goal.id]: e instanceof Error ? e.message : "Please try again.",
      }));
    } finally {
      setBusy((p) => ({ ...p, [goal.id]: false }));
    }
  }
  async function toggle(goal: Goal) {
    if (demo) {
      onDemoToggle?.(goal);
      return;
    }
    setErrors((p) => ({ ...p, [goal.id]: "" }));
    try {
      const res = await fetch("/api/goals/" + encodeURIComponent(goal.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          status: goal.status === "COMPLETED" ? "IN_PROGRESS" : "COMPLETED",
        }),
      });
      if (!res.ok) throw new Error("Could not update goal. Please try again.");
      onGoalUpdate();
    } catch (e) {
      setErrors((p) => ({
        ...p,
        [goal.id]: e instanceof Error ? e.message : "Please try again.",
      }));
    }
  }
  return (
    <>
      <section className="goals-intro">
        <span className="eyebrow">A LITTLE EVERY DAY</span>
        <h1>
          Little steps,
          <br />
          <em>bigger dreams.</em>
        </h1>
        <p className="muted">
          Give old dreams a little space in your life today.
        </p>
        <div className="stats">
          <div>
            <strong>{String(active).padStart(2, "0")}</strong>
            <span>In progress</span>
          </div>
          <div>
            <strong>{String(complete).padStart(2, "0")}</strong>
            <span>Completed</span>
          </div>
          <div className="stat-ring">
            <svg viewBox="0 0 52 52" aria-hidden="true">
              <circle
                cx="26"
                cy="26"
                r="21"
                stroke="#E6E1D4"
                strokeWidth="4"
                fill="none"
              />
              <circle
                cx="26"
                cy="26"
                r="21"
                stroke="#9bad91"
                strokeWidth="4"
                fill="none"
                strokeDasharray={Math.PI * 42}
                strokeDashoffset={
                  Math.PI *
                  42 *
                  (1 - (goals.length ? complete / goals.length : 0))
                }
                transform="rotate(-90 26 26)"
                strokeLinecap="round"
              />
            </svg>
            <span>
              {goals.length ? Math.round((100 * complete) / goals.length) : 0}%
            </span>
          </div>
        </div>
      </section>
      <div className="section-heading">
        <h2>Your goals</h2>
        <button className="text-action" onClick={onDiscover}>
          Find an echo <ArrowUpRight size={15} />
        </button>
      </div>
      {goals.length === 0 && (
        <div className="empty">
          <Target size={28} />
          <h3>Nothing on your list yet.</h3>
          <p>Discover a wish and make it your own.</p>
          <button className="primary" onClick={onDiscover}>
            Explore echoes
          </button>
        </div>
      )}
      <div className="goal-grid">
        {goals.map((goal) => (
          <article
            className={
              "goal-card " + (goal.status === "COMPLETED" ? "completed" : "")
            }
            key={goal.id}
          >
            <div className="card-meta">
              <span className="tag">{label(goal.wishCategory)}</span>
              <button
                className="icon-button goal-check"
                onClick={() => toggle(goal)}
                aria-label={
                  goal.status === "COMPLETED"
                    ? "Mark in progress"
                    : "Mark completed"
                }
              >
                {goal.status === "COMPLETED" ? (
                  <CheckCircle2 size={23} />
                ) : (
                  <Circle size={23} />
                )}
              </button>
            </div>
            <h3>{goal.wishContent}</h3>
            {goal.status === "COMPLETED" ? (
              <span className="completed-label">
                <Check size={15} /> Completed
              </span>
            ) : (
              <div className="step-block">
                {steps[goal.id] ? (
                  <>
                    <div className="step-title">
                      <Sparkles size={15} />
                      <strong>
                        {demo ? "Example action plan" : "Your AI action plan"}
                      </strong>
                      <span>{demo ? "DEMO" : "GEMINI"}</span>
                    </div>
                    <ol>
                      {steps[goal.id].map((s, i) => (
                        <li key={i}>
                          <span>{String(i + 1).padStart(2, "0")}</span>
                          <p>{s}</p>
                        </li>
                      ))}
                    </ol>
                    <button
                      className="secondary wide"
                      onClick={() => toggle(goal)}
                    >
                      <Check size={16} /> Mark goal complete
                    </button>
                  </>
                ) : (
                  <button
                    className="secondary wide"
                    disabled={busy[goal.id]}
                    onClick={() => generate(goal)}
                  >
                    {busy[goal.id] ? (
                      <Loader2 className="animate-spin" size={17} />
                    ) : (
                      <Sparkles size={17} />
                    )}{" "}
                    {busy[goal.id]
                      ? "Creating your plan…"
                      : demo
                        ? "View example steps"
                        : "Generate my next steps"}
                  </button>
                )}
              </div>
            )}
            {errors[goal.id] && (
              <p className="error" role="alert">
                {errors[goal.id]}
              </p>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
