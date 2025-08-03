# Trulo Meetup Tracker

A modern, real-time location tracking web application designed for social meetups. Share live locations with friends during events while maintaining privacy and security.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19.1.1-blue.svg)

## ✨ Features

- 🔐 **Secure Authentication** - JWT-based user registration and login
- 📍 **Real-Time Location Sharing** - Live location updates using WebSocket technology
- 👥 **Meetup Management** - Create, join, and manage social events
- 🗺️ **Interactive Maps** - OpenStreetMap integration with Leaflet
- 💬 **Live Updates** - Real-time communication via Socket.io
- 📱 **Mobile Responsive** - Optimized for all devices
- 🔒 **Privacy First** - Location sharing only during active meetups
- 🎯 **Easy Invites** - Simple invite code system

## 🚀 Tech Stack

**Frontend:**
- React 19 with TypeScript
- Styled Components
- React Router
- Leaflet Maps
- Socket.io Client

**Backend:**
- Node.js & Express.js
- Socket.io
- MongoDB & Mongoose
- JWT Authentication
- bcryptjs

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## ⚡ Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/iprajwalsingh7/trulo-meetup-tracker.git
   cd trulo-meetup-tracker
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/trulo
   JWT_SECRET=your_secure_jwt_secret_here
   NODE_ENV=development
   ```

4. **Start the application**
   ```bash
   npm run dev
   ```

   The app will be available at:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🏗️ Project Structure

```
trulo-meetup-tracker/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   ├── services/       # API services
│   │   └── styles/         # Styled components
├── server/                 # Node.js backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   └── index.js            # Server entry point
└── package.json
```

## 🔧 Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build the frontend for production
- `npm start` - Start the production server
- `npm run server` - Start only the backend server
- `npm run client` - Start only the frontend
- `npm test` - Run tests

## 🌐 Deployment

### Heroku Deployment

1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Connect your GitHub repository
4. Deploy from the main branch

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/trulo
JWT_SECRET=your_production_jwt_secret
```

## 📱 Usage

1. **Register/Login** - Create an account or sign in
2. **Create Meetup** - Set up a new event with details and location
3. **Share Invite Code** - Send the generated code to friends
4. **Join Meetup** - Enter an invite code to join an event
5. **Track Locations** - Enable location sharing during the meetup
6. **View Map** - See all participants' real-time locations

## 🔒 Security

- JWT token-based authentication
- Password hashing with bcryptjs
- Input validation and sanitization
- CORS protection
- Location data only shared during active meetups

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Issues

Found a bug or have a feature request? Please create an issue [here](https://github.com/iprajwalsingh7/trulo-meetup-tracker/issues).

## 👨‍💻 Author

**Prajwal Singh**
- GitHub: [@iprajwalsingh7](https://github.com/iprajwalsingh7)

---

⭐ Star this repository if you find it helpful!