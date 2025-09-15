# Emirates PulseOps

A real-time operations dashboard for Emirates airline designed to monitor pilot wellness, aircraft status, and operational efficiency with the primary goal of minimizing fatigue-related incidents.

## 🚀 Live Demo

**Production URL:** [https://emirates-pulseops-fm4vbvf0x-pattipativenus-projects.vercel.app](https://emirates-pulseops-fm4vbvf0x-pattipativenus-projects.vercel.app)

## 📋 Features

### Core Features
- **Real-time Operations Dashboard** - Live monitoring of airline operations
- **AI-Powered Assistant (Venu)** - Voice and text input capabilities for operational support
- **Crew Wellness Monitoring** - Fatigue tracking, heart rate monitoring, and wellness metrics
- **Comprehensive Alerts Management** - Centralized alert system for operational issues
- **Aircraft Tracking** - Real-time aircraft status and maintenance management
- **Station Operations** - Ground operations and airport-specific monitoring
- **Flight Schedule Management** - Scheduling tools with simulation capabilities
- **Crew Hub** - Centralized crew management and availability tracking

### Admin Features
- **User Management** - Comprehensive user administration
- **Role-based Access Control** - Granular permissions system
- **Multi-factor Authentication** - Enhanced security features
- **Activity Monitoring** - User activity tracking and analytics
- **Bulk Operations** - Efficient bulk user management

## 🛠 Technology Stack

### Frontend Framework
- **React 18** with TypeScript
- **Vite 4.5+** for fast development and optimized builds
- **Tailwind CSS** with custom Emirates branding
- **React Router DOM v6** for routing
- **React Context API** for state management

### Database & Backend
- **Supabase** (PostgreSQL with real-time subscriptions)

### Key Libraries
- **Charts & Visualization**: Recharts, Chart.js, React-ChartJS-2
- **UI Components**: Lucide React (icons), Radix UI, Class Variance Authority
- **Data Processing**: PapaParse (CSV), XLSX (Excel files)
- **Testing**: Jest, React Testing Library, Cypress (E2E)

### Development Tools
- **ESLint** with TypeScript and React hooks rules
- **TypeScript** with strict mode enabled
- **PostCSS** with Autoprefixer

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ required
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/emirates-pulseops.git
cd emirates-pulseops
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
# Supabase Configuration
VITE_SUPABASE_URL=your-supabase-url-here
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here

# Weather API Configuration
VITE_OPENWEATHER_API_KEY=your-openweather-api-key-here

# Security Configuration
VITE_APP_ENV=development
VITE_LOG_LEVEL=info
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📜 Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build locally

# Code Quality
npm run lint         # Run ESLint checks
npm run lint --fix   # Auto-fix linting issues

# Testing
npm test             # Run Jest unit tests
npm run test:watch   # Run tests in watch mode
npm run test:e2e     # Run Cypress end-to-end tests
```

## 🏗 Project Structure

```
emirates-pulseops/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── admin/          # Admin-specific components
│   │   ├── ai-agent/       # AI assistant components
│   │   ├── alerts/         # Alert system components
│   │   ├── common/         # Shared/common components
│   │   ├── crew/           # Crew management components
│   │   ├── dashboard/      # Dashboard-specific components
│   │   ├── ui/             # Base UI components
│   │   └── weather/        # Weather-related components
│   ├── context/            # React Context providers
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility libraries and configurations
│   ├── pages/              # Route-level page components
│   ├── services/           # API services and data layer
│   ├── store/              # Global state management
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── main.tsx            # Application entry point
│   ├── App.tsx             # Root component with routing
│   └── index.css           # Global styles
├── public/                 # Static assets
├── dist/                   # Build output (generated)
├── .env.example           # Environment variables template
├── package.json           # Dependencies and scripts
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
├── tailwind.config.js     # Tailwind CSS configuration
└── vercel.json            # Vercel deployment configuration
```

## 🎯 Target Users

- Flight Operations Controllers
- Crew Schedulers
- Station Operations Managers
- Safety Officers
- Airline Operations Management

## 🎨 Design System

The application uses Emirates airline branding with:
- **Primary Colors**: Emirates Red (#FF0000) and Emirates Gold (#FFD700)
- **Typography**: Modern, clean fonts optimized for readability
- **Components**: Consistent design language across all interfaces
- **Responsive Design**: Mobile-first approach with desktop optimization

## 🔒 Security Features

- Multi-factor authentication (MFA)
- Role-based access control (RBAC)
- Session management
- Activity logging and monitoring
- Secure API communications
- Data encryption

## 🌐 Deployment

The application is deployed on Vercel with automatic deployments from the main branch.

### Manual Deployment
```bash
npm run build
npx vercel --prod
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is proprietary software developed for Emirates airline operations.

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Emirates PulseOps** - Enhancing airline operations through intelligent monitoring and real-time insights.