# Productivity App

A beautiful and simple productivity app featuring a side-by-side calendar and to-do list with drag-and-drop functionality.

## Features

- ✅ Create and manage to-do items
- 📅 Monthly calendar view
- 🖱️ Drag and drop tasks from to-do list to calendar
- 💾 Local storage persistence
- 🎨 Clean, modern design with Tailwind CSS v3
- ♿ Accessible with proper ARIA labels

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Add Tasks**: Type your task in the input field and click "Add" or press Enter
2. **Schedule Tasks**: Drag tasks from the to-do list and drop them on calendar days
3. **Complete Tasks**: Check the checkbox next to a task to mark it as complete
4. **Move Tasks Back**: Click on a scheduled task in the calendar to move it back to the to-do list
5. **Delete Tasks**: Hover over a task and click "Delete" to remove it

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS v3
- Local Storage API

## Project Structure

```
/app
  layout.tsx       # Root layout
  page.tsx         # Main page with state management
  globals.css      # Global styles
/components
  TodoList.tsx     # To-do list component
  Calendar.tsx     # Calendar component
```

