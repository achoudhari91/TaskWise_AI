(() => {
  'use strict';

  const STORAGE_KEY = 'taskwise_ai_state_v1';
  const THEME_KEY = 'taskwise_ai_theme_v1';

  const PRIORITY_WEIGHT = { Critical: 4, High: 3, Medium: 2, Low: 1 };
  const AVATAR_COLORS = ['#4f46e5', '#0284c7', '#059669', '#d97706', '#db2777', '#7c3aed', '#0d9488'];

  const VIEW_META = {
    dashboard: { title: 'Overview', sub: 'Real-time workload balance and AI decisions' },
    tasks: { title: 'Tasks', sub: 'Manage priorities, deadlines, skills, and assignments' },
    team: { title: 'Team Workload', sub: 'Utilization levels and skill coverage across staff' },
    features: { title: 'Features & Engine', sub: 'All 8 capabilities and the 7-step optimization workflow' },
    about: { title: 'About Us', sub: 'Mission, methodology, and explainable AI principles' }
  };

  const FEATURES_DATA = [
    {
      id: 'smart-tasks',
      num: 'FEATURE 01',
      title: 'Smart Task Management',
      short: 'Create, edit, delete, assign, and update tasks',
      step: 'Steps 1 & 2',
      summary: 'Create, edit, delete, assign, and update tasks with title, priority, deadline, estimated effort hours, and required skills — aided by a live AI assignee suggestion.',
      formula: 'Task Metadata = { Priority, Deadline, Effort Hours, Required Skills, Assignee }',
      points: [
        'Supports both Kanban Board and Data Table views with instant filtering.',
        'Live AI Fit Picker recommends the best employee while creating or editing a task.',
        'Flags skill gaps and unassigned work immediately.'
      ],
      jump: 'tasks',
      jumpLabel: 'Open Tasks Board'
    },
    {
      id: 'workload',
      num: 'FEATURE 02',
      title: 'Employee Workload Analysis',
      short: 'Calculate workload and spot overloaded staff',
      step: 'Step 3',
      summary: 'Calculates each employee’s active assigned effort hours against their weekly capacity and classifies them as Overloaded (>100%), Optimal (65%–100%), or Available (<65%).',
      formula: 'Utilization % = round((Active Effort Hours / Weekly Capacity) × 100)',
      points: [
        'Completed tasks automatically release weekly capacity.',
        'Highlights overloaded specialists like Rahul (120%) before deadlines slip.',
        'Surfaces available staff like Priya (25%) with spare bandwidth.'
      ],
      jump: 'team',
      jumpLabel: 'Open Team Workload'
    },
    {
      id: 'priority',
      num: 'FEATURE 03',
      title: 'Priority & Deadline Analysis',
      short: 'Identify urgent, overdue, and delayed tasks',
      step: 'Step 4',
      summary: 'Analyzes task priority, deadline proximity, effort hours, and assignee overload together to surface urgent, overdue, and potentially delayed deliverables.',
      formula: 'Risk Score = Deadline Urgency + (Priority × 6) + Overload Penalty + Skill Gap',
      points: [
        'Ranks tasks into Overdue, At Risk, Watch, and On Track tiers.',
        'Powers the "What Should Be Done Next" manager decision queue.',
        'Detects hidden delay risks on overloaded employees.'
      ],
      jump: 'dashboard',
      jumpLabel: 'View Next Queue'
    },
    {
      id: 'ai-rec',
      num: 'FEATURE 04',
      title: 'AI Task Recommendation',
      short: 'Skill and capacity-matched task reassignments',
      step: 'Step 5',
      summary: 'Optimization engine recommends transferring tasks from overloaded or mismatched staff to available team members who hold the exact required skills.',
      formula: 'Candidate Score = (Skill Match × 50) + (Capacity Headroom × 0.4) + Relief Bonus',
      points: [
        'Protects recipients from overload by capping projected load at ≤ 92%.',
        'Reserves projected capacity sequentially across multi-task scans.',
        'Applies transfers cleanly in one click with manager approval.'
      ],
      jump: 'dashboard',
      jumpLabel: 'Review AI Cards'
    },
    {
      id: 'optimization',
      num: 'FEATURE 05',
      title: 'Workload Optimization',
      short: 'Balance distribution fairly across employees',
      step: 'Steps 5 & 6',
      summary: 'Eliminates utilization spikes and idle bandwidth across the team. Hover any recommendation to preview projected capacity bars or apply safe batch balancing.',
      formula: 'Team Balance = 100 − (Overloaded × 14) − (StdDev(Utilization) × 0.65)',
      points: [
        'Hover-to-preview shows exact before/after bars against the 100% limit.',
        'Auto-Balance All applies safe transfers without creating new bottlenecks.',
        'Increases Team Balance Score and delivery predictability.'
      ],
      jump: 'dashboard',
      jumpLabel: 'Open Optimizer'
    },
    {
      id: 'dashboard',
      num: 'FEATURE 06',
      title: 'Productivity Dashboard',
      short: 'KPIs, charts, and team balance statistics',
      step: 'Step 7',
      summary: 'Displays total tasks, completion rate, at-risk/overdue counts, and overloaded staff alongside interactive capacity bars and a task health donut chart.',
      formula: 'Dashboard Metrics = { Total, Completion %, Overdue, At Risk, Balance Score }',
      points: [
        'Clean executive summary cards give instant situational awareness.',
        'Interactive SVG Donut chart breaks down completed vs at-risk vs overdue work.',
        'Action callout strip highlights the single highest-impact next step.'
      ],
      jump: 'dashboard',
      jumpLabel: 'Open Overview'
    },
    {
      id: 'explainable',
      num: 'FEATURE 07',
      title: 'Explainable Recommendations',
      short: 'Transparent reasoning behind every suggestion',
      step: 'Trust & Clarity',
      summary: 'Every recommendation explains why a task should be reassigned or escalated in plain language using concrete overload percentages, matched skills, and risk reduction.',
      formula: 'Explanation = Owner Load % + Matched Skills + Before/After Delta + Risk Reduction %',
      points: [
        'Managers always see the math before approving any change.',
        'Displays side-by-side before → after utilization for sender and recipient.',
        'No opaque black-box overrides.'
      ],
      jump: 'dashboard',
      jumpLabel: 'Inspect Reasoning'
    },
    {
      id: 'realtime',
      num: 'FEATURE 08',
      title: 'Real-Time Updates',
      short: 'Instant recalculation and audit history',
      step: 'Step 7',
      summary: 'Every approved recommendation, task creation, status update, or employee addition recalculates workloads, risk scores, KPIs, and activity history instantaneously.',
      formula: 'State Change → Save Storage → Recompute Workloads, Risks, KPIs & Recommendations',
      points: [
        'All changes persist automatically in browser storage.',
        'Every optimization and edit is recorded in the Recent Optimization Activity feed.',
        'Reset Demo Data restores the Rahul & Priya scenario anytime.'
      ],
      jump: 'dashboard',
      jumpLabel: 'View Activity Log'
    }
  ];

  let activeView = 'dashboard';
  let activeFeatureId = 'smart-tasks';
  let taskLayoutMode = 'board';
  let previewedRecKey = null;
  let walkthroughStep = null;
  let currentAiPickId = null;

  // ---------- Utilities ----------
  function offsetDateStr(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function daysUntil(dateStr) {
    if (!dateStr) return 7;
    const [y, m, d] = dateStr.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
  }

  function formatDeadlineLabel(dateStr) {
    const diff = daysUntil(dateStr);
    if (diff < -1) return `Overdue by ${Math.abs(diff)}d`;
    if (diff === -1) return 'Overdue by 1d';
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    return `Due in ${diff}d`;
  }

  function nowTimeLabel() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() || '').join('');
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  // ---------- Seed Data ----------
  function createSeedState() {
    return {
      employees: [
        { id: 'emp_rahul', name: 'Rahul Sharma', role: 'Full-Stack & QA Lead', weeklyCapacity: 40, avatarColor: '#4f46e5', skills: ['React', 'Node.js', 'API Design', 'Testing'] },
        { id: 'emp_priya', name: 'Priya Nair', role: 'QA & Automation Engineer', weeklyCapacity: 40, avatarColor: '#0284c7', skills: ['Testing', 'QA Automation', 'Playwright', 'API Testing'] },
        { id: 'emp_ananya', name: 'Ananya Rao', role: 'Backend & DevOps Engineer', weeklyCapacity: 40, avatarColor: '#7c3aed', skills: ['Python', 'Docker', 'PostgreSQL', 'API Design'] },
        { id: 'emp_meera', name: 'Meera Iyer', role: 'Data & Cloud Engineer', weeklyCapacity: 40, avatarColor: '#059669', skills: ['Python', 'SQL', 'Docker', 'Analytics'] },
        { id: 'emp_vikram', name: 'Vikram Patel', role: 'Frontend Architect', weeklyCapacity: 40, avatarColor: '#d97706', skills: ['React', 'TypeScript', 'UI/UX', 'CSS'] },
        { id: 'emp_arjun', name: 'Arjun Verma', role: 'Product Engineer', weeklyCapacity: 40, avatarColor: '#db2777', skills: ['React', 'UI/UX', 'Testing', 'Documentation'] }
      ],
      tasks: [
        { id: 'task_testing_rahul', title: 'End-to-End Checkout Testing', description: 'Execute full regression suite and payment edge-case verification before release.', priority: 'High', deadline: offsetDateStr(2), effortHours: 12, requiredSkills: ['Testing', 'QA Automation'], assigneeId: 'emp_rahul', status: 'Pending' },
        { id: 'task_api_rahul', title: 'Payment Gateway API Hardening', description: 'Add idempotency keys and retry backoff for gateway timeouts.', priority: 'Critical', deadline: offsetDateStr(1), effortHours: 14, requiredSkills: ['Node.js', 'API Design'], assigneeId: 'emp_rahul', status: 'In Progress' },
        { id: 'task_checkout_rahul', title: 'Checkout Flow Bug Fixes', description: 'Resolve coupon discount rounding edge cases on cart summary.', priority: 'High', deadline: offsetDateStr(2), effortHours: 12, requiredSkills: ['React', 'Node.js'], assigneeId: 'emp_rahul', status: 'Pending' },
        { id: 'task_webhook_rahul', title: 'Legacy Webhook Cleanup', description: 'Deprecate v1 webhook listeners and verify signature rotation.', priority: 'Medium', deadline: offsetDateStr(-1), effortHours: 10, requiredSkills: ['Node.js'], assigneeId: 'emp_rahul', status: 'Pending' },
        { id: 'task_smoke_priya', title: 'Smoke Test Suite Documentation', description: 'Document automated release smoke checklist for staging.', priority: 'Low', deadline: offsetDateStr(5), effortHours: 10, requiredSkills: ['Testing'], assigneeId: 'emp_priya', status: 'In Progress' },
        { id: 'task_sanity_priya', title: 'Staging Sanity Check', description: 'Verified build v2.4 staging smoke run with zero regressions.', priority: 'Medium', deadline: offsetDateStr(-2), effortHours: 6, requiredSkills: ['Testing'], assigneeId: 'emp_priya', status: 'Completed' },
        { id: 'task_billing_ananya', title: 'Billing Microservice Migration', description: 'Migrate invoice generation jobs to resilient worker queue.', priority: 'Critical', deadline: offsetDateStr(1), effortHours: 18, requiredSkills: ['Python', 'PostgreSQL'], assigneeId: 'emp_ananya', status: 'In Progress' },
        { id: 'task_db_ananya', title: 'Database Index Optimization', description: 'Reduce slow ledger query latency under peak load.', priority: 'High', deadline: offsetDateStr(3), effortHours: 16, requiredSkills: ['PostgreSQL'], assigneeId: 'emp_ananya', status: 'Pending' },
        { id: 'task_docker_ananya', title: 'Container Registry & CI Setup', description: 'Configure multi-stage Docker caching and image vulnerability scan.', priority: 'High', deadline: offsetDateStr(2), effortHours: 10, requiredSkills: ['Docker'], assigneeId: 'emp_ananya', status: 'Pending' },
        { id: 'task_cohort_meera', title: 'Weekly Cohort Retention Report', description: 'Build automated retention breakdown query for product review.', priority: 'Low', deadline: offsetDateStr(6), effortHours: 12, requiredSkills: ['SQL', 'Analytics'], assigneeId: 'emp_meera', status: 'In Progress' },
        { id: 'task_etl_meera', title: 'ETL Schema Audit', description: 'Completed warehouse column lineage validation.', priority: 'Medium', deadline: offsetDateStr(-3), effortHours: 8, requiredSkills: ['SQL', 'Python'], assigneeId: 'emp_meera', status: 'Completed' },
        { id: 'task_a11y_vikram', title: 'Dashboard Accessibility Pass', description: 'Keyboard navigation and contrast verification across views.', priority: 'Medium', deadline: offsetDateStr(4), effortHours: 18, requiredSkills: ['React', 'CSS'], assigneeId: 'emp_vikram', status: 'In Progress' },
        { id: 'task_tokens_vikram', title: 'Design Token System Upgrade', description: 'Unify spacing and semantic badge tokens across components.', priority: 'Low', deadline: offsetDateStr(7), effortHours: 14, requiredSkills: ['UI/UX', 'CSS'], assigneeId: 'emp_vikram', status: 'Pending' },
        { id: 'task_docs_arjun', title: 'Customer Onboarding Guide', description: 'Interactive walkthrough copy and UI screenshots for new managers.', priority: 'Low', deadline: offsetDateStr(6), effortHours: 14, requiredSkills: ['Documentation', 'UI/UX'], assigneeId: 'emp_arjun', status: 'In Progress' },
        { id: 'task_churn_unassigned', title: 'Customer Churn Alert Queries', description: 'Flag accounts with 40% week-over-week usage drop.', priority: 'High', deadline: offsetDateStr(1), effortHours: 8, requiredSkills: ['SQL', 'Analytics'], assigneeId: null, status: 'Pending' }
      ],
      dismissedRecKeys: [],
      activityLog: [
        { id: 'log_init', text: 'AI scan complete: detected overload on Rahul Sharma (120%) and Ananya Rao (110%).', time: nowTimeLabel() }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.employees) && Array.isArray(parsed.tasks)) return parsed;
      }
    } catch { /* fallback */ }
    return createSeedState();
  }

  let state = loadState();

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }

  function logActivity(text) {
    state.activityLog.unshift({ id: uid('log'), text, time: nowTimeLabel() });
    state.activityLog = state.activityLog.slice(0, 25);
  }

  // ---------- Core Intelligence Engines ----------
  function analyzeWorkloads(tasksOverride = state.tasks) {
    const map = new Map();
    for (const emp of state.employees) {
      const activeTasks = tasksOverride.filter(t => t.assigneeId === emp.id && t.status !== 'Completed');
      const assignedHours = activeTasks.reduce((sum, t) => sum + Number(t.effortHours || 0), 0);
      const cap = Math.max(1, Number(emp.weeklyCapacity || 40));
      const utilization = Math.round((assignedHours / cap) * 100);
      let status = 'Optimal';
      if (utilization > 100) status = 'Overloaded';
      else if (utilization < 65) status = 'Available';
      map.set(emp.id, { ...emp, activeTasks, assignedHours, utilization, status });
    }
    return map;
  }

  function skillMatchInfo(empSkills, requiredSkills) {
    const req = (requiredSkills || []).map(s => s.trim()).filter(Boolean);
    if (!req.length) return { matched: [], missing: [], ratio: 1 };
    const empLower = new Set((empSkills || []).map(s => s.trim().toLowerCase()));
    const matched = [];
    const missing = [];
    for (const r of req) {
      if (empLower.has(r.toLowerCase())) matched.push(r);
      else missing.push(r);
    }
    return { matched, missing, ratio: matched.length / req.length };
  }

  function analyzeTaskRisk(task, workloadMap) {
    if (task.status === 'Completed') return { level: 'Completed', score: 0 };
    const diff = daysUntil(task.deadline);
    const emp = task.assigneeId ? workloadMap.get(task.assigneeId) : null;
    let score = diff < 0 ? 55 : diff <= 1 ? 38 : diff <= 3 ? 22 : 6;
    score += (PRIORITY_WEIGHT[task.priority] || 2) * 6;
    if (!emp) score += 24;
    else if (emp.utilization > 100) score += 22;
    else if (emp.utilization >= 85) score += 10;
    if (emp && skillMatchInfo(emp.skills, task.requiredSkills).ratio === 0 && (task.requiredSkills || []).length > 0) score += 16;
    if (Number(task.effortHours) >= 12 && diff <= 2) score += 10;
    score = Math.min(100, score);
    let level = 'On Track';
    if (diff < 0) level = 'Overdue';
    else if (score >= 65) level = 'At Risk';
    else if (score >= 42) level = 'Watch';
    return { level, score };
  }

  function generateRecommendations(workloadMap) {
    const recommendations = [];
    const employees = Array.from(workloadMap.values());
    const activeTasks = state.tasks.filter(t => t.status !== 'Completed');
    const projectedHours = new Map(employees.map(e => [e.id, e.assignedHours]));

    const analyzed = activeTasks
      .map(task => ({ task, risk: analyzeTaskRisk(task, workloadMap) }))
      .sort((a, b) => b.risk.score - a.risk.score);

    for (const { task, risk } of analyzed) {
      const currentEmp = task.assigneeId ? workloadMap.get(task.assigneeId) : null;
      const currentProjHours = currentEmp ? projectedHours.get(currentEmp.id) : 0;
      const currentProjUtil = currentEmp ? Math.round((currentProjHours / currentEmp.weeklyCapacity) * 100) : 0;
      const currentSkillRatio = currentEmp ? skillMatchInfo(currentEmp.skills, task.requiredSkills).ratio : 0;

      const needsTransfer =
        !currentEmp ||
        currentProjUtil > 100 ||
        (currentProjUtil >= 85 && risk.score >= 60) ||
        (currentSkillRatio === 0 && (task.requiredSkills || []).length > 0);

      if (!needsTransfer) continue;

      let best = null;
      let bestScore = -Infinity;

      for (const cand of employees) {
        if (currentEmp && cand.id === currentEmp.id) continue;
        const candCurrHours = projectedHours.get(cand.id);
        const candAfterHours = candCurrHours + Number(task.effortHours || 0);
        const candCurrUtil = Math.round((candCurrHours / cand.weeklyCapacity) * 100);
        const candAfterUtil = Math.round((candAfterHours / cand.weeklyCapacity) * 100);
        if (candAfterUtil > 92) continue;
        if (currentEmp && candAfterUtil >= currentProjUtil - 12 && currentSkillRatio >= 0.5) continue;

        const sm = skillMatchInfo(cand.skills, task.requiredSkills);
        if ((task.requiredSkills || []).length > 0 && sm.ratio === 0) continue;

        const total = sm.ratio * 50 + (100 - candAfterUtil) * 0.4 + (currentEmp ? Math.max(0, currentProjUtil - candAfterUtil) * 0.25 : 22);
        if (total > bestScore) {
          bestScore = total;
          best = { emp: cand, candCurrUtil, candAfterUtil, candAfterHours, sm };
        }
      }

      if (best) {
        const recKey = `${task.id}::${currentEmp ? currentEmp.id : 'none'}::${best.emp.id}`;
        if (state.dismissedRecKeys.includes(recKey)) continue;

        const isAssign = !currentEmp;
        const fromAfterHours = currentEmp ? Math.max(0, currentProjHours - Number(task.effortHours)) : 0;
        const fromAfterUtil = currentEmp ? Math.round((fromAfterHours / currentEmp.weeklyCapacity) * 100) : 0;
        if (currentEmp) projectedHours.set(currentEmp.id, fromAfterHours);
        projectedHours.set(best.emp.id, best.candAfterHours);

        const matchedText = best.sm.matched.length ? best.sm.matched.join(', ') : 'general capacity';
        const riskReduction = Math.min(78, Math.max(28, Math.round((isAssign ? 48 : (currentProjUtil - best.candAfterUtil)) * 0.85)));
        const confidence = Math.min(98, Math.max(76, Math.round(62 + best.sm.ratio * 24 + (100 - best.candAfterUtil) * 0.16)));

        recommendations.push({
          key: recKey,
          type: isAssign ? 'assign' : 'reassign',
          taskId: task.id,
          taskTitle: task.title,
          effortHours: task.effortHours,
          fromEmployeeId: currentEmp ? currentEmp.id : null,
          fromEmployeeName: currentEmp ? currentEmp.name : 'Unassigned',
          fromBeforeUtil: currentProjUtil,
          fromAfterUtil,
          toEmployeeId: best.emp.id,
          toEmployeeName: best.emp.name,
          toBeforeUtil: best.candCurrUtil,
          toAfterUtil: best.candAfterUtil,
          confidence,
          riskReduction,
          headline: isAssign
            ? `Assign "${task.title}" to ${best.emp.name}`
            : `Move "${task.title}" from ${currentEmp.name} to ${best.emp.name}`,
          explanation: isAssign
            ? `Currently unassigned (${task.effortHours}h, ${formatDeadlineLabel(task.deadline).toLowerCase()}). ${best.emp.name} is at ${best.candCurrUtil}% load with matching ${matchedText} skills.`
            : `${currentEmp.name} is overloaded at ${currentProjUtil}% across ${currentEmp.activeTasks.length} tasks. ${best.emp.name} has spare capacity (${best.candCurrUtil}%) and holds ${matchedText} skills.`,
          factors: [`Skill: ${matchedText}`, `Risk -${riskReduction}%`, `${confidence}% match`]
        });
      } else if (risk.level === 'Overdue' && currentEmp) {
        const recKey = `prio::${task.id}::${currentEmp.id}`;
        if (!state.dismissedRecKeys.includes(recKey)) {
          recommendations.push({
            key: recKey,
            type: 'prioritize',
            taskId: task.id,
            taskTitle: task.title,
            effortHours: task.effortHours,
            fromEmployeeId: currentEmp.id,
            fromEmployeeName: currentEmp.name,
            toEmployeeId: currentEmp.id,
            toEmployeeName: currentEmp.name,
            confidence: 91,
            headline: `Escalate overdue task: "${task.title}"`,
            explanation: `${formatDeadlineLabel(task.deadline)} and still ${task.status} under ${currentEmp.name}. Elevate to Critical priority and start immediately.`,
            factors: [formatDeadlineLabel(task.deadline), currentEmp.name, 'Priority Escalation']
          });
        }
      }
    }
    return recommendations;
  }

  function computeTeamBalanceScore(workloadMap) {
    const emps = Array.from(workloadMap.values());
    if (!emps.length) return { score: 100, overloaded: 0, available: 0, optimal: 0 };
    const utils = emps.map(e => e.utilization);
    const mean = utils.reduce((a, b) => a + b, 0) / utils.length;
    const stdDev = Math.sqrt(utils.reduce((s, u) => s + Math.pow(u - mean, 2), 0) / utils.length);
    const overloaded = emps.filter(e => e.status === 'Overloaded').length;
    const available = emps.filter(e => e.status === 'Available').length;
    const optimal = emps.filter(e => e.status === 'Optimal').length;
    const score = Math.max(15, Math.min(99, 100 - overloaded * 14 - Math.round(stdDev * 0.65)));
    return { score, overloaded, available, optimal };
  }

  function simulatePostAiScore(recs) {
    const transferable = recs.filter(r => r.type !== 'prioritize');
    if (!transferable.length) return null;
    const simTasks = state.tasks.map(t => ({ ...t }));
    for (const r of transferable) {
      const target = simTasks.find(t => t.id === r.taskId);
      if (target) target.assigneeId = r.toEmployeeId;
    }
    return computeTeamBalanceScore(analyzeWorkloads(simTasks)).score;
  }

  function findBestFitForDraft(requiredSkills, effortHours, excludeTaskId = null) {
    const wm = analyzeWorkloads();
    let best = null;
    let bestScore = -Infinity;
    for (const emp of wm.values()) {
      const existing = excludeTaskId ? state.tasks.find(t => t.id === excludeTaskId) : null;
      const baseH = existing && existing.assigneeId === emp.id ? Math.max(0, emp.assignedHours - Number(existing.effortHours || 0)) : emp.assignedHours;
      const afterUtil = Math.round(((baseH + Number(effortHours || 0)) / emp.weeklyCapacity) * 100);
      const sm = skillMatchInfo(emp.skills, requiredSkills);
      const sc = sm.ratio * 60 + Math.max(-30, (100 - afterUtil) * 0.45);
      if (sc > bestScore) { bestScore = sc; best = { emp, afterUtil, sm }; }
    }
    return best;
  }

  // ---------- Actions ----------
  function applyRecommendation(recKey) {
    const wm = analyzeWorkloads();
    const rec = generateRecommendations(wm).find(r => r.key === recKey);
    if (!rec) return;
    const task = state.tasks.find(t => t.id === rec.taskId);
    if (!task) return;

    if (rec.type === 'prioritize') {
      task.priority = 'Critical';
      task.status = 'In Progress';
      logActivity(`Escalated "${task.title}" to Critical and moved to In Progress.`);
      showToast(`Escalated "${task.title}".`);
    } else {
      task.assigneeId = rec.toEmployeeId;
      logActivity(`Reassigned "${task.title}" (${task.effortHours}h) from ${rec.fromEmployeeName} to ${rec.toEmployeeName}.`);
      showToast(`Transferred "${task.title}" to ${rec.toEmployeeName}.`);
    }
    previewedRecKey = null;
    if (walkthroughStep === 5) walkthroughStep = 6;
    saveState();
    renderAll();
  }

  function applyAllSafeTransfers() {
    const previousTasks = state.tasks.map(t => ({ ...t, requiredSkills: [...(t.requiredSkills || [])] }));
    const beforeWm = analyzeWorkloads();
    const beforeBalance = computeTeamBalanceScore(beforeWm);
    const moves = [];
    const touchedIds = new Set();

    for (let i = 0; i < 10; i++) {
      const recs = generateRecommendations(analyzeWorkloads()).filter(r => r.type !== 'prioritize');
      if (!recs.length) break;
      const top = recs[0];
      const task = state.tasks.find(t => t.id === top.taskId);
      if (!task) break;
      task.assigneeId = top.toEmployeeId;
      if (top.fromEmployeeId) touchedIds.add(top.fromEmployeeId);
      touchedIds.add(top.toEmployeeId);
      moves.push({
        taskTitle: top.taskTitle,
        effortHours: top.effortHours,
        fromName: top.fromEmployeeName,
        toName: top.toEmployeeName,
        explanation: top.explanation
      });
      logActivity(`Auto-balance: moved "${task.title}" (${task.effortHours}h) from ${top.fromEmployeeName} to ${top.toEmployeeName}.`);
    }

    if (moves.length) {
      const afterWm = analyzeWorkloads();
      const afterBalance = computeTeamBalanceScore(afterWm);
      const employeeShifts = Array.from(touchedIds).map(id => {
        const b = beforeWm.get(id);
        const a = afterWm.get(id);
        return {
          name: a.name,
          beforeUtil: b.utilization,
          beforeHours: b.assignedHours,
          beforeStatus: b.status,
          afterUtil: a.utilization,
          afterHours: a.assignedHours,
          afterStatus: a.status,
          capacity: a.weeklyCapacity
        };
      });

      state.lastBalanceReport = {
        time: nowTimeLabel(),
        beforeScore: beforeBalance.score,
        afterScore: afterBalance.score,
        beforeOverloaded: beforeBalance.overloaded,
        afterOverloaded: afterBalance.overloaded,
        moves,
        employeeShifts,
        previousTasks
      };
      previewedRecKey = null;
      saveState();
      renderAll();
      showToast(`Balanced ${moves.length} task${moves.length > 1 ? 's' : ''}: Team Balance ${beforeBalance.score}% → ${afterBalance.score}%.`);
    }
  }

  function undoLastBalance() {
    if (!state.lastBalanceReport || !Array.isArray(state.lastBalanceReport.previousTasks)) return;
    state.tasks = state.lastBalanceReport.previousTasks;
    state.lastBalanceReport = null;
    logActivity('Undid last Auto-Balance operation.');
    saveState();
    renderAll();
    showToast('Reverted Auto-Balance changes.', 'info');
  }

  function dismissBalanceReport() {
    state.lastBalanceReport = null;
    saveState();
    renderBalanceReport();
  }

  function dismissRecommendation(recKey) {
    if (!state.dismissedRecKeys.includes(recKey)) {
      state.dismissedRecKeys.push(recKey);
      if (previewedRecKey === recKey) previewedRecKey = null;
      saveState();
      renderAll();
      showToast('Recommendation dismissed.', 'info');
    }
  }

  // ---------- Rendering ----------
  function renderAll() {
    const wm = analyzeWorkloads();
    const recs = generateRecommendations(wm);
    const balance = computeTeamBalanceScore(wm);

    renderSidebarAndCallout(wm, recs, balance);
    renderWalkthroughBanner(recs);
    renderNotifications(wm, recs);
    renderKPIs(wm, balance);
    renderBalanceReport();
    renderRecommendations(recs);
    renderDashboardWorkload(wm, recs);
    renderNextActionQueue(wm);
    renderCharts(wm);
    renderActivityLog();
    renderTasksView(wm);
    renderTeamView(wm);
    renderFeaturesView(wm, recs, balance);
    populateAssigneeFilter();
  }

  function renderSidebarAndCallout(wm, recs, balance) {
    document.getElementById('navRecBadge').textContent = String(recs.length);
    document.getElementById('navTaskBadge').textContent = String(state.tasks.filter(t => t.status !== 'Completed').length);

    document.getElementById('sidebarBalanceVal').textContent = `${balance.score}%`;
    document.getElementById('sidebarBalanceBar').style.width = `${balance.score}%`;

    const projected = simulatePostAiScore(recs);
    const dot = document.getElementById('calloutDot');
    const title = document.getElementById('calloutTitle');
    const sub = document.getElementById('calloutSub');
    const autoBtn = document.getElementById('btnAutoOptimize');

    dot.className = `status-indicator ${balance.overloaded > 0 ? 'is-warn' : 'is-ok'}`;
    if (balance.overloaded > 0) {
      title.textContent = `${balance.overloaded} overloaded employee${balance.overloaded > 1 ? 's' : ''} detected • Team Balance ${balance.score}%`;
      sub.textContent = projected ? `Applying AI recommendations boosts Team Balance to ${projected}%.` : 'Review recommendations below.';
    } else if (recs.length > 0) {
      title.textContent = `Team Balance ${balance.score}% • ${recs.length} optimization suggestion available`;
      sub.textContent = 'No staff overloads. Review pending recommendations to reduce deadline risk.';
    } else {
      title.textContent = `Team balanced at ${balance.score}%`;
      sub.textContent = 'All active tasks are distributed within safe capacity limits.';
    }
    autoBtn.disabled = recs.length === 0;
  }

  function renderWalkthroughBanner(recs) {
    const wtBanner = document.getElementById('walkthroughBanner');
    if (walkthroughStep === null) {
      wtBanner.hidden = true;
      return;
    }
    const rahulRec = recs.find(r => r.taskId === 'task_testing_rahul');
    const guides = [
      { title: 'Step 1 of 7: Task Creation', body: 'Tasks include title, priority, deadline, effort hours, and required skills like Testing.', cta: 'Open Task Creator', act: 'open-task-modal' },
      { title: 'Step 2 of 7: Employee Assignment', body: 'Rahul holds 4 active tasks while Priya has spare Testing capacity.', cta: 'View Tasks Board', act: 'jump-tasks' },
      { title: 'Step 3 of 7: Workload Analysis', body: 'Rahul is at 120% capacity (Overloaded); Priya is at 25% (Available).', cta: 'View Team Workload', act: 'jump-team' },
      { title: 'Step 4 of 7: Priority Analysis', body: 'End-to-End Checkout Testing is flagged At Risk because Rahul is overloaded.', cta: 'View Overview', act: 'jump-dashboard' },
      { title: 'Step 5 of 7: Explainable AI Recommendation', body: 'AI recommends moving End-to-End Checkout Testing (12h) from Rahul to Priya.', cta: 'Preview Chart Impact', act: 'highlight-rahul' },
      { title: 'Step 6 of 7: Apply Recommendation', body: rahulRec ? 'Click Apply Rahul → Priya to transfer the task and relieve overload.' : 'Transfer already applied! Click Reset Demo to replay.', cta: rahulRec ? 'Apply Rahul → Priya' : 'Reset Demo', act: rahulRec ? 'apply-rahul' : 'reset-demo' },
      { title: 'Step 7 of 7: Automatic Dashboard Update', body: 'Rahul drops to 90% (Optimal), Priya reaches 55%, and Team Balance jumps!', cta: 'Finish Walkthrough', act: 'close-tour' }
    ];
    const g = guides[walkthroughStep];
    wtBanner.hidden = false;
    wtBanner.innerHTML = `
      <div><h3>${esc(g.title)}</h3><p>${esc(g.body)}</p></div>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-sm" data-wt-nav="-1" ${walkthroughStep === 0 ? 'disabled' : ''}>Prev</button>
        <button type="button" class="btn btn-primary btn-sm" data-wt-action="${esc(g.act)}">${esc(g.cta)}</button>
        <button type="button" class="btn btn-secondary btn-sm" data-wt-nav="1" ${walkthroughStep === 6 ? 'disabled' : ''}>Next</button>
        <button type="button" class="btn btn-ghost btn-sm" data-wt-action="close-tour">Close</button>
      </div>
    `;
  }

  function renderNotifications(wm, recs) {
    const overdue = state.tasks.filter(t => t.status !== 'Completed' && daysUntil(t.deadline) < 0);
    const alerts = [
      ...recs.slice(0, 3).map(r => ({ title: r.headline, sub: r.factors.join(' • '), view: 'dashboard' })),
      ...overdue.slice(0, 2).map(t => ({ title: `Overdue: ${t.title}`, sub: formatDeadlineLabel(t.deadline), view: 'tasks' }))
    ];

    document.getElementById('notifDot').hidden = alerts.length === 0;
    document.getElementById('notifCountBadge').textContent = String(alerts.length);
    const listEl = document.getElementById('notifList');
    if (!alerts.length) {
      listEl.innerHTML = `<p style="margin:0.5rem; font-size:0.8rem; color:var(--text-muted)">All clear — no active alerts.</p>`;
      return;
    }
    listEl.innerHTML = alerts.map(a => `
      <button type="button" class="notif-item" data-notif-jump="${esc(a.view)}">
        <strong>${esc(a.title)}</strong>
        <span>${esc(a.sub)}</span>
      </button>
    `).join('');
  }

  function renderKPIs(wm, balance) {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.status === 'Completed').length;
    const rate = Math.round((completed / Math.max(1, total)) * 100);
    const overdue = state.tasks.filter(t => t.status !== 'Completed' && daysUntil(t.deadline) < 0).length;
    const atRisk = state.tasks.filter(t => {
      if (t.status === 'Completed') return false;
      const r = analyzeTaskRisk(t, wm);
      return r.level === 'At Risk' || r.level === 'Overdue';
    }).length;

    const cards = [
      { label: 'Total Tasks', value: total, meta: `${total - completed} active in queue`, icon: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
      { label: 'Completion Rate', value: `${rate}%`, meta: `${completed} of ${total} completed`, icon: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>' },
      { label: 'At-Risk / Overdue', value: `${atRisk}`, meta: `${overdue} overdue • ${atRisk - overdue} at risk`, icon: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>' },
      { label: 'Overloaded Staff', value: balance.overloaded, meta: `${balance.available} available with capacity`, icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>' }
    ];

    document.getElementById('kpiGrid').innerHTML = cards.map(c => `
      <div class="kpi-card">
        <div class="kpi-top">
          <span>${esc(c.label)}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c.icon}</svg>
        </div>
        <strong class="kpi-value">${esc(c.value)}</strong>
        <span class="kpi-meta">${esc(c.meta)}</span>
      </div>
    `).join('');
  }

  function renderBalanceReport() {
    const container = document.getElementById('balanceReportContainer');
    const rep = state.lastBalanceReport;
    if (!rep || !Array.isArray(rep.moves) || !rep.moves.length) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }

    const delta = rep.afterScore - rep.beforeScore;
    container.hidden = false;
    container.innerHTML = `
      <div class="balance-report" role="region" aria-label="Auto-Balance Explanation">
        <div class="br-head">
          <div>
            <h3 class="br-title">How TaskWise AI Balanced Your Team (${rep.beforeScore}% &rarr; ${rep.afterScore}%)</h3>
            <p class="br-sub">${rep.moves.length} task${rep.moves.length > 1 ? 's' : ''} redistributed &bull; Overloaded staff reduced from ${rep.beforeOverloaded} to ${rep.afterOverloaded} &bull; Applied at ${esc(rep.time)}</p>
          </div>
          <span class="badge badge-ok">${delta >= 0 ? `+${delta}%` : `${delta}%`} balance</span>
        </div>

        <div>
          <span class="br-section-label">1. Reassignments Executed</span>
          <div class="br-moves">
            ${rep.moves.map((m, i) => `
              <div class="br-move-item">
                <span class="br-move-num">${i + 1}</span>
                <div class="br-move-body">
                  <div class="br-move-top">
                    <strong>${esc(m.taskTitle)} (${m.effortHours}h)</strong>
                    <span class="br-move-route">${esc(m.fromName)} &rarr; ${esc(m.toName)}</span>
                  </div>
                  <p class="br-move-reason">${esc(m.explanation)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div>
          <span class="br-section-label">2. Employee Workload Shifts (Before &rarr; After)</span>
          <div class="br-shifts-grid">
            ${rep.employeeShifts.map(s => `
              <div class="br-shift-card">
                <div class="br-shift-top">
                  <strong>${esc(s.name)}</strong>
                  <span class="badge badge-${s.afterStatus.toLowerCase()}">${esc(s.afterStatus)}</span>
                </div>
                <div class="br-shift-delta">${s.beforeUtil}% (${s.beforeHours}h) &rarr; <strong>${s.afterUtil}% (${s.afterHours}h/${s.capacity}h)</strong></div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="br-foot">
          <button type="button" class="btn btn-secondary btn-sm" data-undo-balance="1">Undo Auto-Balance</button>
          <button type="button" class="btn btn-ghost btn-sm" data-dismiss-balance="1">Dismiss Summary</button>
        </div>
      </div>
    `;
  }

  function renderRecommendations(recs) {
    const listEl = document.getElementById('recommendationList');
    document.getElementById('aiRecCountPill').textContent = `${recs.length} active`;
    document.getElementById('btnApplyAllRecs').hidden = recs.filter(r => r.type !== 'prioritize').length < 2;

    if (!recs.length) {
      listEl.innerHTML = `
        <div class="empty-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
          <h3>Workload is balanced</h3>
          <p>No overloaded employees or unassigned urgent tasks detected. Create a task or reset the demo to test another scenario.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="btnInlineReset">Reset Demo Scenario</button>
        </div>
      `;
      const btn = document.getElementById('btnInlineReset');
      if (btn) btn.addEventListener('click', resetDemoState);
      return;
    }

    listEl.innerHTML = recs.map(rec => {
      const deltaHtml = rec.type === 'prioritize' ? '' : `
        <div class="rec-delta-row">
          <div class="rec-delta-item"><strong>${esc(rec.fromEmployeeName)}</strong><span>${rec.fromEmployeeId ? `${rec.fromBeforeUtil}% → ${rec.fromAfterUtil}%` : 'Unassigned'}</span></div>
          <span aria-hidden="true">&rarr;</span>
          <div class="rec-delta-item"><strong>${esc(rec.toEmployeeName)}</strong><span>${rec.toBeforeUtil}% → ${rec.toAfterUtil}%</span></div>
        </div>
      `;
      return `
        <article class="rec-card" data-preview-rec="${esc(rec.key)}">
          <div class="rec-top">
            <h3 class="rec-title">${esc(rec.headline)}</h3>
            <span class="badge badge-accent">${rec.confidence}% match</span>
          </div>
          <p class="rec-explain">${esc(rec.explanation)}</p>
          ${deltaHtml}
          <div class="rec-chips">${rec.factors.map(f => `<span class="chip">${esc(f)}</span>`).join('')}</div>
          <div class="rec-foot">
            <button type="button" class="btn btn-ghost btn-sm" data-dismiss-rec="${esc(rec.key)}">Dismiss</button>
            <button type="button" class="btn btn-ok btn-sm" data-apply-rec="${esc(rec.key)}">Apply Recommendation</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderDashboardWorkload(wm, recs) {
    const el = document.getElementById('dashboardWorkloadBars');
    const previewTag = document.getElementById('workloadPreviewTag');
    const preview = previewedRecKey ? recs.find(r => r.key === previewedRecKey) : null;
    previewTag.hidden = !preview;

    const sorted = Array.from(wm.values()).sort((a, b) => b.utilization - a.utilization);
    const scaleMax = 135;

    el.innerHTML = sorted.map(emp => {
      const slug = emp.status.toLowerCase();
      const fillPct = Math.min(100, (emp.utilization / scaleMax) * 100);
      let hi = false;
      let projPct = null;
      let projTxt = '';
      if (preview && preview.type !== 'prioritize') {
        if (emp.id === preview.fromEmployeeId) {
          hi = true;
          projPct = Math.min(100, (preview.fromAfterUtil / scaleMax) * 100);
          projTxt = ` → ${preview.fromAfterUtil}%`;
        } else if (emp.id === preview.toEmployeeId) {
          hi = true;
          projPct = Math.min(100, (preview.toAfterUtil / scaleMax) * 100);
          projTxt = ` → ${preview.toAfterUtil}%`;
        }
      }
      return `
        <div class="cap-row ${hi ? 'is-highlighted' : ''}">
          <div class="cap-head">
            <span class="cap-name">
              <span class="avatar-sm" style="background:${esc(emp.avatarColor)}">${esc(initials(emp.name))}</span>
              ${esc(emp.name)}
            </span>
            <span class="mono" style="font-size:0.76rem; color:var(--text-secondary)">
              ${emp.assignedHours}h/${emp.weeklyCapacity}h (${emp.utilization}%${projTxt})
              <span class="badge badge-${slug}" style="margin-left:0.3rem">${esc(emp.status)}</span>
            </span>
          </div>
          <div class="cap-track">
            <div class="cap-limit" title="100% Capacity"></div>
            <div class="cap-fill ${slug}" style="width:${fillPct.toFixed(1)}%; opacity:${projPct !== null ? '0.38' : '1'}"></div>
            ${projPct !== null ? `<div class="cap-projected" style="width:${projPct.toFixed(1)}%"></div>` : ''}
          </div>
        </div>
      `;
    }).join('') + `<div class="cap-axis"><span>0%</span><span>100% Limit</span><span>135%</span></div>`;
  }

  function renderNextActionQueue(wm) {
    const queueEl = document.getElementById('nextActionQueue');
    const ranked = state.tasks.filter(t => t.status !== 'Completed')
      .map(t => ({ task: t, risk: analyzeTaskRisk(t, wm) }))
      .sort((a, b) => b.risk.score - a.risk.score)
      .slice(0, 4);

    if (!ranked.length) {
      queueEl.innerHTML = `<p style="margin:0; font-size:0.81rem; color:var(--text-muted)">All tasks completed.</p>`;
      return;
    }

    queueEl.innerHTML = ranked.map(({ task, risk }, i) => {
      const emp = task.assigneeId ? wm.get(task.assigneeId) : null;
      return `
        <div class="queue-item">
          <span class="queue-rank">${i + 1}</span>
          <div class="queue-info">
            <strong title="${esc(task.title)}">${esc(task.title)}</strong>
            <small>${emp ? esc(emp.name) : 'Unassigned'} &bull; ${esc(formatDeadlineLabel(task.deadline))} &bull; ${task.effortHours}h</small>
          </div>
          <span class="badge badge-${risk.level.toLowerCase().replace(/\s+/g, '-')}">${esc(risk.level)}</span>
        </div>
      `;
    }).join('');
  }

  function renderCharts(wm) {
    const el = document.getElementById('taskHealthCharts');
    const total = Math.max(1, state.tasks.length);
    const completed = state.tasks.filter(t => t.status === 'Completed').length;
    let overdue = 0, atRisk = 0, healthy = 0;
    for (const t of state.tasks) {
      if (t.status === 'Completed') continue;
      const r = analyzeTaskRisk(t, wm);
      if (r.level === 'Overdue') overdue++;
      else if (r.level === 'At Risk') atRisk++;
      else healthy++;
    }
    const segs = [
      { label: 'Completed', count: completed, color: '#059669' },
      { label: 'On Track / Watch', count: healthy, color: '#4f46e5' },
      { label: 'At Risk', count: atRisk, color: '#d97706' },
      { label: 'Overdue', count: overdue, color: '#e11d48' }
    ];
    const r = 56;
    const circ = 2 * Math.PI * r;
    let off = 0;
    const circles = segs.filter(s => s.count > 0).map(s => {
      const len = (s.count / total) * circ;
      const c = `<circle cx="72" cy="72" r="${r}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 72 72)"/>`;
      off += len;
      return c;
    }).join('');

    el.innerHTML = `
      <div class="donut-wrap">
        <svg width="144" height="144" viewBox="0 0 144 144" aria-label="Task health distribution">
          <circle cx="72" cy="72" r="${r}" fill="none" stroke="var(--bg-subtle)" stroke-width="14"/>
          ${circles}
        </svg>
        <div class="donut-center"><strong>${state.tasks.length}</strong><small>Tasks</small></div>
      </div>
      <div class="legend-list">
        ${segs.map(s => `
          <div class="legend-row">
            <span class="legend-label"><span class="legend-dot" style="background:${s.color}"></span>${esc(s.label)}</span>
            <strong class="tabular">${s.count}</strong>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderActivityLog() {
    const logEl = document.getElementById('activityLog');
    if (!state.activityLog.length) {
      logEl.innerHTML = `<li class="activity-item"><span>No recent events logged.</span></li>`;
      return;
    }
    logEl.innerHTML = state.activityLog.map(item => `
      <li class="activity-item"><span>${esc(item.text)}</span><time>${esc(item.time)}</time></li>
    `).join('');
  }

  function getFilteredTasks(wm) {
    const q = document.getElementById('taskSearch').value.trim().toLowerCase();
    const st = document.getElementById('filterStatus').value;
    const pr = document.getElementById('filterPriority').value;
    const rk = document.getElementById('filterRisk').value;
    const asg = document.getElementById('filterAssignee').value;

    return state.tasks
      .map(task => ({ task, risk: analyzeTaskRisk(task, wm) }))
      .filter(({ task, risk }) => {
        if (st !== 'ALL' && task.status !== st) return false;
        if (pr !== 'ALL' && task.priority !== pr) return false;
        if (rk !== 'ALL' && risk.level !== rk) return false;
        if (asg === 'UNASSIGNED' && task.assigneeId) return false;
        if (asg !== 'ALL' && asg !== 'UNASSIGNED' && task.assigneeId !== asg) return false;
        if (q) {
          const emp = task.assigneeId ? wm.get(task.assigneeId) : null;
          const hay = [task.title, task.description, ...(task.requiredSkills || []), emp ? emp.name : 'unassigned'].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.task.status === 'Completed' && b.task.status !== 'Completed') return 1;
        if (a.task.status !== 'Completed' && b.task.status === 'Completed') return -1;
        return b.risk.score - a.risk.score;
      });
  }

  function renderTasksView(wm) {
    const filtered = getFilteredTasks(wm);
    const boardEl = document.getElementById('taskBoardContainer');
    const tableWrap = document.getElementById('taskTableContainer');
    const tbody = document.getElementById('taskTableBody');
    const emptyEl = document.getElementById('taskEmptyState');

    boardEl.hidden = taskLayoutMode !== 'board' || !filtered.length;
    tableWrap.hidden = taskLayoutMode !== 'table' || !filtered.length;
    emptyEl.hidden = filtered.length > 0;
    if (!filtered.length) return;

    if (taskLayoutMode === 'board') {
      boardEl.innerHTML = ['Pending', 'In Progress', 'Completed'].map(status => {
        const items = filtered.filter(x => x.task.status === status);
        const cards = !items.length
          ? `<p style="text-align:center; color:var(--text-muted); font-size:0.79rem; padding:1.25rem 0;">No tasks</p>`
          : items.map(({ task, risk }) => {
              const emp = task.assigneeId ? wm.get(task.assigneeId) : null;
              const nextStatus = status === 'Pending' ? 'In Progress' : status === 'In Progress' ? 'Completed' : 'Pending';
              const nextLabel = status === 'Pending' ? 'Start' : status === 'In Progress' ? 'Complete' : 'Reopen';
              return `
                <article class="k-card">
                  <div class="k-top">
                    <span class="badge badge-${task.priority.toLowerCase()}">${esc(task.priority)}</span>
                    <span class="badge badge-${task.status === 'Completed' ? 'completed' : risk.level.toLowerCase().replace(/\s+/g, '-')}">${task.status === 'Completed' ? 'Done' : esc(risk.level)}</span>
                  </div>
                  <h4>${esc(task.title)}</h4>
                  ${task.description ? `<p>${esc(task.description)}</p>` : ''}
                  <div class="rec-chips">${(task.requiredSkills || []).map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>
                  <div class="k-meta">
                    <span>${emp ? esc(emp.name) : 'Unassigned'}</span>
                    <span class="mono">${task.effortHours}h &bull; ${esc(formatDeadlineLabel(task.deadline))}</span>
                  </div>
                  <div class="k-foot">
                    <button type="button" class="btn btn-ghost btn-sm" data-edit-task="${esc(task.id)}">Edit</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-quick-status="${esc(task.id)}" data-next-status="${esc(nextStatus)}">${esc(nextLabel)}</button>
                  </div>
                </article>
              `;
            }).join('');
        return `<div class="kanban-col"><div class="kanban-head"><h3>${esc(status)}</h3><span class="badge badge-neutral">${items.length}</span></div>${cards}</div>`;
      }).join('');
    } else {
      tbody.innerHTML = filtered.map(({ task, risk }) => {
        const assignOpts = [`<option value="">Unassigned</option>`, ...state.employees.map(e => `<option value="${esc(e.id)}" ${task.assigneeId === e.id ? 'selected' : ''}>${esc(e.name)}</option>`)].join('');
        const statusOpts = ['Pending', 'In Progress', 'Completed'].map(s => `<option value="${s}" ${task.status === s ? 'selected' : ''}>${s}</option>`).join('');
        return `
          <tr>
            <td><strong>${esc(task.title)}</strong><div class="rec-chips" style="margin-top:0.35rem">${(task.requiredSkills || []).map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></td>
            <td><span class="badge badge-${task.priority.toLowerCase()}">${esc(task.priority)}</span></td>
            <td><span class="badge badge-${risk.level.toLowerCase().replace(/\s+/g, '-')}">${esc(risk.level)}</span><div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">${esc(formatDeadlineLabel(task.deadline))}</div></td>
            <td class="mono">${task.effortHours}h</td>
            <td><select class="inline-select" data-inline-assign="${esc(task.id)}">${assignOpts}</select></td>
            <td><select class="inline-select" data-inline-status="${esc(task.id)}">${statusOpts}</select></td>
            <td class="text-right">
              <button type="button" class="btn btn-ghost btn-sm" data-edit-task="${esc(task.id)}">Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" data-delete-task="${esc(task.id)}" aria-label="Delete">&times;</button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  function renderTeamView(wm) {
    const emps = Array.from(wm.values());
    const ov = emps.filter(e => e.status === 'Overloaded').length;
    const op = emps.filter(e => e.status === 'Optimal').length;
    const av = emps.filter(e => e.status === 'Available').length;
    document.getElementById('teamSummaryPills').innerHTML = `
      <span class="badge badge-overloaded">${ov} Overloaded</span>
      <span class="badge badge-optimal">${op} Optimal</span>
      <span class="badge badge-available">${av} Available</span>
    `;
    document.getElementById('teamGrid').innerHTML = emps.sort((a, b) => b.utilization - a.utilization).map(emp => {
      const slug = emp.status.toLowerCase();
      const tasks = !emp.activeTasks.length
        ? `<div class="emp-task-line"><span>No active tasks</span><span>0h</span></div>`
        : emp.activeTasks.map(t => `<div class="emp-task-line"><span title="${esc(t.title)}">${esc(t.title)}</span><strong class="mono">${t.effortHours}h</strong></div>`).join('');
      return `
        <article class="emp-card ${emp.status === 'Overloaded' ? 'is-overloaded' : ''}">
          <div class="emp-head">
            <div class="emp-id">
              <span class="avatar-md" style="background:${esc(emp.avatarColor)}">${esc(initials(emp.name))}</span>
              <div><h3>${esc(emp.name)}</h3><small>${esc(emp.role)}</small></div>
            </div>
            <span class="badge badge-${slug}">${esc(emp.status)}</span>
          </div>
          <div>
            <div class="cap-head" style="margin-bottom:0.35rem;"><span>Utilization</span><strong class="mono">${emp.assignedHours}h / ${emp.weeklyCapacity}h (${emp.utilization}%)</strong></div>
            <div class="cap-track"><div class="cap-fill ${slug}" style="width:${Math.min(100, (emp.utilization / 135) * 100).toFixed(1)}%"></div></div>
          </div>
          <div class="rec-chips">${emp.skills.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>
          <div class="emp-tasks-mini">${tasks}</div>
        </article>
      `;
    }).join('');
  }

  function renderFeaturesView(wm, recs, balance) {
    document.getElementById('featureNavList').innerHTML = FEATURES_DATA.map(f => `
      <button type="button" class="feature-nav-btn ${activeFeatureId === f.id ? 'is-active' : ''}" data-select-feature="${esc(f.id)}">
        <span>${esc(f.num)} &bull; ${esc(f.step)}</span>
        <strong>${esc(f.title)}</strong>
        <small>${esc(f.short)}</small>
      </button>
    `).join('');

    const feat = FEATURES_DATA.find(f => f.id === activeFeatureId) || FEATURES_DATA[0];
    let livePreviewHtml = '';
    if (feat.id === 'workload') {
      const top = Array.from(wm.values()).sort((a, b) => b.utilization - a.utilization).slice(0, 3);
      livePreviewHtml = `<div class="queue-list">${top.map(e => `<div class="queue-item"><div class="queue-info"><strong>${esc(e.name)}</strong><small>${e.assignedHours}h / ${e.weeklyCapacity}h</small></div><span class="badge badge-${e.status.toLowerCase()}">${e.utilization}% ${esc(e.status)}</span></div>`).join('')}</div>`;
    } else if (feat.id === 'ai-rec' || feat.id === 'explainable') {
      const r = recs[0];
      livePreviewHtml = r
        ? `<div class="rec-delta-row"><div class="rec-delta-item"><strong>${esc(r.headline)}</strong></div><span class="badge badge-accent">${r.confidence}% match</span></div>`
        : `<div class="rec-delta-row"><strong>All recommendations applied — team balanced at ${balance.score}%.</strong></div>`;
    } else {
      const done = state.tasks.filter(t => t.status === 'Completed').length;
      livePreviewHtml = `<div class="rec-delta-row"><div class="rec-delta-item"><strong>Active Tasks:</strong><span>${state.tasks.length - done}</span></div><div class="rec-delta-item"><strong>Team Balance:</strong><span>${balance.score}%</span></div><div class="rec-delta-item"><strong>AI Actions:</strong><span>${recs.length}</span></div></div>`;
    }

    document.getElementById('featureDetailPanel').innerHTML = `
      <div>
        <span class="badge badge-accent">${esc(feat.num)} &bull; ${esc(feat.step)}</span>
        <h3 style="margin:0.55rem 0 0.4rem; font-size:1.25rem; font-weight:700;">${esc(feat.title)}</h3>
        <p style="margin:0; font-size:0.87rem; color:var(--text-secondary); line-height:1.6;">${esc(feat.summary)}</p>
      </div>
      <div class="formula-box"><div>${esc(feat.formula)}</div></div>
      <div>
        <strong style="display:block; font-size:0.8rem; color:var(--text-secondary); margin-bottom:0.55rem;">Live Workspace Snapshot</strong>
        ${livePreviewHtml}
      </div>
      <ul class="check-list">
        ${feat.points.map(pt => `<li><span class="check-mark">&#10003;</span><span>${esc(pt)}</span></li>`).join('')}
      </ul>
      <div>
        <button type="button" class="btn btn-primary btn-sm" data-jump="${esc(feat.jump)}">${esc(feat.jumpLabel)} &rarr;</button>
      </div>
    `;

    const steps = [
      { num: '01', title: 'Task Creation', desc: 'Add tasks with priority, deadline, effort hours, and required skills.' },
      { num: '02', title: 'Employee Assignment', desc: 'Assign tasks using AI skill & capacity fit hints.' },
      { num: '03', title: 'Workload Analysis', desc: `${Array.from(wm.values()).filter(e => e.status === 'Overloaded').length} overloaded staff detected against 100% limits.` },
      { num: '04', title: 'Priority Analysis', desc: 'Scores urgent, overdue, and potentially delayed deliverables.' },
      { num: '05', title: 'AI Recommendation', desc: `${recs.length} explainable reassignment suggestion${recs.length === 1 ? '' : 's'} active.` },
      { num: '06', title: 'Apply Recommendation', desc: 'Approve changes in one click while keeping manager control.' },
      { num: '07', title: 'Dashboard Update', desc: 'Recalculates balance score, charts, and audit logs immediately.' }
    ];
    document.getElementById('pipelineSteps').innerHTML = steps.map((s, idx) => `
      <div class="step-card ${walkthroughStep === idx ? 'is-active' : ''}" data-pipe-step="${idx}">
        <span class="step-num">STEP ${s.num}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
      </div>
    `).join('');
  }

  function populateAssigneeFilter() {
    const sel = document.getElementById('filterAssignee');
    const prev = sel.value;
    sel.innerHTML = [`<option value="ALL">All Employees</option>`, `<option value="UNASSIGNED">Unassigned</option>`, ...state.employees.map(e => `<option value="${esc(e.id)}">${esc(e.name)}</option>`)].join('');
    if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
  }

  // ---------- Modals & Validation ----------
  const taskDialog = document.getElementById('taskDialog');
  const employeeDialog = document.getElementById('employeeDialog');

  function updateModalAiFit() {
    const id = document.getElementById('taskIdInput').value || null;
    const effort = Number(document.getElementById('taskEffortInput').value) || 8;
    const skills = document.getElementById('taskSkillsInput').value.split(',').map(s => s.trim()).filter(Boolean);
    const best = findBestFitForDraft(skills, effort, id);
    const fitText = document.getElementById('aiFitSuggestionText');
    const useBtn = document.getElementById('btnUseAiPick');
    if (!best) { currentAiPickId = null; useBtn.hidden = true; fitText.textContent = 'Add team members first.'; return; }
    currentAiPickId = best.emp.id;
    useBtn.hidden = false;
    fitText.textContent = `${best.emp.name} (${best.emp.utilization}% → ${best.afterUtil}% after +${effort}h) • ${best.sm.matched.length ? `Matches ${best.sm.matched.join(', ')}` : 'Best available capacity'}`;
  }

  function openTaskModal(taskId = null) {
    const wm = analyzeWorkloads();
    const editing = taskId ? state.tasks.find(t => t.id === taskId) : null;
    document.getElementById('taskFormError').hidden = true;
    document.getElementById('taskDialogTitle').textContent = editing ? 'Edit Task' : 'Create New Task';
    document.getElementById('taskSubmitBtn').textContent = editing ? 'Update Task' : 'Save Task';
    document.getElementById('taskIdInput').value = editing ? editing.id : '';
    document.getElementById('taskTitleInput').value = editing ? editing.title : '';
    document.getElementById('taskDescInput').value = editing ? (editing.description || '') : '';
    document.getElementById('taskPriorityInput').value = editing ? editing.priority : 'High';
    document.getElementById('taskDeadlineInput').value = editing ? editing.deadline : offsetDateStr(3);
    document.getElementById('taskEffortInput').value = editing ? editing.effortHours : 8;
    document.getElementById('taskStatusInput').value = editing ? editing.status : 'Pending';
    document.getElementById('taskSkillsInput').value = editing ? (editing.requiredSkills || []).join(', ') : '';

    document.getElementById('taskAssigneeInput').innerHTML = [
      `<option value="">Unassigned (AI recommends)</option>`,
      ...Array.from(wm.values()).map(e => `<option value="${esc(e.id)}" ${editing && editing.assigneeId === e.id ? 'selected' : ''}>${esc(e.name)} (${e.utilization}% ${e.status})</option>`)
    ].join('');

    const allSkills = Array.from(new Set(state.employees.flatMap(e => e.skills))).slice(0, 8);
    document.getElementById('skillSuggestionChips').innerHTML = allSkills.map(s => `<button type="button" class="chip-btn" data-add-skill="${esc(s)}">+ ${esc(s)}</button>`).join('');
    updateModalAiFit();
    taskDialog.showModal();
  }

  document.getElementById('taskSkillsInput').addEventListener('input', updateModalAiFit);
  document.getElementById('taskEffortInput').addEventListener('input', updateModalAiFit);
  document.getElementById('btnUseAiPick').addEventListener('click', () => {
    if (currentAiPickId) document.getElementById('taskAssigneeInput').value = currentAiPickId;
  });

  document.getElementById('taskForm').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('taskFormError');
    const id = document.getElementById('taskIdInput').value;
    const title = document.getElementById('taskTitleInput').value.trim();
    const description = document.getElementById('taskDescInput').value.trim();
    const priority = document.getElementById('taskPriorityInput').value;
    const deadline = document.getElementById('taskDeadlineInput').value;
    const effortHours = Number(document.getElementById('taskEffortInput').value);
    const status = document.getElementById('taskStatusInput').value;
    const requiredSkills = document.getElementById('taskSkillsInput').value.split(',').map(s => s.trim()).filter(Boolean);
    const assigneeId = document.getElementById('taskAssigneeInput').value || null;

    if (!title || !deadline || !(effortHours > 0)) {
      errEl.textContent = 'Please provide a valid title, deadline, and effort hours.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;

    if (id) {
      const idx = state.tasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        state.tasks[idx] = { ...state.tasks[idx], title, description, priority, deadline, effortHours, status, requiredSkills, assigneeId };
        logActivity(`Updated "${title}".`);
        showToast(`Updated "${title}".`);
      }
    } else {
      state.tasks.unshift({ id: uid('task'), title, description, priority, deadline, effortHours, requiredSkills, assigneeId, status });
      logActivity(`Created "${title}" (${effortHours}h).`);
      showToast(`Created "${title}".`);
    }
    state.dismissedRecKeys = [];
    saveState();
    taskDialog.close();
    renderAll();
  });

  document.getElementById('employeeForm').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('empFormError');
    const name = document.getElementById('empNameInput').value.trim();
    const role = document.getElementById('empRoleInput').value.trim();
    const weeklyCapacity = Number(document.getElementById('empCapacityInput').value) || 40;
    const skills = document.getElementById('empSkillsInput').value.split(',').map(s => s.trim()).filter(Boolean);
    if (!name || !role) {
      errEl.textContent = 'Please enter both name and role.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    state.employees.push({ id: uid('emp'), name, role, weeklyCapacity, avatarColor: AVATAR_COLORS[state.employees.length % AVATAR_COLORS.length], skills });
    state.dismissedRecKeys = [];
    logActivity(`Added ${name} (${role}).`);
    saveState();
    employeeDialog.close();
    e.target.reset();
    renderAll();
    showToast(`${name} added to team.`);
  });

  // ---------- Navigation, Sidebar, Search, Theme & Events ----------
  function switchView(viewName) {
    activeView = viewName;
    const meta = VIEW_META[viewName] || VIEW_META.dashboard;
    document.getElementById('topbarTitle').textContent = meta.title;
    document.getElementById('topbarSubtitle').textContent = meta.sub;
    document.querySelectorAll('.side-link[data-view]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.hidden = sec.id !== `view-${viewName}`;
    });
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeSidebar() {
    document.getElementById('appSidebar').classList.remove('is-open');
    document.getElementById('sidebarBackdrop').classList.remove('is-open');
  }

  function showToast(message, tone = 'success') {
    const region = document.getElementById('toastRegion');
    const toast = document.createElement('div');
    toast.className = `toast is-${tone}`;
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
  }

  function resetDemoState() {
    state = createSeedState();
    previewedRecKey = null;
    saveState();
    renderAll();
    showToast('Restored Rahul & Priya demo scenario.', 'info');
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const isLight = theme === 'light';
    const sunEl = document.getElementById('themeIconSun');
    const moonEl = document.getElementById('themeIconMoon');
    sunEl.toggleAttribute('hidden', isLight);
    moonEl.toggleAttribute('hidden', !isLight);
    const toggleBtn = document.getElementById('btnThemeToggle');
    const label = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('title', label);
  }
  applyTheme(localStorage.getItem(THEME_KEY) || 'light');

  const recListEl = document.getElementById('recommendationList');
  recListEl.addEventListener('mouseover', e => {
    const card = e.target.closest('[data-preview-rec]');
    const key = card ? card.dataset.previewRec : null;
    if (key !== previewedRecKey) {
      previewedRecKey = key;
      const wm = analyzeWorkloads();
      renderDashboardWorkload(wm, generateRecommendations(wm));
    }
  });
  recListEl.addEventListener('mouseleave', () => {
    if (previewedRecKey !== null) {
      previewedRecKey = null;
      const wm = analyzeWorkloads();
      renderDashboardWorkload(wm, generateRecommendations(wm));
    }
  });

  const globalSearch = document.getElementById('globalSearchInput');
  globalSearch.addEventListener('input', () => {
    document.getElementById('taskSearch').value = globalSearch.value;
    if (globalSearch.value.trim() && activeView !== 'tasks') switchView('tasks');
    renderTasksView(analyzeWorkloads());
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      globalSearch.focus();
    }
  });

  const notifBtn = document.getElementById('btnNotifications');
  const notifPop = document.getElementById('notifPopover');
  notifBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = notifPop.hidden;
    notifPop.hidden = !open;
    notifBtn.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.notif-wrap')) {
      notifPop.hidden = true;
      notifBtn.setAttribute('aria-expanded', 'false');
    }

    const notifJump = e.target.closest('[data-notif-jump]');
    if (notifJump) { notifPop.hidden = true; switchView(notifJump.dataset.notifJump); return; }

    const navBtn = e.target.closest('.side-link[data-view]');
    if (navBtn) { switchView(navBtn.dataset.view); return; }

    const jumpBtn = e.target.closest('[data-jump]');
    if (jumpBtn) { e.preventDefault(); switchView(jumpBtn.dataset.jump); return; }

    const featBtn = e.target.closest('[data-select-feature]');
    if (featBtn) {
      activeFeatureId = featBtn.dataset.selectFeature;
      const wm = analyzeWorkloads();
      const recs = generateRecommendations(wm);
      renderFeaturesView(wm, recs, computeTeamBalanceScore(wm));
      return;
    }

    const modeBtn = e.target.closest('[data-task-mode]');
    if (modeBtn) {
      taskLayoutMode = modeBtn.dataset.taskMode;
      document.querySelectorAll('[data-task-mode]').forEach(b => b.classList.toggle('is-active', b.dataset.taskMode === taskLayoutMode));
      renderTasksView(analyzeWorkloads());
      return;
    }

    const pipeBtn = e.target.closest('[data-pipe-step]');
    if (pipeBtn) {
      walkthroughStep = Number(pipeBtn.dataset.pipeStep);
      switchView('dashboard');
      renderAll();
      return;
    }

    const wtNav = e.target.closest('[data-wt-nav]');
    if (wtNav) {
      walkthroughStep = Math.max(0, Math.min(6, (walkthroughStep ?? 0) + Number(wtNav.dataset.wtNav)));
      if (walkthroughStep === 1) switchView('tasks');
      else if (walkthroughStep === 2) switchView('team');
      else switchView('dashboard');
      renderAll();
      return;
    }

    const wtAct = e.target.closest('[data-wt-action]');
    if (wtAct) {
      const a = wtAct.dataset.wtAction;
      if (a === 'close-tour') { walkthroughStep = null; renderAll(); }
      else if (a === 'open-task-modal') openTaskModal();
      else if (a === 'jump-tasks') switchView('tasks');
      else if (a === 'jump-team') switchView('team');
      else if (a === 'jump-dashboard') switchView('dashboard');
      else if (a === 'highlight-rahul') {
        switchView('dashboard');
        const wm = analyzeWorkloads();
        const r = generateRecommendations(wm).find(x => x.taskId === 'task_testing_rahul');
        if (r) { previewedRecKey = r.key; renderDashboardWorkload(wm, generateRecommendations(wm)); }
      } else if (a === 'apply-rahul') {
        const r = generateRecommendations(analyzeWorkloads()).find(x => x.taskId === 'task_testing_rahul');
        if (r) applyRecommendation(r.key);
      } else if (a === 'reset-demo') resetDemoState();
      return;
    }

    const applyBtn = e.target.closest('[data-apply-rec]');
    if (applyBtn) { applyRecommendation(applyBtn.dataset.applyRec); return; }

    const undoBalBtn = e.target.closest('[data-undo-balance]');
    if (undoBalBtn) { undoLastBalance(); return; }

    const disBalBtn = e.target.closest('[data-dismiss-balance]');
    if (disBalBtn) { dismissBalanceReport(); return; }

    const disBtn = e.target.closest('[data-dismiss-rec]');
    if (disBtn) { dismissRecommendation(disBtn.dataset.dismissRec); return; }

    const qBtn = e.target.closest('[data-quick-status]');
    if (qBtn) {
      const t = state.tasks.find(x => x.id === qBtn.dataset.quickStatus);
      if (t) {
        t.status = qBtn.dataset.nextStatus;
        state.dismissedRecKeys = [];
        logActivity(`Marked "${t.title}" as ${t.status}.`);
        saveState();
        renderAll();
        showToast(`"${t.title}" marked ${t.status}.`);
      }
      return;
    }

    const editBtn = e.target.closest('[data-edit-task]');
    if (editBtn) { openTaskModal(editBtn.dataset.editTask); return; }

    const delBtn = e.target.closest('[data-delete-task]');
    if (delBtn) {
      const t = state.tasks.find(x => x.id === delBtn.dataset.deleteTask);
      if (t) {
        state.tasks = state.tasks.filter(x => x.id !== t.id);
        logActivity(`Deleted "${t.title}".`);
        saveState();
        renderAll();
        showToast(`Deleted "${t.title}".`, 'warn');
      }
      return;
    }

    const closeDlg = e.target.closest('[data-close-dialog]');
    if (closeDlg) {
      const dlg = document.getElementById(closeDlg.dataset.closeDialog);
      if (dlg && dlg.open) dlg.close();
      return;
    }

    const chip = e.target.closest('[data-add-skill]');
    if (chip) {
      const input = document.getElementById('taskSkillsInput');
      const list = input.value.split(',').map(s => s.trim()).filter(Boolean);
      const sk = chip.dataset.addSkill;
      if (!list.some(s => s.toLowerCase() === sk.toLowerCase())) {
        list.push(sk);
        input.value = list.join(', ');
        updateModalAiFit();
      }
    }
  });

  for (const dlg of [taskDialog, employeeDialog]) {
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  document.addEventListener('change', e => {
    const asg = e.target.closest('[data-inline-assign]');
    if (asg) {
      const t = state.tasks.find(x => x.id === asg.dataset.inlineAssign);
      if (t) {
        t.assigneeId = asg.value || null;
        const emp = t.assigneeId ? state.employees.find(x => x.id === t.assigneeId) : null;
        state.dismissedRecKeys = [];
        logActivity(`Assigned "${t.title}" to ${emp ? emp.name : 'Unassigned'}.`);
        saveState();
        renderAll();
        showToast(`Assigned to ${emp ? emp.name : 'Unassigned'}.`);
      }
      return;
    }
    const st = e.target.closest('[data-inline-status]');
    if (st) {
      const t = state.tasks.find(x => x.id === st.dataset.inlineStatus);
      if (t) {
        t.status = st.value;
        state.dismissedRecKeys = [];
        logActivity(`Marked "${t.title}" as ${t.status}.`);
        saveState();
        renderAll();
        showToast(`Marked ${t.status}.`);
      }
    }
  });

  // Controls
  document.getElementById('btnOpenSidebar').addEventListener('click', () => {
    const layout = document.querySelector('.workspace-layout');
    const sidebar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const btn = document.getElementById('btnOpenSidebar');

    if (window.innerWidth <= 920) {
      const opening = !sidebar.classList.contains('is-open');
      sidebar.classList.toggle('is-open', opening);
      backdrop.classList.toggle('is-open', opening);
      btn.setAttribute('aria-expanded', String(opening));
    } else {
      const collapsed = layout.classList.toggle('is-sidebar-collapsed');
      btn.setAttribute('aria-expanded', String(!collapsed));
    }
  });
  document.getElementById('btnCloseSidebar').addEventListener('click', closeSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebar);

  document.getElementById('btnNewTaskTop').addEventListener('click', () => openTaskModal());
  document.getElementById('btnNewTaskBoard').addEventListener('click', () => openTaskModal());
  document.getElementById('btnAddEmployee').addEventListener('click', () => {
    document.getElementById('empFormError').hidden = true;
    employeeDialog.showModal();
  });
  document.getElementById('btnResetDemo').addEventListener('click', resetDemoState);

  function startGuidedTour() {
    resetDemoState();
    switchView('dashboard');
    walkthroughStep = 0;
    renderAll();
  }

  document.getElementById('btnStartTour').addEventListener('click', startGuidedTour);
  document.getElementById('btnTryRahulPriya').addEventListener('click', startGuidedTour);
  document.getElementById('btnAboutRunDemo').addEventListener('click', startGuidedTour);
  document.getElementById('btnAboutRahulPriya').addEventListener('click', () => {
    resetDemoState();
    switchView('dashboard');
    walkthroughStep = 5;
    renderAll();
  });

  document.getElementById('btnRunScan').addEventListener('click', () => {
    const listEl = document.getElementById('recommendationList');
    listEl.innerHTML = `<div class="skeleton-stack"><div class="skeleton-box"></div><div class="skeleton-box"></div></div>`;
    setTimeout(() => {
      renderAll();
      showToast('AI optimization scan refreshed.', 'info');
    }, 280);
  });

  document.getElementById('btnAutoOptimize').addEventListener('click', () => {
    const recs = generateRecommendations(analyzeWorkloads());
    if (recs.length) applyRecommendation(recs[0].key);
  });

  document.getElementById('btnApplyAllRecs').addEventListener('click', applyAllSafeTransfers);
  document.getElementById('btnClearLog').addEventListener('click', () => {
    state.activityLog = [];
    saveState();
    renderActivityLog();
  });

  document.getElementById('btnThemeToggle').addEventListener('click', () => {
    applyTheme((document.documentElement.getAttribute('data-theme') || 'light') === 'light' ? 'dark' : 'light');
  });

  for (const id of ['taskSearch', 'filterStatus', 'filterPriority', 'filterRisk', 'filterAssignee']) {
    document.getElementById(id).addEventListener('input', () => renderTasksView(analyzeWorkloads()));
    document.getElementById(id).addEventListener('change', () => renderTasksView(analyzeWorkloads()));
  }
  document.getElementById('btnClearTaskFilters').addEventListener('click', () => {
    document.getElementById('taskSearch').value = '';
    ['filterStatus', 'filterPriority', 'filterRisk', 'filterAssignee'].forEach(id => { document.getElementById(id).value = 'ALL'; });
    renderTasksView(analyzeWorkloads());
  });

  renderAll();
  const params = new URLSearchParams(window.location.search);
  const rv = params.get('view');
  if (rv && VIEW_META[rv]) switchView(rv);
  if (params.get('demo') === 'tour') startGuidedTour();
})();
