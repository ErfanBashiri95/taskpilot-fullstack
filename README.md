# 🪐 TaskPilot · Full-Stack Todo App

A clean, full-stack to-do manager built with **TypeScript**, **React (Vite)**, and a lightweight **Node + Express + SQLite** backend.  
Designed as a compact yet complete example of a modern web architecture — from UI interactions to persistent local data storage.

---

## 🧠 Features

- 🗂️ Create, edit, toggle, and delete tasks  
- 🌗 Filter between *All*, *Active*, and *Completed*  
- 🧹 Clear completed tasks with one click  
- 💾 Persistent local storage with **SQLite** (no external DB)  
- 🧩 Modular codebase: `/web` (frontend) + `/server` (backend)  
- ⚙️ Tested API endpoints using **Jest + Supertest**  
- 🎨 Styled with **TailwindCSS** for clean, responsive UI  

---

## 🧱 Tech Stack

| Layer | Technologies |
|:------|:--------------|
| **Frontend** | React + TypeScript + Vite + TailwindCSS |
| **Backend** | Node.js + Express + SQLite |
| **Testing** | Jest + Supertest |
| **Language** | TypeScript (shared types across front & back) |

---

## 📁 Project Structure

taskpilot/ ├── web/ # React + Vite frontend │ ├── src/ │ └── tailwind.config.js │ ├── server/ # Express backend │ ├── db.ts │ ├── server.ts │ └── tsconfig.json │ ├── package.json └── README.md

---

## ⚡ Run Locally

```bash
# 1️⃣ Clone the repo
git clone https://github.com/ErfanBashiri95/taskpilot-fullstack.git
cd taskpilot

# 2️⃣ Run backend
cd server
npm install
npm run dev

# 3️⃣ Run frontend
cd ../web
npm install
npm run dev

Frontend: http://localhost:5173
Backend: http://localhost:3000


---

🧪 Run Tests

cd server
npm test

✅ All API routes (create, list, toggle, edit, delete) are tested with Jest + Supertest.


---

💬 Author

Erfan Bashiri
Focused on building practical, maintainable, and human-friendly code.
🌐 GitHub Profile → ErfanBashiri95


---

🧾 License

This project is released under the MIT License.
Feel free to fork, learn, and build upon it.

---
