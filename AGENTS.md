# API Specification: Task Management Service

**Version:** 1.0.0  
**Base URL:** `http://localhost:3000/api/v1`  
**Authentication:** JWT Bearer Token  
**Database:** MongoDB  

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Endpoints](#endpoints)
4. [Request/Response Examples](#requestresponse-examples)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [CORS Configuration](#cors-configuration)
8. [Status Codes](#status-codes)

---

## Overview

The Task Management API is a RESTful service that allows users to create, read, update, and delete tasks. The API enforces authentication via JWT tokens, implements rate limiting to prevent abuse, and enables cross-origin requests through CORS.

### Key Features
- User authentication with JWT tokens
- Task CRUD operations
- Pagination and filtering support
- Rate limiting protection
- CORS enabled
- OpenAPI/Swagger documentation
- Comprehensive error handling

---

## Authentication

### JWT Token Flow

1. **Generate Token** - Obtain a JWT token using credentials
2. **Include Token** - Add token to `Authorization` header on subsequent requests
3. **Token Validation** - Server validates token on each protected endpoint

### Token Format

```
Authorization: Bearer <jwt_token>
```

### Token Claims

```json
{
  "userId": "string",
  "email": "string",
  "iat": 1234567890,
  "exp": 1234571490
}
```

**Token Expiry:** 1 hour (3600 seconds)

---

## Endpoints

### Authentication Endpoints

#### 1. Login (Generate Token)

**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and generate JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600,
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "name": "John Doe"
    }
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "InvalidCredentials",
  "message": "Invalid email or password",
  "timestamp": "2026-05-09T10:30:00Z"
}
```

---

### Task Endpoints

#### 1. Create Task

**Endpoint:** `POST /tasks`

**Description:** Create a new task for the authenticated user

**Authentication:** Required (Bearer Token)

**Request Body:**
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation for the task management system",
  "priority": "high",
  "dueDate": "2026-05-20T23:59:59Z",
  "tags": ["documentation", "api"]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation for the task management system",
    "priority": "high",
    "status": "pending",
    "dueDate": "2026-05-20T23:59:59Z",
    "tags": ["documentation", "api"],
    "createdAt": "2026-05-09T10:30:00Z",
    "updatedAt": "2026-05-09T10:30:00Z",
    "_links": {
      "self": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012" },
      "update": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012", "method": "PATCH" },
      "delete": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012", "method": "DELETE" }
    }
  }
}
```

---

#### 2. Get All Tasks

**Endpoint:** `GET /tasks`

**Description:** Retrieve paginated list of tasks for the authenticated user

**Authentication:** Required (Bearer Token)

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number (starts at 1) |
| `pageSize` | integer | 20 | Items per page (max: 100) |
| `status` | string | - | Filter by status (pending, in_progress, completed, cancelled) |
| `priority` | string | - | Filter by priority (low, medium, high) |
| `sortBy` | string | createdAt | Sort field (createdAt, dueDate, priority) |
| `sortOrder` | string | desc | Sort order (asc, desc) |
| `search` | string | - | Search in title and description |

**Example Request:**
```
GET /tasks?page=1&pageSize=20&status=pending&sortBy=dueDate&sortOrder=asc
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "data": {
    "items": [
      {
        "id": "507f1f77bcf86cd799439012",
        "userId": "507f1f77bcf86cd799439011",
        "title": "Complete project documentation",
        "description": "Write comprehensive API documentation",
        "priority": "high",
        "status": "pending",
        "dueDate": "2026-05-20T23:59:59Z",
        "tags": ["documentation", "api"],
        "createdAt": "2026-05-09T10:30:00Z",
        "updatedAt": "2026-05-09T10:30:00Z",
        "_links": {
          "self": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012" }
        }
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 45,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPreviousPage": false
    },
    "_links": {
      "self": { "href": "/api/v1/tasks?page=1&pageSize=20" },
      "next": { "href": "/api/v1/tasks?page=2&pageSize=20" }
    }
  }
}
```

---

#### 3. Get Task by ID

**Endpoint:** `GET /tasks/{id}`

**Description:** Retrieve a specific task by ID

**Authentication:** Required (Bearer Token)

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Task ID (MongoDB ObjectId) |

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task retrieved successfully",
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation for the task management system",
    "priority": "high",
    "status": "pending",
    "dueDate": "2026-05-20T23:59:59Z",
    "tags": ["documentation", "api"],
    "createdAt": "2026-05-09T10:30:00Z",
    "updatedAt": "2026-05-09T10:30:00Z",
    "_links": {
      "self": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012" },
      "update": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012", "method": "PATCH" },
      "delete": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012", "method": "DELETE" },
      "collection": { "href": "/api/v1/tasks" }
    }
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": "NotFound",
  "message": "Task not found",
  "details": {
    "taskId": "507f1f77bcf86cd799439012"
  },
  "timestamp": "2026-05-09T10:30:00Z"
}
```

---

#### 4. Update Task

**Endpoint:** `PATCH /tasks/{id}`

**Description:** Partially update a task (only provided fields are updated)

**Authentication:** Required (Bearer Token)

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Task ID |

**Request Body:**
```json
{
  "title": "Updated task title",
  "status": "in_progress",
  "priority": "medium",
  "dueDate": "2026-05-25T23:59:59Z"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "title": "Updated task title",
    "description": "Write comprehensive API documentation for the task management system",
    "priority": "medium",
    "status": "in_progress",
    "dueDate": "2026-05-25T23:59:59Z",
    "tags": ["documentation", "api"],
    "createdAt": "2026-05-09T10:30:00Z",
    "updatedAt": "2026-05-09T10:45:00Z",
    "_links": {
      "self": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012" }
    }
  }
}
```

---

#### 5. Replace Task

**Endpoint:** `PUT /tasks/{id}`

**Description:** Replace entire task (all fields must be provided)

**Authentication:** Required (Bearer Token)

**Request Body:**
```json
{
  "title": "New task title",
  "description": "New description",
  "priority": "low",
  "status": "pending",
  "dueDate": "2026-05-30T23:59:59Z",
  "tags": ["new-tag"]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task replaced successfully",
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "title": "New task title",
    "description": "New description",
    "priority": "low",
    "status": "pending",
    "dueDate": "2026-05-30T23:59:59Z",
    "tags": ["new-tag"],
    "createdAt": "2026-05-09T10:30:00Z",
    "updatedAt": "2026-05-09T11:00:00Z",
    "_links": {
      "self": { "href": "/api/v1/tasks/507f1f77bcf86cd799439012" }
    }
  }
}
```

---

#### 6. Delete Task

**Endpoint:** `DELETE /tasks/{id}`

**Description:** Delete a specific task

**Authentication:** Required (Bearer Token)

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Task ID |

**Response (204 No Content):**
```
(Empty response body)
```

**Alternative Response (200 OK):**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "deletedAt": "2026-05-09T11:15:00Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": "NotFound",
  "message": "Task not found",
  "timestamp": "2026-05-09T11:15:00Z"
}
```

---

#### 7. Get Task Statistics

**Endpoint:** `GET /tasks/stats/summary`

**Description:** Get statistics about user's tasks

**Authentication:** Required (Bearer Token)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "totalTasks": 45,
    "byStatus": {
      "pending": 15,
      "in_progress": 20,
      "completed": 8,
      "cancelled": 2
    },
    "byPriority": {
      "low": 10,
      "medium": 20,
      "high": 15
    },
    "completionRate": 17.78,
    "overdueTasks": 3,
    "dueToday": 2,
    "dueSoon": 5
  }
}
```

---

## Request/Response Examples

### Example 1: Complete User Flow

```bash
# 1. Login to get token
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'

# Response:
# {
#   "success": true,
#   "data": {
#     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
#   }
# }

# 2. Create a new task with token
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "title": "Complete project documentation",
    "priority": "high",
    "dueDate": "2026-05-20T23:59:59Z"
  }'

# 3. Get all pending tasks
curl -X GET "http://localhost:3000/api/v1/tasks?status=pending&sortBy=dueDate" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# 4. Update a task
curl -X PATCH http://localhost:3000/api/v1/tasks/507f1f77bcf86cd799439012 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "status": "completed"
  }'
```

---

## Error Handling

### Standard Error Response Format

```json
{
  "success": false,
  "error": "ErrorCode",
  "message": "Human-readable error message",
  "details": {
    "field": "additional context"
  },
  "timestamp": "2026-05-09T10:30:00Z",
  "path": "/api/v1/tasks"
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `InvalidCredentials` | 401 | Login failed - invalid email or password |
| `Unauthorized` | 401 | Missing or invalid authentication token |
| `Forbidden` | 403 | User lacks permission to access resource |
| `NotFound` | 404 | Resource does not exist |
| `ValidationError` | 422 | Request validation failed |
| `Conflict` | 409 | Resource conflict (e.g., duplicate) |
| `RateLimitExceeded` | 429 | Too many requests - rate limit reached |
| `InternalServerError` | 500 | Server error - unexpected exception |

### Validation Error Example

```json
{
  "success": false,
  "error": "ValidationError",
  "message": "Request validation failed",
  "details": {
    "errors": [
      {
        "field": "title",
        "message": "Title is required and must be at least 3 characters",
        "value": "AB"
      },
      {
        "field": "priority",
        "message": "Priority must be one of: low, medium, high",
        "value": "urgent"
      }
    ]
  },
  "timestamp": "2026-05-09T10:30:00Z"
}
```

---

## Rate Limiting

### Configuration

- **Request Limit:** 100 requests per 15 minutes per IP address
- **Window Size:** 15 minutes (900 seconds)
- **Headers:** Rate limit information included in response headers

### Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 42
X-RateLimit-Reset: 1620569400
```

### Rate Limit Exceeded Response (429)

```json
{
  "success": false,
  "error": "RateLimitExceeded",
  "message": "Rate limit exceeded",
  "details": {
    "limit": 100,
    "window": 900,
    "resetAt": "2026-05-09T10:45:00Z"
  },
  "timestamp": "2026-05-09T10:30:00Z"
}
```

---

## CORS Configuration

### Allowed Origins

```
http://localhost:3000
http://localhost:3001
https://example.com
```

### Allowed Methods

```
GET, POST, PUT, PATCH, DELETE, OPTIONS
```

### Allowed Headers

```
Content-Type
Authorization
X-Requested-With
Accept
```

### Example CORS Headers in Response

```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 3600
```

---

## Status Codes

### Success Codes

| Code | Usage |
|------|-------|
| `200 OK` | Successful GET, PUT, PATCH request |
| `201 Created` | Successful POST request creating new resource |
| `204 No Content` | Successful DELETE request |

### Client Error Codes

| Code | Usage |
|------|-------|
| `400 Bad Request` | Malformed request syntax |
| `401 Unauthorized` | Missing or invalid authentication |
| `403 Forbidden` | Authenticated but lacks permission |
| `404 Not Found` | Resource does not exist |
| `409 Conflict` | Request conflicts with current state |
| `422 Unprocessable Entity` | Request validation failed |
| `429 Too Many Requests` | Rate limit exceeded |

### Server Error Codes

| Code | Usage |
|------|-------|
| `500 Internal Server Error` | Unexpected server error |
| `503 Service Unavailable` | Server temporarily unavailable |

---

## Data Models

### Task Schema

```json
{
  "id": {
    "type": "ObjectId",
    "description": "MongoDB unique identifier"
  },
  "userId": {
    "type": "ObjectId",
    "description": "Reference to the user who created the task",
    "required": true
  },
  "title": {
    "type": "string",
    "minLength": 3,
    "maxLength": 200,
    "required": true,
    "description": "Task title"
  },
  "description": {
    "type": "string",
    "maxLength": 2000,
    "description": "Detailed task description"
  },
  "priority": {
    "type": "enum",
    "enum": ["low", "medium", "high"],
    "default": "medium",
    "description": "Task priority level"
  },
  "status": {
    "type": "enum",
    "enum": ["pending", "in_progress", "completed", "cancelled"],
    "default": "pending",
    "description": "Current task status"
  },
  "dueDate": {
    "type": "date",
    "description": "When the task is due"
  },
  "tags": {
    "type": "array",
    "items": "string",
    "maxItems": 10,
    "description": "Category tags for task organization"
  },
  "createdAt": {
    "type": "date",
    "description": "When the task was created (auto-set)"
  },
  "updatedAt": {
    "type": "date",
    "description": "When the task was last updated (auto-set)"
  }
}
```

### User Schema (Reference)

```json
{
  "id": {
    "type": "ObjectId",
    "description": "MongoDB unique identifier"
  },
  "email": {
    "type": "string",
    "format": "email",
    "unique": true,
    "required": true
  },
  "password": {
    "type": "string",
    "minLength": 8,
    "required": true,
    "description": "Hashed password"
  },
  "name": {
    "type": "string",
    "required": true
  },
  "createdAt": {
    "type": "date",
    "description": "Account creation date"
  }
}
```

---

## Design Principles Applied

### 1. **Resource-Oriented Architecture**
- Resources are nouns (`/tasks`, `/auth/login`)
- HTTP methods represent actions
- Consistent URL hierarchy

### 2. **Stateless Design**
- Each request contains all necessary information
- JWT tokens carry authentication context
- No session state on server

### 3. **HATEOAS (Hypermedia Links)**
- Responses include `_links` for navigation
- Clients can discover related resources
- Reduces coupling between client and server

### 4. **Consistent Error Handling**
- Standard error response format
- Descriptive error messages
- Appropriate HTTP status codes

### 5. **Pagination & Filtering**
- Cursor/offset-based pagination
- Query parameters for filtering and sorting
- Metadata for navigation

### 6. **Security**
- JWT-based authentication
- Rate limiting for DDoS protection
- Input validation
- CORS configuration

### 7. **Versioning**
- API version in URL path (`/api/v1`)
- Allows breaking changes in future versions
- Backward compatibility planning

---

## Implementation Notes

- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** Joi or express-validator
- **Documentation:** Swagger/OpenAPI 3.0
- **Rate Limiting:** express-rate-limit
- **CORS:** cors middleware
- **Testing:** Jest, Supertest

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-05-09 | Initial API specification |

---

*Last Updated: 2026-05-09*
