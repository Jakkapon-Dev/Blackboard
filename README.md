# 📋 Blackboard — Enterprise Mini Jira & Trello Clone with Activity Audit Log

> High-Performance Agile Project Management Platform with **Relational Database Architecture**, **Optimistic Drag-and-Drop Kanban Board**, and **Immutable Event Streaming (Activity Audit Log)**.

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, **SQLite / PostgreSQL**, and **@hello-pangea/dnd**.

---

## 🌟 Key Engineering Highlights (System Design & Architecture)

1. **Relational Database & Integrity (Prisma ORM)**
   - Complete multi-tenant relational schema: `User`, `Workspace`, `WorkspaceMember`, `Board`, `Column`, `Task`, `Tag`, `Comment`, and `ActivityLog`.
   - Foreign key constraints with `Cascade` deletions and `SetNull` safeguards on task reassignments.
   - Column and Task position indexing (`order` field) with atomic `$transaction` reordering algorithms.

2. **Optimistic Drag-and-Drop (60 FPS Performance)**
   - Powered by `@hello-pangea/dnd`.
   - Intra-column and cross-column reordering renders instantaneously on the client while synchronizing to the database via Next.js Server Actions.
   - Automatic rollback if a backend conflict or network failure occurs.

3. **Atomic Activity Audit Log Engine**
   - Every mutation (`CREATE_TASK`, `MOVE_TASK`, `ASSIGN_TASK`, `UPDATE_TASK`, `DELETE_TASK`, `ADD_COMMENT`, `CREATE_COLUMN`) automatically triggers a structured audit record.
   - Stores metadata diffs in JSON format (e.g., `{ from: "To Do", to: "In Progress" }`).
   - Accessible via a slide-over board drawer, task detail history, and dedicated full-page audit log stream.

4. **Multi-Role & Persona Simulation Switcher**
   - Interactive user switcher in the navbar to test role permissions (`ADMIN`, `MEMBER`, `VIEWER`) and live audit actor attribution without requiring complex OAuth setups.

5. **Modern Dark-Slate & Glassmorphism Aesthetic**
   - High-contrast accessibility tokens, smooth micro-interactions, responsive sidebars, custom webkit scrollbars, and filter toolbars.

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
   |   |   |   |                                             |
   |   |   |   +---------------------------------------------+
   |   |   |
   |   |   +---> +-----------+
   |   |         |  Comment  |
   |   |         +-----------+
   |   +-------> +-----------+
   |             |  TaskTag  | <---> +-----+
   |             +-----------+       | Tag |
   |                                 +-----+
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

# Seed realistic Sprint tasks, users, and activity history
npx prisma db seed
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3005](http://localhost:3005) in your browser.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 15/16](https://nextjs.org/) (App Router & Server Actions)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Glassmorphism UI
- **Database & ORM:** SQLite / PostgreSQL + Prisma ORM
- **Drag & Drop:** `@hello-pangea/dnd`
- **State Management:** Zustand
- **Icons & Dates:** Lucide React & `date-fns`
