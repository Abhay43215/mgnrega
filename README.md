# MGNREGA Dashboard

A full-stack application for visualizing and analyzing MGNREGA (Mahatma Gandhi National Rural Employment Guarantee Act) data across different districts and states in India.

## Features

- View state-wise MGNREGA performance data
- Compare district performance with state and national averages
- Historical data visualization with charts
- Location-based district detection
- Responsive design with animations

## Tech Stack

### Frontend
- React.js with Hooks
- React Router for navigation
- Chart.js for data visualization
- Framer Motion for animations
- Axios for API requests
- Vite as the build tool

### Backend
- Node.js with Express
- MongoDB for database
- Redis for caching (with in-memory fallback)
- Rate limiting for API protection

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- Redis (optional - falls back to in-memory cache)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/abhay43215/mgnrega-dashboard.git
   cd mgnrega-dashboard