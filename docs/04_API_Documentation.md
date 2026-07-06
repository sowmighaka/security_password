# REST API Documentation (Swagger/OpenAPI Structure)

## 1. Authentication APIs (`/api/v1/auth`)

### `POST /auth/register`
Registers a new user.
- **Body**: `email`, `masterPasswordHash`, `encryptedMasterKey`, `rsaPublicKey`, `encryptedRsaPrivateKey`, `masterKeySalt`
- **Response**: `201 Created` - `{ userId, message }`

### `POST /auth/login`
Authenticates a user and returns a JWT.
- **Body**: `email`, `masterPasswordHash`, `deviceInfo`
- **Response**: `200 OK` - `{ token, encryptedMasterKey, rsaPublicKey, encryptedRsaPrivateKey, mfaRequired: boolean }`

### `POST /auth/verify-mfa`
Verifies MFA token if `mfaRequired` was true.
- **Body**: `userId`, `mfaToken`
- **Response**: `200 OK` - `{ token }`

---

## 2. Vault APIs (`/api/v1/vault`)

*All requests require `Authorization: Bearer <JWT>` header.*

### `GET /vault/items`
Retrieves all vault items for the authenticated user.
- **Response**: `200 OK` - `[{ id, folderId, type, titleEncrypted, dataEncrypted, url, lastModified }]`

### `POST /vault/items`
Creates a new vault item.
- **Body**: `folderId` (optional), `type`, `titleEncrypted`, `dataEncrypted`, `url`
- **Response**: `201 Created` - `{ id, message }`

### `PUT /vault/items/:id`
Updates an existing vault item.
- **Body**: `titleEncrypted`, `dataEncrypted`, `folderId`
- **Response**: `200 OK` - `{ message }`

### `DELETE /vault/items/:id`
Deletes a vault item.
- **Response**: `200 OK` - `{ message }`

---

## 3. Security & AI APIs (`/api/v1/security`)

### `GET /security/dashboard`
Retrieves security score and summary statistics.
- **Response**: `200 OK` - `{ score, weakPasswordsCount, reusedPasswordsCount, breachedAccountsCount }`

### `POST /security/analyze-password`
AI endpoint to analyze password entropy and strength.
- **Body**: `passwordEntropyData` (Note: Never send raw passwords; send length, char types, or client-side calculated metrics for AI heuristic analysis).
- **Response**: `200 OK` - `{ strengthScore, timeToCrack, recommendations }`

### `POST /security/check-phishing`
Classifies a URL to determine if it is a phishing threat.
- **Body**: `url`
- **Response**: `200 OK` - `{ isPhishing: boolean, riskScore, threatType }`

---

## 4. Enterprise APIs (`/api/v1/org`)

### `POST /org/create`
Creates a new organization.
- **Body**: `name`, `billingPlan`
- **Response**: `201 Created` - `{ orgId }`

### `GET /org/:id/audit-logs`
Retrieves audit logs for the organization (Admin only).
- **Response**: `200 OK` - `[{ action, userId, ipAddress, timestamp }]`
