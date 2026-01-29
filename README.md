# 🚀 Blogging Platform - Modern Full-Stack Application

A professional, production-grade blogging platform with a stunning Gen-Z inspired UI, built with Node.js, Express, MongoDB, and modern web technologies.

## ✨ Features

### 🎨 Modern UI/UX
- **Gen-Z Aesthetic**: Vibrant gradients, neon effects, and modern animations
- **Multiple Themes**: Choose from 6 stunning themes (Default, Neon, Sunset, Ocean, Cyber, Nature)
- **Smooth Animations**: Parallax effects, stagger animations, hover effects throughout
- **Glassmorphism**: Modern frosted glass design elements
- **Responsive Design**: Works perfectly on all devices

### 🔧 Backend Features
- **Scalability**: Cluster mode support for production environments
- **Security**: Hardened with Helmet, CORS, and Rate Limiting
- **Traceability**: Unique `X-Request-Id` for every request, integrated with Winston logger
- **Versioning**: API versioning (`/api/v1`) with backward compatibility
- **Reliability**: Graceful shutdown and process error handling
- **Database**: MongoDB with automatic index creation and optimization

### 🎯 Core Functionality
- **User Authentication**: Secure JWT-based login/registration
- **Blog Management**: Create, read, update, delete blogs with rich text editor
- **Search & Filter**: Full-text search across blog titles and content
- **Categories**: Organize blogs by category
- **Like System**: Like/unlike blogs
- **User Profiles**: View and manage your blogs

### 🧠 AI Prompt Enhancement
Transform basic prompts into comprehensive, effective instructions with AI-powered analysis.

## 🛠️ Tech Stack

### Frontend
- **HTML5/CSS3**: Modern CSS with animations and custom properties
- **JavaScript (ES6+)**: Vanilla JS for optimal performance
- **Tailwind CSS**: Utility-first CSS framework
- **CKEditor**: Rich text editing
- **Font Awesome**: Icon library
- **Google Fonts**: Inter font family

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Security**: Helmet, Express-Rate-Limit, BCryptJS
- **Logging**: Winston, Morgan
- **Testing**: Jest, Supertest

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (running instance)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory (see [Environment Variables](#environment-variables))

### Running the App

- **Development**:
  ```bash
  npm run dev
  ```
- **Production**:
  ```bash
  npm start
  ```

## 📋 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment (development/production/test) | `development` |
| `MONGODB_URI` | MongoDB connection string | `Required` |
| `JWT_SECRET` | Secret key for JWT signing | `Required` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | `900000` (15m) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

## 📡 API Endpoints

### Info & Health
- `GET /api/v1/info` - System metadata and status

### Authentication (`/api/v1/auth`)
- `POST /register` - Register a new user
- `POST /login` - Login and receive JWT
- `GET /me` - Get current user profile (Protected)
- `PUT /me` - Update user profile (Protected)

### Blogs (`/api/v1/blogs`)
- `GET /` - Get all blogs (Paginated, Search, Filter)
- `GET /:id` - Get single blog by ID/Slug
- `POST /` - Create new blog (Protected)
- `PUT /:id` - Update blog (Protected/Owner)
- `DELETE /:id` - Delete blog (Protected/Owner)
- `POST /:id/like` - Toggle like on blog (Protected)

### Prompt Enhancement (`/api/v1/prompts`)
- `POST /enhance` - Enhance a prompt with AI analysis (Rate Limited)
- `POST /analyze` - Analyze a prompt without enhancement (Rate Limited)
- `GET /history` - Get user's prompt enhancement history (Protected)
- `GET /popular` - Get popular public prompts
- `GET /analytics` - Get prompt enhancement analytics
- `GET /:id` - Get a specific prompt by ID
- `POST /:id/rate` - Rate a prompt enhancement

#### Prompt Enhancement Features
- **Smart Analysis**: Analyzes prompts for clarity, specificity, and completeness
- **Context-Aware**: Adds relevant context and requirements based on target audience
- **Format Optimization**: Structures prompts for different output formats (detailed, concise, structured, conversational)
- **Quality Criteria**: Defines clear quality criteria for better responses
- **Improvement Tracking**: Tracks and displays specific improvements made
- **Rating System**: Users can rate enhancements to improve the system

## 📁 Project Structure

```
BloggingPlatform/
├── config/              # Database configuration
├── middleware/          # Auth & error handling middleware
├── models/              # Mongoose models (User, Blog, Prompt)
├── public/              # Frontend assets
│   ├── index.html       # Main HTML file
│   ├── script.js        # Frontend JavaScript
│   └── style.css        # Custom CSS with Gen-Z styling
├── routes/              # API route handlers
├── utils/               # Utility functions (logger)
├── tests/               # Test files
├── index.js             # Main application entry point
├── package.json         # Dependencies and scripts
├── .env                 # Environment variables (create this)
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (running instance)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd BloggingPlatform
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

4. Start the server:
```bash
npm start
```

5. Open http://localhost:3000 in your browser

## 🎨 Theme System

The application includes 6 stunning themes:
- **Default**: Purple/Pink gradient (Original)
- **Neon**: Hot pink & cyan cyber aesthetic  
- **Sunset**: Orange/yellow/teal vibes
- **Ocean**: Cyan/blue ocean depths
- **Cyber**: Pink/purple/blue cyberpunk
- **Nature**: Green/nature fresh tones

Click the palette icon in the navigation to switch themes!

## ✨ UI Features

- **Animated Background**: Dynamic gradient that responds to mouse movement
- **Glassmorphism**: Frosted glass effects on cards and navigation
- **Micro-interactions**: Smooth hover effects on all interactive elements
- **Staggered Animations**: Elements animate in sequence for visual appeal
- **Theme Persistence**: Your chosen theme is saved automatically
- **Loading States**: Skeleton loaders and smooth transitions

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Helmet security headers
- CORS configuration
- Input validation

## 📱 Responsive Design

Fully responsive layout that works beautifully on:
- Desktop computers
- Tablets
- Mobile phones
- All screen sizes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this project for learning or as a template!

---

**Built with ❤️ using Node.js, Express, MongoDB, and modern web technologies**

**🎨 Styled with Gen-Z aesthetics and smooth animations**
