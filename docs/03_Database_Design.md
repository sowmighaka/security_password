# Database Design & Schema

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ VAULT_ITEMS : owns
    USERS ||--o{ AUDIT_LOGS : generates
    USERS ||--o{ USER_DEVICES : registers
    ORGANIZATIONS ||--o{ USERS : belongs_to
    ORGANIZATIONS ||--o{ SHARED_VAULTS : contains
    SHARED_VAULTS ||--o{ VAULT_ITEMS : contains
    USERS }o--o{ SHARED_VAULTS : accesses

    USERS {
        uuid id PK
        string email
        string password_hash
        string master_key_encrypted
        string rsa_public_key
        string rsa_private_key_encrypted
        string mfa_secret
        boolean mfa_enabled
        timestamp created_at
    }

    VAULT_ITEMS {
        uuid id PK
        uuid user_id FK
        uuid folder_id FK
        string type
        string title_encrypted
        text data_encrypted
        int security_score
        timestamp last_modified
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        string action
        string ip_address
        string user_agent
        timestamp created_at
    }
```

## 2. SQL Schema (PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- For auth
    master_key_salt VARCHAR(255) NOT NULL,
    master_key_encrypted TEXT NOT NULL, -- Encrypted with Master Password
    rsa_public_key TEXT NOT NULL,
    rsa_private_key_encrypted TEXT NOT NULL,
    mfa_secret VARCHAR(255),
    mfa_enabled BOOLEAN DEFAULT FALSE,
    security_score INT DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Organizations Table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    billing_plan VARCHAR(50) DEFAULT 'FREE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Organization Members
CREATE TABLE org_members (
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL, -- 'ADMIN', 'MANAGER', 'EMPLOYEE'
    PRIMARY KEY (org_id, user_id)
);

-- Folders
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name_encrypted TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Vault Items
CREATE TABLE vault_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL, -- 'LOGIN', 'NOTE', 'CARD', 'API_KEY'
    title_encrypted TEXT NOT NULL,
    username_encrypted TEXT,
    password_encrypted TEXT,
    notes_encrypted TEXT,
    data_encrypted TEXT, -- JSON blob for other fields
    url VARCHAR(500), -- Plaintext for favicon/phishing check (optional, usually domain only)
    is_favorite BOOLEAN DEFAULT FALSE,
    last_modified TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_vault_items_user_id ON vault_items(user_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_org_id ON audit_logs(org_id);
```

## 3. Indexing Strategy
- **Primary Keys**: UUIDs are used for all tables to prevent enumeration attacks and allow distributed generation.
- **Foreign Keys**: Indexed to speed up `JOIN` operations (e.g., fetching all vault items for a user).
- **Search**: Vault items' `title` and `data` are encrypted, meaning database-level `ILIKE` search is impossible. Search must be performed client-side after decryption.
