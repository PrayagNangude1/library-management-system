# NexLib | Premium Library Management System

A full-stack project built with **Java (Spring Boot)** and **React (Vite)** featuring glassmorphism design, JWT security, and role-based access control.

## 🌟 Key Features
- **Modern Dashboard**: High-fidelity UI with glassmorphism and smooth micro-animations.
- **Role-Based Access (RBAC)**: Distinct permissions for `ADMIN`, `MEMBER`, and `GUEST` roles.
- **Secure Authentication**: Stateless, JWT-based auth flow.
- **Advanced Borrowing Logic**: Membership validation and transaction history.
- **Dynamic Analytics**: Readership popularity reports using native SQL aggregation.
- **Admin Suite**: Inventory management and user membership oversight.

## 🏗️ Technology Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons.
- **Backend**: Spring Boot 3, Java 17, Spring Data JPA, Spring Security.
- **Database**: PostgreSQL.
- **Security**: JSON Web Tokens (JWT).

## 🚀 Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL

### Local Setup
1. **Database**: Create a database named `library_db` in PostgreSQL and run the `database_schema.sql` script to initialize the tables and dummy data.
2. **Backend**:
   - Navigate to the `/backend` folder.
   - Update `application.properties` with your PostgreSQL credentials.
   - Run the application using your IDE or `.\mvnw.cmd spring-boot:run`.
3. **Frontend**:
   - Navigate to the `/frontend` folder.
   - Run `npm install` then `npm run dev`.
   - Access the app at `http://localhost:5173`.

## 🎓 About the Project
This system was designed as a high-fidelity demonstration of full-stack engineering skills, emphasizing clean code, secure transactions, and a premium user experience.
