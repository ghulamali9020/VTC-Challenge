# Notes Management Application

A modern, full-stack web application for managing personal notes with user authentication, email confirmation, and advanced search capabilities. Built with Symfony 5.4 backend and React 18 frontend.

![License](https://img.shields.io/badge/license-Proprietary-red)
![PHP](https://img.shields.io/badge/PHP-7.2.5%2B-blue)
![Symfony](https://img.shields.io/badge/Symfony-5.4-green)
![React](https://img.shields.io/badge/React-18.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)

## ✨ Features

### Authentication & Security
- ✅ User registration with email validation
- ✅ Email confirmation system (emails saved to `var/emails/` for testing)
- ✅ Secure login with session management
- ✅ Password hashing using Symfony's password hasher
- ✅ Session-based authentication
- ✅ Proper logout with session invalidation
- ✅ Email verification required before accessing notes

### Notes Management
- ✅ Create, read, update, and delete notes
- ✅ Rich note fields: title, content, category, and status
- ✅ Status tracking: new, todo, done
- ✅ Category organization
- ✅ User-specific notes (users can only access their own notes)

### Search & Filtering
- ✅ Real-time text search in title and content
- ✅ Filter by status (new, todo, done)
- ✅ Filter by category (dynamically generated from user's notes)
- ✅ Debounced search for optimal performance
- ✅ Combined filters work seamlessly together

### User Experience
- ✅ Modern, responsive UI with gradient design
- ✅ Client-side navigation (no page reloads)
- ✅ Loading states on all buttons during API calls
- ✅ Smooth animations and transitions
- ✅ Professional card-based layout
- ✅ Centered, accessible forms
- ✅ Real-time feedback and error handling

## 🛠️ Tech Stack

### Backend
- **Framework**: Symfony 5.4
- **Database**: MySQL (via Doctrine ORM)
- **Authentication**: Symfony Security Component
- **API**: RESTful JSON API

### Frontend
- **Framework**: React 18.2
- **Language**: TypeScript 5.2
- **Styling**: Styled Components 6.1
- **Build Tool**: Webpack Encore 4.0
- **State Management**: React Context API

### Development Tools
- **Containerization**: Docker & Docker Compose
- **Package Managers**: Composer (PHP), Yarn (Node.js)
- **Code Quality**: TypeScript, ESLint

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker**: >= 24.0
- **Docker Compose**: >= 1.29
- **Node.js**: >= 18.0
- **PHP**: >= 7.2.5 (for local development)
- **Yarn**: Latest version (or npm)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd VtcChallenge
```

### 2. Environment Setup
```bash
# Copy environment file
cp .env.dist .env

# Install PHP dependencies
composer install

# Install Node.js dependencies
yarn install
```

### 3. Start Docker Containers
```bash
docker-compose up -d
```

This will start:
- **Web server** (PHP-FPM + Nginx) on port `81`
- **MySQL database** on port `3306`

### 4. Run Database Migrations
```bash
docker-compose exec web php bin/console doctrine:migrations:migrate
```

### 5. Start Frontend Development Server
```bash
# In a new terminal
yarn watch
```

### 6. Access the Application
Open your browser and navigate to:
```
http://localhost:81/
```

## 📖 Usage Guide

### User Registration Flow

1. **Register a New Account**
   - Click "Register here" on the login page
   - Enter your email address
   - Enter a password (minimum 6 characters)
   - Click "Register"

2. **Confirm Your Email**
   - After registration, a confirmation link will be displayed
   - Alternatively, check the `var/emails/` directory for saved email files
   - Click the confirmation link to verify your account
   - The link format: `http://localhost:81/api/confirm/{token}`

3. **Login**
   - Enter your email and password
   - You'll be automatically redirected to the notes dashboard

### Notes Management

1. **Create a Note**
   - Click the "+ Create Note" button
   - Fill in the form:
     - **Title**: Note title
     - **Content**: Note description/content
     - **Category**: Category name (e.g., "work", "personal")
     - **Status**: Select from new, todo, or done
   - Click "Create" to save

2. **Search Notes**
   - Use the search box to find notes by title or content
   - Search is debounced (300ms delay) for optimal performance

3. **Filter Notes**
   - **Status Filter**: Select a status (new, todo, done) or "All Statuses"
   - **Category Filter**: Select a category or "All Categories"
   - Filters can be combined with search

4. **Edit a Note**
   - Click the "Edit" button on any note card
   - Modify the fields in the modal
   - Click "Update" to save changes

5. **Delete a Note**
   - Click the "Delete" button on any note card
   - Confirm the deletion
   - The note will be permanently removed

6. **Logout**
   - Click the "Logout" button in the header
   - Your session will be cleared
   - You'll be redirected to the login page

## 🔌 API Documentation

### Base URL
```
http://localhost:81
```

### Authentication Endpoints

#### Register User
```http
POST /api/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "confirmationLink": "http://localhost:81/api/confirm/{token}"
}
```

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "isVerified": true
  }
}
```

#### Get Current User
```http
GET /api/user
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "isVerified": true
  }
}
```

#### Logout
```http
POST /api/logout
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### Confirm Email
```http
GET /api/confirm/{token}
```

**Response:**
```json
{
  "success": true,
  "message": "Email confirmed successfully"
}
```

### Notes Endpoints

#### List Notes (with filters)
```http
GET /api/notes?search=text&status=new&category=work
```

**Query Parameters:**
- `search` (optional): Search text in title and content
- `status` (optional): Filter by status (new, todo, done)
- `category` (optional): Filter by category name

**Response:**
```json
{
  "success": true,
  "notes": [
    {
      "id": 1,
      "title": "My Note",
      "content": "Note content",
      "category": "work",
      "status": "new",
      "createdAt": "2024-01-01T00:00:00+00:00",
      "updatedAt": null
    }
  ]
}
```

#### Get Categories
```http
GET /api/notes/categories
```

**Response:**
```json
{
  "success": true,
  "categories": ["work", "personal", "shopping"]
}
```

#### Create Note
```http
POST /api/notes
Content-Type: application/json

{
  "title": "My Note",
  "content": "Note content",
  "category": "work",
  "status": "new"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Note created successfully",
  "note": {
    "id": 1,
    "title": "My Note",
    "content": "Note content",
    "category": "work",
    "status": "new",
    "createdAt": "2024-01-01T00:00:00+00:00",
    "updatedAt": null
  }
}
```

#### Get Single Note
```http
GET /api/notes/{id}
```

#### Update Note
```http
PUT /api/notes/{id}
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content",
  "category": "personal",
  "status": "todo"
}
```

#### Delete Note
```http
DELETE /api/notes/{id}
```

**Response:**
```json
{
  "success": true,
  "message": "Note deleted successfully"
}
```

## 📁 Project Structure

```
VtcChallenge/
├── assets/                    # Frontend React/TypeScript code
│   ├── App.tsx               # Main React app component
│   ├── app.js                # Entry point
│   ├── context/
│   │   └── AuthContext.tsx   # Authentication context
│   ├── pages/
│   │   ├── login/           # Login page
│   │   ├── register/        # Registration page
│   │   ├── notes/           # Notes management page
│   │   └── confirmation/   # Email confirmation page
│   ├── services/
│   │   └── api.ts           # API service layer
│   └── styles/
│       └── app.scss         # Global styles
├── config/                   # Symfony configuration
│   ├── packages/
│   │   ├── security.yaml   # Security & authentication config
│   │   └── ...
│   └── routes.yaml          # Route definitions
├── docker/                   # Docker configuration
│   ├── Dockerfile
│   └── config/
├── migrations/              # Database migrations
├── public/                 # Public web directory
│   ├── build/              # Compiled assets
│   └── index.php          # Entry point
├── src/                    # Backend PHP code
│   ├── Controller/
│   │   ├── Api/
│   │   │   ├── AuthController.php
│   │   │   ├── ConfirmationController.php
│   │   │   ├── NoteController.php
│   │   │   └── RegistrationController.php
│   │   └── IndexController.php
│   ├── Entity/
│   │   ├── User.php
│   │   └── Note.php
│   ├── Repository/
│   │   ├── UserRepository.php
│   │   └── NoteRepository.php
│   └── Service/
│       └── EmailConfirmationService.php
├── templates/              # Twig templates
│   ├── base.html.twig
│   └── index.html.twig
├── var/                    # Variable data
│   ├── cache/             # Symfony cache
│   ├── emails/            # Saved confirmation emails
│   └── log/               # Application logs
├── docker-compose.yml      # Docker Compose configuration
├── webpack.config.js       # Webpack Encore configuration
├── package.json           # Node.js dependencies
├── composer.json          # PHP dependencies
└── README.md             # This file
```

## 🎨 UI/UX Features

### Design
- **Modern Gradient Background**: Beautiful purple-blue gradient throughout
- **Glass Morphism**: Semi-transparent containers with backdrop blur
- **Card-Based Layout**: Clean, organized note cards
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Hover effects and transitions

### User Experience
- **Client-Side Navigation**: No page reloads, instant navigation
- **Loading States**: All buttons show loading text during API calls
- **Real-Time Search**: Debounced search for optimal performance
- **Error Handling**: Clear error messages and user feedback
- **Accessibility**: Proper form labels and keyboard navigation

## 🔧 Development

### Available Scripts

```bash
# Frontend Development
yarn watch          # Watch mode for development
yarn dev            # Build once for development
yarn build          # Production build

# Backend Commands (run inside Docker)
docker-compose exec web php bin/console cache:clear
docker-compose exec web php bin/console doctrine:migrations:migrate
docker-compose exec web php bin/console debug:router
```

### Database Management

```bash
# Run migrations
docker-compose exec web php bin/console doctrine:migrations:migrate

# Create new migration
docker-compose exec web php bin/console make:migration

# Check database status
docker-compose exec web php bin/console doctrine:query:sql "SELECT COUNT(*) FROM user"
```

### Debugging

```bash
# View application logs
docker-compose exec web tail -f var/log/dev.log

# View Docker logs
docker-compose logs -f web

# Clear Symfony cache
docker-compose exec web php bin/console cache:clear
```

## 🐛 Troubleshooting

### Port Already in Use
If port 81 is already in use, modify `docker-compose.yml`:
```yaml
ports:
  - '8081:8080'  # Change 8081 to your preferred port
```

### Frontend Not Updating
1. Restart `yarn watch`
2. Clear browser cache: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
3. Check browser console for errors

### API Not Working
1. Clear Symfony cache:
   ```bash
   docker-compose exec web php bin/console cache:clear
   ```
2. Restart Docker containers:
   ```bash
   docker-compose restart web
   ```
3. Check API routes:
   ```bash
   docker-compose exec web php bin/console debug:router
   ```

### Database Connection Issues
1. Ensure Docker containers are running:
   ```bash
   docker-compose ps
   ```
2. Check database container logs:
   ```bash
   docker-compose logs db
   ```

### Session Issues
- Clear browser cookies
- Restart Docker containers
- Check session configuration in `config/packages/framework.yaml`

## 🔒 Security Features

- ✅ Password hashing with Symfony's password hasher
- ✅ Session-based authentication
- ✅ CSRF protection
- ✅ Input validation and sanitization
- ✅ User ownership validation for all note operations
- ✅ Email verification required before accessing notes
- ✅ Secure logout with session invalidation

## 📧 Email System

Confirmation emails are saved to `var/emails/` directory for testing purposes. Each email file contains:
- Timestamp in filename: `YYYY-MM-DD_HH-MM-SS_{unique_id}.txt`
- Email content including the confirmation link
- Full confirmation URL ready to use

## 🗄️ Database Schema

### User Table
- `id` (integer, primary key)
- `email` (string, unique, not null)
- `password` (string, hashed, not null)
- `roles` (json, default: ["ROLE_USER"])
- `confirmation_token` (string, nullable)
- `is_verified` (boolean, default: false)
- `created_at` (datetime)

### Note Table
- `id` (integer, primary key)
- `title` (string, not null)
- `content` (text, not null)
- `category` (string, not null)
- `status` (string: 'new', 'todo', 'done', not null)
- `user_id` (integer, foreign key to User, not null)
- `created_at` (datetime)
- `updated_at` (datetime, nullable)

## 🚀 Production Deployment

### Build for Production

```bash
# Build frontend assets
yarn build

# Optimize Symfony
docker-compose exec web php bin/console cache:clear --env=prod
docker-compose exec web composer install --no-dev --optimize-autoloader
```

### Environment Variables

Ensure `.env` is configured for production:
- Set `APP_ENV=prod`
- Set `APP_DEBUG=false`
- Configure database credentials
- Set secure `APP_SECRET`

## 📝 Notes

- The application uses session-based authentication (no JWT tokens)
- All API responses follow a consistent JSON format with `success` and `message` fields
- The frontend automatically handles authentication state and routing
- Email confirmation links are displayed in the registration response for testing
- The application is fully responsive and optimized for performance

## 🤝 Contributing

This is a challenge project. For questions or issues, please refer to the project documentation or contact the maintainers.

## 📄 License

This project is proprietary and confidential.

---

**Built with ❤️ using Symfony and React**

For detailed setup instructions, see `QUICK_START.md`  
For implementation details, see `IMPLEMENTATION_SUMMARY.md`
