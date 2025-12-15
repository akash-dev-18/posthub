# 🚀 PostHub - Secure Social Content Platform

![PostHub DashBoard](screenshots/dashboard.png) 

**PostHub** is a robust, full-stack social media application engineered with a "Security-First" approach. It features **Role-Based Access Control (RBAC)**, **Two-Factor Verification (SMTP)**, and a high-performance async backend.

---

## 📸 Project Screenshots

User Feed 
|:---:|:---:|:---:|
 ![User Feed](screenshots/feed.png) 
*Rich Media Feed* 

![user post](screenshots/postcreation.png)
![user profile](screenshots/profile.png)
---

## 🔥 Key Features

### 🛡️ Advanced Security
- **🔐 Verified Access:** Registration is protected via **Gmail OTP (SMTP)** to prevent fake accounts.
- **👮 RBAC (Role-Based Access Control):** Distinct `Admin` vs `User` privileges.
- **🔑 JWT Authentication:** Stateless and secure session management via OAuth2.
- **🛡️ Data Protection:** Passwords hashed using Bcrypt.

### ⚡ Core Functionality
- **Dynamic Feed:** Users can upload **Images and Videos**.
- **Admin Dashboard:** Admins can moderate content, ban users, and manage roles.
- **Profile System:** Complete user profile management.

---

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Backend** | Python 3.10+, FastAPI, SQLAlchemy (Async), Pydantic |
| **Frontend** | React.js (Vite), Tailwind CSS, Lucide Icons, Axios |
| **Database** | SQLite (Dev) / PostgreSQL (Prod) |
| **DevOps** | `uv` (Package Manager), Render (Cloud), Vercel |

---

## ⚙️ Configuration (Crucial Step)

Before running the app, you must configure the email settings for OTPs.

**1. Get Google App Password:**
- Go to Google Account > Security > 2-Step Verification > App Passwords.
- Generate a password named `PostHub`.
- Copy the **16-digit code**.

**2. Update Backend Config:**
Open `app/routers/users.py` and update the `conf` variable:

```python
conf = ConnectionConfig(
    MAIL_USERNAME = "your_email@gmail.com",
    MAIL_PASSWORD = "xxxx xxxx xxxx xxxx",  # Paste 16-digit App Password here
    MAIL_FROM = "your_email@gmail.com",
    # ... keep other settings as is
)
```

**backend setup**
```python

# 1. Install Dependencies

uv sync
# OR (if using pip)
pip install -r requirements.txt

# 2. Reset Database (For fresh start)
rm sql_app.db  # Windows: del sql_app.db

# 3. Start Server
uv run uvicorn app.main:app --reload
```

**Frontend Setup (React)**
```js
# 1. Go to frontend directory
cd frontend

# 2. Install Dependencies
npm install

# 3. Start Client
npm run dev
```


By default, new users are assigned the standard user role. To become an admin, you must manually promote yourself via the database.
    Register a new account on the app (and verify OTP).
    Run this manual SQL command in your terminal (Root folder):

```bash
# Open Database
sqlite3 sql_app.db

# Promote User (Replace with your email)
UPDATE users SET role_name='admin' WHERE email='your_email@gmail.com';

# Verify & Exit
SELECT email, role_name FROM users;
.exit
```
Logout and Login again. The Admin Dashboard will now be visible.