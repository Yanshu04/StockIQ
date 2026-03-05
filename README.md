# StockIQ Dashboard

A modern web-based stock market analytics dashboard built with React and Vite. Upload CSV data, track stock performance, and visualize market trends with interactive charts.

## Overview

StockIQ Dashboard is designed for traders and investors who want quick insights into stock performance. The app supports CSV data imports, real-time ticker tracking, and comprehensive charting capabilities.

## Features

- **CSV Data Import**: Upload stock market data in CSV format for analysis
- **Multi-Ticker Support**: Track multiple stocks simultaneously
- **Interactive Charts**: Visualize stock prices, trends, and technical indicators using Chart.js
- **Responsive Dashboard**: Clean, modern UI that works on desktop and tablet
- **Real-Time Updates**: Monitor stock performance with live data tracking
- **Custom Watchlists**: Create and manage your own stock watchlists
- **Technical Analysis**: Built-in support for various technical indicators

## Tech Stack

- **Frontend**: React 18 with Vite (fast build tool)
- **Charts**: Chart.js with React wrapper (react-chartjs-2)
- **Data Parsing**: Papa Parse for CSV handling
- **Testing**: Vitest & React Testing Library
- **Build**: Vite for optimized production builds

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Yanshu04/StockIQ.git
   cd stockiq-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   The app will open at `http://localhost:5173`

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.jsx       # Top navigation
│   ├── CSVUpload.jsx    # File upload component
│   ├── DashboardPanels.jsx  # Main dashboard view
│   └── ...              # Other UI components
├── lib/                 # Utility functions
├── App.jsx              # Main app component
├── index.css            # Global styles
└── main.jsx             # Entry point
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Create optimized production build
- `npm run preview` - Preview production build locally
- `npm test` - Run test suite once
- `npm run test:watch` - Run tests in watch mode

## How to Use

1. **Upload CSV File**: Click the upload area and select your stock data CSV
2. **Select Ticker**: Choose which stock symbol to analyze
3. **View Analytics**: Explore charts and metrics on the dashboard
4. **Add to Watchlist**: Favorite stocks for quick access

## Supported CSV Format

Your CSV file should contain columns like:
```
Date,Symbol,Open,High,Low,Close,Volume
2024-01-01,AAPL,150.00,152.50,149.80,151.90,1000000
```

## Development

To contribute or extend the dashboard:

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Run tests: `npm test`
4. Push and create a Pull Request

## Performance

- Fast initial load with Vite's optimized bundling
- Lazy-loaded components for better performance
- Efficient chart rendering with Chart.js
- Optimized CSV parsing with Papa Parse

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Future Enhancements

- Real-time API integration for live stock data
- Advanced technical indicators
- Portfolio tracking
- Price alerts and notifications
- Export analytics reports

## License

MIT License - feel free to use this in your projects

## Questions?

Found a bug or have a feature request? Open an issue on GitHub!

---

**Happy investing! 📈**
