# High-Level Design (HLD) & Low-Level Design (LLD)

## 1. High-Level Architecture
SecureVault AI follows a modern microservices-oriented, layered architecture deployed on cloud infrastructure (AWS/Kubernetes).

### 1.1 Architecture Diagram (Conceptual)
```mermaid
graph TD
    Client[Web App / React] -->|HTTPS/TLS| LB[Load Balancer]
    LB --> API[API Gateway / Express Server]
    
    API --> Auth[Auth & User Service]
    API --> Vault[Vault & Crypto Service]
    API --> AI[AI Security Engine]
    API --> Org[Enterprise Management Service]
    
    Auth --> DB[(PostgreSQL)]
    Vault --> DB
    Org --> DB
    
    Auth --> Cache[(Redis Cache)]
    Vault --> Cache
    
    AI --> MLModel[ML Threat Models]
```

### 1.2 Technology Stack
- **Frontend**: React.js, TypeScript, Tailwind CSS, Redux Toolkit
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: PostgreSQL (Relational data, encrypted blobs), Redis (Sessions, rate limiting)
- **Cryptography**: Web Crypto API (Client-side), Node.js `crypto` module (Server-side)
- **Infrastructure**: Docker, Kubernetes, AWS (EKS, RDS, ElastiCache)

---

## 2. Low-Level Design (LLD)

### 2.1 Cryptographic Architecture (Zero-Knowledge)
To ensure the backend never sees plaintext passwords:
1. **Master Password**: Used to derive a `Master Key` using Argon2 on the client side.
2. **Master Key**: Used to encrypt/decrypt the `Symmetric Vault Key` (AES-256).
3. **Vault Key**: Used to encrypt/decrypt individual vault items.
4. **Authentication**: A separate hash of the Master Password (e.g., PBKDF2 or a second Argon2 pass) is sent to the server for authentication to prevent Pass-the-Hash attacks.
5. **Sharing (RSA)**: Each user has an RSA Public/Private key pair. The Private key is encrypted with the Master Key. To share an item, the sender encrypts the item's Symmetric Key with the recipient's Public Key.

### 2.2 Component Design

#### Frontend (React)
- **State Management**: Redux Toolkit for global state (user profile, decrypted vault cache).
- **Crypto Context**: A dedicated service running in a Web Worker to handle heavy cryptographic operations (Argon2, AES) without blocking the UI thread.
- **Routing**: React Router with Protected Routes requiring valid JWT and derived Master Key in memory.

#### Backend (Node.js)
- **Middleware**: 
  - `authMiddleware`: Validates JWT via Redis/DB.
  - `rateLimiter`: Redis-backed rate limiting to prevent brute force.
  - `auditLogger`: Middleware to log all sensitive actions to an `AuditLogs` table.
- **Controllers**: Handle HTTP requests and responses.
- **Services**: Business logic (e.g., `VaultService`, `UserService`, `SharingService`).
- **Repositories**: Data access layer interfacing with PostgreSQL (via Prisma or TypeORM).

### 2.3 AI Security Engine Design
- **Password Strength**: Rule-based + ML entropy calculation.
- **Breach Detection**: Background worker cron job that hashes passwords (using k-Anonymity) and checks against HaveIBeenPwned API.
- **Risk Analysis**: Heuristic engine analyzing login location (GeoIP), device fingerprint, and time of day to trigger step-up authentication (MFA).
