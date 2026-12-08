<p align="center">
  <img src="./assets/banner.jpg" alt="TaskWise AI — Plan, Organize, Achieve" width="720">
</p>

# TaskWise AI — Smart Task Management & Workforce Optimization

TaskWise AI is an interactive workforce optimization and smart task management web application. Rather than acting as a passive checklist, it helps managers decide what should be done next and how work can be distributed more efficiently across a team.

## Core Objective

TaskWise AI analyzes employee capacity, required skills, task priorities, and deadline pressure in real time to detect overloaded team members, surface delay risks, and generate explainable reassignment recommendations.

## Key Features

- **Smart Task Management:** Create, edit, delete, filter, and assign tasks in Kanban Board or Table view with live AI assignee suggestions.
- **Employee Workload Analysis:** Calculates active effort hours against weekly capacity (`>100%` Overloaded, `65%–100%` Optimal, `<65%` Available).
- **Priority & Deadline Analysis:** Scores tasks by deadline proximity, priority, effort, and assignee overload (`Overdue`, `At Risk`, `Watch`, `On Track`).
- **AI Task Recommendation:** Recommends task reassignments matching available capacity with required task skills, with hover-to-preview capacity impact.
- **Workload Optimization:** One-click Auto-Balance All with a Before -> After redistribution report and Undo support.
- **Productivity Dashboard:** Executive KPI summary cards, team capacity utilization chart (`100%` limit marker), task health donut chart, and priority queue.
- **Explainable Recommendations:** Clearly explains why each transfer or escalation is needed using real utilization and skill-match metrics.
- **Real-Time Updates:** Instant recalculation of KPIs, workload bars, risk levels, and optimization activity logs with `localStorage` persistence.

## Step-by-Step Workflow

1. **Task Creation:** Add tasks with title, priority, deadline, estimated effort hours, and required skills.
2. **Employee Assignment:** Assign tasks manually or use the live AI assignee fit picker.
3. **Workload Analysis:** Calculates utilization percentages and identifies overloaded vs. available employees.
4. **Task Priority Analysis:** Flags urgent, overdue, and potentially delayed work in the "What Should Be Done Next" queue.
5. **AI Recommendation:** Detects imbalances (e.g., Rahul Sharma overloaded at `120%` while Priya Nair has `25%` load and `Testing` skills) and explains why a transfer is needed.
6. **Apply Recommendation:** Approve individual suggestions or click Auto-Balance All to apply safe transfers and inspect the before/after breakdown.
7. **Dashboard Update:** Team Balance Score, capacity bars, risk badges, and the activity log recalculate automatically.

## Project Structure

    taskwise-ai/
    ├── index.html        # Unified SaaS workspace (Overview, Tasks, Team, Features, About Us)
    ├── styles.css        # Light/Dark theme design system, responsive sidebar, charts, and modals
    ├── app.js            # Workload, delay-risk, and AI recommendation engines + state persistence
    └── assets/
        ├── banner.jpg    # Project README banner
        └── logo.jpg      # Brand logo and favicon

## Tech Stack

- **Frontend:** Vanilla HTML5, CSS3, ES6+ JavaScript (zero build tools or external frameworks)
- **Persistence:** Browser `localStorage` (includes Reset Demo Data for the Rahul & Priya scenario)
- **UI & Accessibility:** Native `<dialog>` modals, semantic landmarks, responsive mobile drawer, keyboard `/` search shortcut, and Light/Dark theme toggle

## Running Locally

Open `taskwise-ai/index.html` directly in any modern browser, or serve it locally:

    cd taskwise-ai
    python -m http.server 8080

Then open `http://localhost:8080`.

## Deployment (Netlify)

Static site with no build step:

- **Publish directory:** `taskwise-ai`
- **Build command:** (leave empty)
