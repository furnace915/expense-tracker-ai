# Expense Tracker AI

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS. Track your personal finances with an intuitive interface, powerful filtering, and insightful analytics.

## Features

### Core Functionality
- **Add Expenses**: Record expenses with date, amount, category, and description
- **View & Manage**: See all expenses in a clean, organized interface
- **Edit & Delete**: Modify or remove expenses as needed
- **Smart Filtering**: Filter by date range, category, and search terms
- **Data Persistence**: All data stored locally in your browser using localStorage

### Analytics & Insights
- **Dashboard Overview**: Visual summary of your spending habits
- **Summary Cards**: Quick stats for total spending, monthly spending, top category, and average expense
- **Interactive Charts**: Pie chart visualization of spending by category
- **Category Breakdown**: Detailed breakdown with percentage bars
- **Export Data**: Download your expenses as CSV for external analysis

### Categories
- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

## Tech Stack

- **Framework**: Next.js 15.5.6 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Date Handling**: date-fns
- **State Management**: React Hooks
- **Data Storage**: localStorage

## Getting Started

### Prerequisites
- Node.js 20 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd expense-tracker-ai
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Usage Guide

### Adding an Expense

1. Navigate to "Add Expense" in the navigation menu or click the "Add Expense" button on the dashboard
2. Fill in the form:
   - **Date**: Select the expense date (defaults to today)
   - **Amount**: Enter the amount in dollars (e.g., 25.50)
   - **Category**: Choose from the predefined categories
   - **Description**: Add a description (minimum 3 characters)
3. Click "Add Expense" to save

### Viewing Expenses

1. Navigate to "Expenses" in the navigation menu
2. Use the filters to narrow down your view:
   - **Search**: Find expenses by description or category name
   - **Category**: Filter by specific category or view all
   - **Date Range**: Set start and/or end dates to filter by time period
3. Click "Clear all" to reset filters

### Editing an Expense

1. Go to the "Expenses" page
2. Click the edit icon (pencil) on any expense card
3. Update the fields as needed
4. Click "Update Expense" to save changes

### Deleting an Expense

1. Go to the "Expenses" page
2. Click the delete icon (trash) on any expense card
3. Confirm the deletion in the dialog

### Exporting Data

1. From the Dashboard or Expenses page, click "Export to CSV"
2. A CSV file will be downloaded with all your expenses
3. Open in Excel, Google Sheets, or any spreadsheet application

### Understanding the Dashboard

- **Total Spending**: Cumulative amount of all recorded expenses
- **This Month**: Total spending for the current month
- **Top Category**: The category with the highest spending
- **Average Expense**: Mean expense amount across all entries
- **Spending by Category Chart**: Visual representation of expense distribution
- **Category Breakdown**: Detailed list with progress bars showing percentage of total

## Project Structure

```
expense-tracker-ai/
├── app/                      # Next.js App Router pages
│   ├── add/                 # Add expense page
│   ├── edit/                # Edit expense page
│   ├── expenses/            # All expenses list page
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout with metadata
│   └── page.tsx             # Dashboard (home page)
├── components/              # React components
│   ├── ExpenseFilters.tsx   # Filtering controls
│   ├── ExpenseForm.tsx      # Form for add/edit expense
│   ├── ExpenseItem.tsx      # Individual expense card
│   ├── ExpenseList.tsx      # List with filtering
│   ├── Navigation.tsx       # Top navigation bar
│   ├── PageLayout.tsx       # Page wrapper component
│   ├── SpendingChart.tsx    # Pie chart visualization
│   └── SummaryCard.tsx      # Dashboard metric cards
├── lib/                     # Utility functions
│   ├── storage.ts           # localStorage operations
│   └── utils.ts             # Helper functions
├── types/                   # TypeScript definitions
│   └── expense.ts           # Expense-related types
└── package.json             # Dependencies and scripts
```

## Data Schema

### Expense Object
```typescript
{
  id: string;              // Unique identifier
  date: string;            // ISO date string
  amount: number;          // Expense amount
  category: ExpenseCategory; // One of the predefined categories
  description: string;     // User-provided description
  createdAt: string;       // ISO timestamp
}
```

## Form Validation

The expense form includes the following validation:
- **Date**: Required
- **Amount**: Required, must be a valid number greater than 0
- **Description**: Required, minimum 3 characters
- **Category**: Required (pre-selected default)

## Browser Compatibility

This application works on all modern browsers that support:
- ES2017+ JavaScript features
- localStorage API
- CSS Grid and Flexbox

## Data Storage

All expense data is stored in your browser's localStorage. This means:
- ✅ Data persists between sessions
- ✅ No server or database required
- ✅ Complete privacy - data never leaves your device
- ⚠️ Data is specific to the browser and device
- ⚠️ Clearing browser data will delete all expenses
- ⚠️ Not synchronized across devices

## Performance

The application is optimized for performance:
- Static page generation for fast initial loads
- Client-side routing for smooth navigation
- Efficient filtering and sorting algorithms
- Responsive design for all screen sizes

## Future Enhancements

Potential features for future versions:
- Dark mode support
- Multiple currency support
- Recurring expenses
- Budget tracking and alerts
- Cloud sync and backup
- Advanced analytics and reports
- Mobile app (React Native)
- Multi-user support with authentication

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

Built with ❤️ using Next.js and TypeScript
