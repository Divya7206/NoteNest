# 📚 NoteNest – Peer-to-Peer Notes Sharing Platform

NoteNest is a full-stack web application that allows students to upload, explore, download, and manage academic notes in PDF format. It provides a platform where students can share useful study materials and access notes uploaded by other students.

## 🚀 Features

- **User Registration:** Create an account securely.
- **User Login:** Authenticate users using JWT.
- **Dashboard:** Access the platform's main features.
- **Upload Notes:** Upload academic notes in PDF format.
- **Explore Notes:** Browse notes shared by other users.
- **Search Notes:** Find notes easily.
- **Edit Notes:** Update uploaded note details.
- **Delete Notes:** Remove your uploaded notes.
- **Download Notes:** Download available study materials.
- **My Downloads:** View download history.
- **User Profile:** View profile information.
- **Responsive Design:** Access the platform on desktop, tablet, and mobile devices.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router

### Backend
- Python
- Flask
- Flask REST API
- Flask-SQLAlchemy
- Flask-JWT-Extended
- Flask-Bcrypt

### Database
- MySQL
- MySQL Workbench

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Vite

## 📂 Project Structure

```text
NoteNest/
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── requirements.txt
│   ├── uploads/
│   └── venv/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Divya7206/NoteNest.git
cd NoteNest
```

### 2. Backend Setup

Open a terminal and navigate to the backend folder.

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend folder.

Add your own configuration:

```env
SECRET_KEY=your_secret_key
JWT_SECRET_KEY=your_jwt_secret_key

DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_NAME=notenest_db
```

Use your own secure secret keys and MySQL credentials. Never upload your `.env` file to GitHub.

### 4. Database Setup

- Open MySQL Workbench.
- Create a database named `notenest_db`.
- Configure the database credentials in the backend `.env` file.

### 5. Run the Backend

From the backend folder:

```powershell
python app.py
```

Backend runs at:

`http://127.0.0.1:5000`

### 6. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## 🔐 Security

- JWT-based user authentication.
- Password hashing using Bcrypt.
- PDF file validation.
- Environment variables for sensitive configuration.
- Protected application routes.

## 🎯 Project Objective

The main objective of NoteNest is to make academic resources easily accessible by providing a common platform for students to share and download study materials.

## 🔮 Future Enhancements

- Add note ratings and reviews.
- Add categories and advanced filters.
- Add an admin dashboard.
- Add cloud-based file storage.
- Add notifications for new notes.

## 👩‍💻 Developer

**Divya Gawande**

GitHub: [Divya7206](https://github.com/Divya7206)

Project Repository: [NoteNest](https://github.com/Divya7206/NoteNest)

---

⭐ If you find this project useful, consider giving the repository a star!