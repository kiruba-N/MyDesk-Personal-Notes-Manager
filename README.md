# MyDesk – Personal Notes Manager

MyDesk is a full-stack web application designed to help users organize and manage their personal notes in one place. It provides a simple and user-friendly interface for creating, editing, searching, and managing notes, along with secure user authentication and profile management.

The application also includes an admin dashboard for managing users and viewing platform statistics.

## Features

### User Features
- User registration and secure login.
- Create, edit, and delete personal notes.
- Search and organize notes easily.
- Switch between grid and list views.
- Pagination for better note management.
- Manage account details and profile picture.
- Secure password reset functionality.

### Admin Features
- Admin dashboard with platform statistics.
- Manage user accounts.
- View user activity and account information.

## Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt

**Other Services**
- Cloudinary – Profile picture storage
- Nodemailer – Email notifications

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd MyDesk
```

### 2. Install Dependencies

Install frontend dependencies:

```bash
cd frontend
npm install
```

Install backend dependencies:

```bash
cd ../backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend folder and add the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_UR=your_frontend_url

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Add other required email configuration variables
EMAIL_USER=your_email_id
EMAIL_PASS=your_email_pass

ADMIN_NAME=admin_name
ADMIN_EMAIL=admin_mail
ADMIN_PASSWORD=admin_password
```

Replace the placeholder values with your actual credentials. Keep your `.env` file private and never upload it to GitHub.

### 4. Run the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

Open the local URL displayed in your frontend terminal (usually `http://localhost:5173`).

