# Visual Flow Builder

A modern, interactive visual flow builder. This tool allows users to visually construct complex logic flows, define conditional transitions, and export/import the entire configuration as a structured JSON schema.

## 🚀 Quick Start

This project is built with **React**, **TypeScript**, **Vite**, and **Bun**.

### Prerequisites
- [Bun](https://bun.sh/) installed on your machine.

### Installation
```bash
# Clone the repository
# cd visual-flow-app

# Install dependencies
bun install
```

### Running the App
```bash
# Start the development server
bun run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production
```bash
bun run build
```

---

## 🎨 Design Choices & Architecture

### Inspiration
https://dribbble.com/shots/26809285-Nodica-API-Driven-Authorization-Engine-Visual-Flow-Builder

### 1. Visual Engine: React Flow (@xyflow/react)
We chose **React Flow** as the core engine for the canvas. It provides a highly performant, customizable, and accessible foundation for building node-based editors.
- **Custom Nodes**: Tailored `FlowNode` components to match the modern "card" aesthetic seen in the design inspiration.
- **Smooth Transitions**: Uses `smoothstep` edge types for clean, non-overlapping connection lines.

### 2. State Management: TanStack Form + Zod
To handle the complexity of nested flow data and real-time validation:
- **TanStack Form**: Manages the state of the node and edge settings overlays. It ensures high performance by only re-rendering the specific fields being edited.
- **Zod**: Provides a "source of truth" for the flow schema. It handles both the runtime validation (inline errors in the UI) and the static type safety across the application.

### 3. User Experience (UX)
- **Compact Overlays**: Instead of a heavy sidebar, we use a floating, context-aware overlay at the bottom of the canvas. This keeps the user's focus on the flow while providing powerful editing tools.
- **Real-time Validation**:
    - **Node Level**: Immediate feedback for duplicate IDs or missing descriptions directly in the settings panel.
    - **Global Level**: The sidebar tracks high-level issues like disconnected nodes (unreachable from start) or global ID conflicts.
- **JSON Portability**: Full support for copying, downloading, and uploading JSON files. The schema includes **X/Y coordinates**, ensuring that the layout is perfectly preserved during import/export.

### 4. Modular Codebase
The project is organized for scalability:
- `src/components/`: Atomic UI components (Topbar, Sidebar, Overlays).
- `src/schemas/`: Zod validation logic.
- `src/types/`: Shared TypeScript interfaces.
- `src/utils/`: Helper functions (e.g., Tailwind class merging).

---

## 🛠 Tech Stack
- **Framework**: React 19
- **Build Tool**: Vite
- **Styling**: CSS Modules + Lucide Icons
- **Validation**: Zod
- **Forms**: TanStack Form
- **Flow Engine**: React Flow
- **Package Manager**: Bun
