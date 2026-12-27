# CULT FITNESS – Gym Management System

A full-stack Gym Management System designed to manage gym operations, members, memberships, payments, and customer enquiries through an admin dashboard.

## 🚀 Features

### User Website
- Responsive gym website
- Home page with gym information
- Contact form for customer enquiries
- Membership information
- Mobile-friendly design

### Admin Dashboard
- Secure admin login and logout
- Dashboard with summary information
- Member management (Add, View, Update, Delete)
- Membership management
- Payment management
- Contact message management
- Protected admin pages

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MySQL

## 📁 Project Structure

```text
CULT-FITNESS/
├── frontend/
│   ├── admin/
│   ├── css/
│   ├── Assets/
│   ├── index.html
│   └── script.js
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── database/
│   └── clut_fitness.sql
└── .gitignore
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Abhishekyadav1558/Clut-Fitness.git
cd Clut-Fitness
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder and configure your local MySQL database credentials.

Use `.env.example` as a reference. Never upload your actual `.env` file to GitHub.

### 4. Setup Database

- Open MySQL Workbench.
- Create a database named `clut_fitness`.
- Import `database/clut_fitness.sql`.

### 5. Start Backend Server

```bash
npm start
```

If no start script is configured, use:

```bash
node server.js
```

### 6. Open Frontend

Open `frontend/index.html` in your browser using VS Code Live Server.

## 🔐 Security

- Environment variables are used for sensitive configuration.
- `.env` files and private credentials should not be committed.
- Admin routes are protected by authentication.

## 👨‍💻 Developer

**Abhishek Yadav**

GitHub: [Abhishekyadav1558](https://github.com/Abhishekyadav1558)

---

*Built as a Gym Management System project using HTML, CSS, JavaScript, Node.js, Express.js, and MySQL.*