# 📋 Blackboard — Enterprise Mini Jira & Trello Clone

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-15%20App%20Router-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6.0-2D3748?style=for-the-badge&logo=prisma)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS%204-38B2AC?style=for-the-badge&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**A High-Performance Agile Project Management Platform designed for Modern Engineering Teams.**  
*Demonstrating Advanced System Design, Relational Database Modeling, Optimistic UI (60 FPS), and Event-Driven Audit Logging.*

[Live Demo](http://localhost:4500) • [Architecture](#-system-architecture--data-flow) • [Database Schema](#-database-schema--entity-relationships) • [Key Features](#-showcase-features) • [Quick Start](#-quick-start)

</div>

---

## 🌟 Showcase Features

| Feature Area | Capabilities & Engineering Highlights |
| :--- | :--- |
| 🚀 **Optimistic Kanban Board** | Powered by `@hello-pangea/dnd`. Instantaneous 60 FPS drag-and-drop reordering with background atomic `$transaction` database sync. |
| ↩️ **Instant Undo Action** | 5-second reversible floating toast on card moves with full state rollback. |
| ✅ **Subtasks & Progress Tracking** | Granular checklist items inside task modals with real-time percentage progress bars rendered on cards. |
| 🔗 **GitHub PR & Branch Linker** | Live branch names (e.g. `feat/mfa-auth`) and PR status badges (`OPEN 🟢`, `MERGED 🟣`, `DRAFT ⚪`). |
| 📜 **Atomic Activity Audit Stream** | Immutable event stream recording every mutation (`MOVE_TASK`, `ASSIGN_TASK`, `ADD_COMMENT`, etc.) with JSON metadata diffs. |
| 📊 **Sprint Velocity Analytics** | Real-time burndown trajectory, stage distribution pipelines, priority matrices, and team capacity metrics (`/analytics`). |
| 📅 **Sprint Calendar Milestone View** | Interactive monthly calendar mapping tasks to due dates with quick task creation on any date (`/calendar`). |
| ⌨️ **Global Command Palette** | Spotlight search triggered via `Ctrl + K` / `Cmd + K` for instant task lookup and fast view switching. |
| 👥 **Demo Persona Switcher** | 1-click switcher in the navbar to test role permissions (`ADMIN`, `MEMBER`, `VIEWER`) and live audit actor attribution. |
| 🛡️ **Role-Based Access Control (RBAC)** | Dedicated team roster with full capability permission matrix (`/members`). |

---

## 🏗️ System Architecture & Data Flow

```mermaid
graph TD
    User["Client Browser (React 19 / Next.js)"]
    Store["Zustand Client Store (Active Persona / Filters)"]
    DND["@hello-pangea/dnd (Optimistic UI Engine)"]
    Palette["Command Palette (Ctrl + K)"]

    User --> DND
    User --> Store
    User --> Palette

    subgraph Backend ["Next.js Server Actions Layer"]
        TaskActions["task-actions.ts (CRUD / Move / Subtasks)"]
        BoardActions["board-actions.ts (Queries / Analytics)"]
        Logger["activity-logger.ts (Audit Engine)"]
    end

    DND -->|"Atomic $transaction"| TaskActions
    TaskActions -->|"Record Audit Event"| Logger
    TaskActions -->|"Revalidate Cache"| User

    subgraph Database ["Prisma ORM & Relational DB"]
        PrismaClient["Prisma Client Singleton"]
        PrismaClient --> Tables[("SQLite / PostgreSQL\n(Users, Workspaces, Boards, Columns, Tasks, Subtasks, ActivityLogs)")]
    end

    TaskActions --> PrismaClient
    BoardActions --> PrismaClient
    Logger --> PrismaClient
```

---

## 🗄️ Database Schema & Entity Relationships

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

### Key Relational Models:
* **`User`**: Multi-role members (`ADMIN`, `MEMBER`, `VIEWER`) with avatars and assigned tasks.
* **`Workspace` & `WorkspaceMember`**: Multi-tenant workspace architecture with cascading deletions.
* **`Board` & `Column`**: Kanban stages with indexed `order` for precise position management.
* **`Task` & `Subtask`**: Task details, priority, due dates, GitHub branch/PR metadata, and checklist items.
* **`ActivityLog`**: Immutable audit logs capturing Actor, Action Type, Entity Title, and JSON State Diffs.

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Jakkapon-Dev/Blackboard.git
cd blackboard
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
Open **[http://localhost:4500](http://localhost:4500)** in your browser.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open Spotlight Command Palette |
| `ESC` | Close Modal / Drawer / Command Palette |
| `↑` / `↓` | Navigate Command Palette search results |
| `Enter` | Select and jump to search result |

---

## 🛠️ Tech Stack & Dependencies

* **Core:** [Next.js 15/16](https://nextjs.org/) (App Router & React Server Actions)
* **Language:** TypeScript 5.0 (Strict Type Safety)
* **Styling:** Tailwind CSS 4 + Glassmorphism Tokens + Modern Dark Slate Palette
* **Database & ORM:** Prisma ORM 6.0 with SQLite (Local) / PostgreSQL (Production ready)
* **Drag and Drop:** `@hello-pangea/dnd`
* **State Management:** Zustand
* **Icons & Formatting:** Lucide React & `date-fns`

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
