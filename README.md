# GitInsight - GitHub Repository Quality Analyzer

GitInsight is a premium, full-stack web application designed to scan and evaluate the quality of public GitHub repositories. It provides developers and administrators with quality grades, project structure compliance checks, README documentation coverage scores, and actionable recommendations.

---

## 🌟 Key Features

### For Developers (User Panel)
* **Single-Click Analysis**: Paste any public GitHub repository URL to receive an instant analysis.
* **Structure Auditing**: Evaluates file layout compliance for Java Spring Boot and React project structures.
* **Documentation Scoring**: Checks README.md contents for vital sections (Installation, Usage, API reference, Screenshots).
* **Activity Tracking**: Ranks repository status (Active, Moderate, Inactive) based on commit patterns.
* **Recommendations Engine**: Delivers precise advice to improve structure omissions or documentation coverage.
* **Analysis History**: Review past repository reports. Includes search capabilities (repo/owner name) and status filter toggles (All, Active, Deactive).

### For Moderation (Admin Panel)
* **System Statistics**: Monitor total active users, aggregate repository scans, average scores, and top programming languages.
* **User Management**: Moderation controls to inspect users and manage permissions.
* **Global Activity Logs**: Moderate and filter all platform scans by email, owner, or repo. Automatically resets filters when search query is cleared.

---

## 📸 Screenshots

### 1. User Dashboard
The main landing page allows users to analyze any public GitHub repository URL.
![User Dashboard](frontend/public/screenshots/dashboard.png)

### 2. Analysis History (with Status Filters)
Users can search past reports by owner or repository name and filter by activity status (Active or Deactive).
![Analysis History](frontend/public/screenshots/history_filters.png)

### 3. User Dashboard (Admin Navigation)
Admins have access to the dashboard along with the secure Admin Panel navigation options.
![Admin Navigation Dashboard](frontend/public/screenshots/admin_dashboard.png)

### 4. Admin Panel - System Statistics
Aggregated platform usage metrics, top language breakdowns, and repository status distributions.
![Admin Panel Statistics](frontend/public/screenshots/admin_statistics.png)

### 5. Admin Panel - Global Logs
Moderators can search and filter all historical scans on the platform and clean up outdated logs.
![Admin Panel Logs](frontend/public/screenshots/admin_global_logs.png)

---

## 🛠️ Technology Stack

### Backend
* **Java 21 / Spring Boot 3.3**
* **Spring Security** (JWT authentication & role-based routing)
* **Spring Data JPA**
* **PostgreSQL Database**
* **WebFlux / WebClient** (GitHub REST API integration)
* **Lombok**

### Frontend
* **React 19 / Vite 8**
* **Tailwind CSS v3** (Custom glassmorphism styling)
* **React Router DOM v7**
* **Lucide React Icons**

---

## 🚀 Setup & Installation

### Prerequisites
* Java Development Kit (JDK) 21
* Node.js (v18+)
* PostgreSQL Database running locally (port 5432)

### Backend Configuration
1. Navigate to `/backend` directory.
2. Edit `src/main/resources/application.properties` and verify your PostgreSQL database credentials:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/gitinsight
   spring.datasource.username=postgres
   spring.datasource.password=your_password
   ```
3. Compile and build the project using Maven:
   ```bash
   mvn clean install
   ```
4. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```

### Frontend Configuration
1. Navigate to `/frontend` directory.
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web app at `http://localhost:5173/`.
