# 📋 Blackboard — Enterprise Mini Jira & Trello Clone with Activity Audit Log

> High-Performance Agile Project Management Platform with **Relational Database Architecture**, **Optimistic Drag-and-Drop Kanban Board**, **Subtasks Checklist**, **GitHub PR Linker**, **Instant Undo Action**, **Sprint Analytics Dashboard**, and **Immutable Event Streaming (Activity Audit Log)**.

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, **SQLite / PostgreSQL**, and **@hello-pangea/dnd**.

---

## 🌟 Key Engineering Highlights (System Design & Architecture)

1. **Relational Database & Integrity (Prisma ORM)**
   - Complete multi-tenant relational schema: `User`, `Workspace`, `WorkspaceMember`, `Board`, `Column`, `Task`, `Subtask`, `Tag`, `Comment`, and `ActivityLog`.
   - Foreign key constraints with `Cascade` deletions and `SetNull` safeguards on task reassignments.
   - Column and Task position indexing (`order` field) with atomic `$transaction` reordering algorithms.

2. **Optimistic Drag-and-Drop & Instant Undo Action (60 FPS Performance)**
   - Powered by `@hello-pangea/dnd`.
   - Instant visual update with background database synchronization via Next.js Server Actions.
   - **5-Second Toast Undo Banner:** Revert accidental moves or mistakes in 1 click with full state rollback.

3. **Subtasks & Interactive Granular Checklist**
   - Manage granular checklist items within the Task Modal.
   - Live **Progress Bar & Completion Fractions (e.g. `2/3 (66%)`)** rendered directly on Kanban task cards.

4. **GitHub PR & Branch Linker (Jira Software Integration Simulation)**
   - Link Git branch names (e.g. `feat/mfa-totp-auth`) and Pull Request numbers (e.g. `#42`).
   - Displays real-time status badges (`OPEN 🟢`, `MERGED 🟣`, `DRAFT ⚪`) on the Kanban Board.

5. **Atomic Activity Audit Log Engine**
   - Every mutation (`CREATE_TASK`, `MOVE_TASK`, `ASSIGN_TASK`, `UPDATE_TASK`, `DELETE_TASK`, `ADD_COMMENT`, `CREATE_COLUMN`) automatically triggers a structured audit record.
   - Stores metadata diffs in JSON format (e.g., `{ from: "To Do", to: "In Progress" }`).
   - Accessible via a slide-over board drawer, task detail history, and dedicated full-page audit log stream (`/activity`).

6. **Sprint Analytics & Velocity Dashboard (`/analytics`)**
   - Real-time Sprint Progress gauge, Active In-Progress count, and Overdue task monitoring.
   - Stage pipeline distributions, Priority risk matrix, and individual Team Workload completion rates.

7. **Sprint Calendar Milestone View (`/calendar`)**
   - Interactive monthly calendar mapping tasks to due dates with quick task creation on any date.

8. **Global Command Palette (`Ctrl + K` / `Cmd + K`)**
   - Spotlight search interface for instant task searching, rapid view navigation, and quick task creation.

9. **Multi-Role & Persona Simulation Switcher**
   - Interactive user switcher in the navbar to test role permissions (`ADMIN`, `MEMBER`, `VIEWER`) and live audit actor attribution without requiring complex OAuth setups.

---

## 🗄️ Database Schema Breakdown

```
+----------------+       +-------------------+       +---------------+
|     User       | <---> |  WorkspaceMember  | <---> |   Workspace   |
+----------------+       +-------------------+       +---------------+
        |                                                    |
        | (creator / assignee / author)                      | (1 to N)
        v                                                    v
+----------------+                                   +---------------+
|      Task      | <-------------------------------- |     Board     |
+----------------+                                   +---------------+
   |   |   |   |   |                                         |
   |   |   |   |   +-----------------------------------------+
   |   |   |   |
   |   |   |   +---> +-----------+
   |   |   |         |  Subtask  |
   |   |   |         +-----------+
   |   |   +-------> +-----------+
   |   |             |  Comment  |
   |   |             +-----------+
   |   +-----------> +-----------+
   |                 |  TaskTag  | <---> +-----+
   |                 +-----------+       | Tag |
   |                                     +-----+
   v
+--------------------+
|    ActivityLog     |
+--------------------+
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database & Seed Initial Data
```bash
# Push schema to SQLite
npx prisma db push

# Seed realistic Sprint tasks, subtasks, users, and activity history
npx prisma db seed
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:4500](http://localhost:4500) in your browser.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 15/16](https://nextjs.org/) (App Router & Server Actions)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Glassmorphism UI
- **Database & ORM:** SQLite / PostgreSQL + Prisma ORM
- **Drag & Drop:** `@hello-pangea/dnd`
- **State Management:** Zustand
- **Icons & Dates:** Lucide React & `date-fns`
