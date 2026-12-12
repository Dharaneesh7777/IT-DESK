use axum::{
    Json,
    extract::{Path, State, rejection::JsonRejection},
    http::StatusCode,
};
use serde::Serialize;
use sqlx::SqlitePool;
use uuid::Uuid;

use crate::{
    auth::{AuthUser, create_token, hash_password, verify_password},
    error::AppError,
    models::{
        Asset, AuthResponse, CreateAssetRequest, CreateTicketRequest, LoginRequest,
        RegisterRequest, Ticket, UpdateAssetRequest, UpdateTicketRequest, UserPublic, UserRecord,
    },
};

const TICKET_LIST_ALL_SQL: &str = r#"
SELECT
    t.id,
    t.title,
    t.description,
    t.category,
    t.priority,
    t.status,
    t.user_id,
    t.assigned_to,
    t.it_notes,
    t.updated_at,
    t.created_at,
    u.name AS created_by_name,
    u.email AS created_by_email,
    u.department AS created_by_department
FROM tickets t
LEFT JOIN users u ON t.user_id = u.id
ORDER BY t.created_at DESC
"#;

const TICKET_LIST_USER_SQL: &str = r#"
SELECT
    t.id,
    t.title,
    t.description,
    t.category,
    t.priority,
    t.status,
    t.user_id,
    t.assigned_to,
    t.it_notes,
    t.updated_at,
    t.created_at,
    u.name AS created_by_name,
    u.email AS created_by_email,
    u.department AS created_by_department
FROM tickets t
LEFT JOIN users u ON t.user_id = u.id
WHERE t.user_id = ?
ORDER BY t.created_at DESC
"#;

const TICKET_BY_ID_SQL: &str = r#"
SELECT
    t.id,
    t.title,
    t.description,
    t.category,
    t.priority,
    t.status,
    t.user_id,
    t.assigned_to,
    t.it_notes,
    t.updated_at,
    t.created_at,
    u.name AS created_by_name,
    u.email AS created_by_email,
    u.department AS created_by_department
FROM tickets t
LEFT JOIN users u ON t.user_id = u.id
WHERE t.id = ?
"#;

#[derive(Serialize)]
pub struct HealthResponse {
    pub status: &'static str,
    pub service: &'static str,
    pub database: &'static str,
}

#[derive(Serialize)]
pub struct DeleteResponse {
    pub message: String,
    pub id: String,
}

pub async fn health_check(
    State(pool): State<SqlitePool>,
) -> Result<Json<HealthResponse>, AppError> {
    sqlx::query("SELECT 1").execute(&pool).await?;

    Ok(Json(HealthResponse {
        status: "ok",
        service: "IT DESK Backend",
        database: "connected",
    }))
}

// ==========================================
// Authentication & User Handlers
// ==========================================

pub async fn login(
    State(pool): State<SqlitePool>,
    payload: Result<Json<LoginRequest>, JsonRejection>,
) -> Result<Json<AuthResponse>, AppError> {
    let Json(req) = payload.map_err(AppError::from_json_rejection)?;
    req.validate().map_err(AppError::BadRequest)?;

    let email = req.email.trim().to_lowercase();
    let user = sqlx::query_as::<_, UserRecord>(
        r#"
        SELECT id, name, email, password_hash, role, department, created_at
        FROM users
        WHERE lower(email) = ?
        "#,
    )
    .bind(&email)
    .fetch_optional(&pool)
    .await?
    .ok_or_else(|| AppError::Unauthorized("Invalid email or password".to_string()))?;

    let valid = verify_password(&req.password, &user.password_hash)?;
    if !valid {
        return Err(AppError::Unauthorized(
            "Invalid email or password".to_string(),
        ));
    }

    let user_public = UserPublic::from(user);
    let token = create_token(&user_public)?;

    Ok(Json(AuthResponse {
        token,
        user: user_public,
    }))
}

pub async fn register(
    State(pool): State<SqlitePool>,
    payload: Result<Json<RegisterRequest>, JsonRejection>,
) -> Result<(StatusCode, Json<AuthResponse>), AppError> {
    let Json(req) = payload.map_err(AppError::from_json_rejection)?;
    req.validate().map_err(AppError::BadRequest)?;

    let id = Uuid::new_v4().to_string();
    let name = req.name.trim().to_string();
    let email = req.email.trim().to_lowercase();
    let department = req
        .department
        .as_deref()
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .unwrap_or("General")
        .to_string();
    let password_hash = hash_password(&req.password)?;

    sqlx::query(
        r#"
        INSERT INTO users (id, name, email, password_hash, role, department)
        VALUES (?, ?, ?, ?, 'USER', ?)
        "#,
    )
    .bind(&id)
    .bind(&name)
    .bind(&email)
    .bind(&password_hash)
    .bind(&department)
    .execute(&pool)
    .await?;

    let created = sqlx::query_as::<_, UserPublic>(
        r#"
        SELECT id, name, email, role, department, created_at
        FROM users
        WHERE id = ?
        "#,
    )
    .bind(&id)
    .fetch_one(&pool)
    .await?;

    let token = create_token(&created)?;

    Ok((
        StatusCode::CREATED,
        Json(AuthResponse {
            token,
            user: created,
        }),
    ))
}

pub async fn get_me(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
) -> Result<Json<UserPublic>, AppError> {
    let user = sqlx::query_as::<_, UserPublic>(
        r#"
        SELECT id, name, email, role, department, created_at
        FROM users
        WHERE id = ?
        "#,
    )
    .bind(&auth.user_id)
    .fetch_optional(&pool)
    .await?
    .ok_or_else(|| AppError::Unauthorized("User account no longer exists".to_string()))?;

    Ok(Json(user))
}

pub async fn list_it_staff(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<UserPublic>>, AppError> {
    auth.require_admin()?;

    let staff = sqlx::query_as::<_, UserPublic>(
        r#"
        SELECT id, name, email, role, department, created_at
        FROM users
        WHERE role = 'IT_ADMIN'
        ORDER BY name ASC
        "#,
    )
    .fetch_all(&pool)
    .await?;

    Ok(Json(staff))
}

// ==========================================
// Ticket Handlers (Role-Protected)
// ==========================================

pub async fn list_tickets(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<Ticket>>, AppError> {
    let tickets = if auth.is_admin() {
        sqlx::query_as::<_, Ticket>(TICKET_LIST_ALL_SQL)
            .fetch_all(&pool)
            .await?
    } else {
        sqlx::query_as::<_, Ticket>(TICKET_LIST_USER_SQL)
            .bind(&auth.user_id)
            .fetch_all(&pool)
            .await?
    };

    Ok(Json(tickets))
}

pub async fn get_ticket(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    Path(id): Path<String>,
) -> Result<Json<Ticket>, AppError> {
    validate_uuid(&id)?;

    let ticket = sqlx::query_as::<_, Ticket>(TICKET_BY_ID_SQL)
        .bind(&id)
        .fetch_optional(&pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Ticket with id '{id}' not found")))?;

    if !auth.is_admin() && ticket.user_id.as_deref() != Some(&auth.user_id) {
        return Err(AppError::Forbidden(
            "You do not have permission to view this ticket".to_string(),
        ));
    }

    Ok(Json(ticket))
}

pub async fn create_ticket(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    payload: Result<Json<CreateTicketRequest>, JsonRejection>,
) -> Result<(StatusCode, Json<Ticket>), AppError> {
    let Json(req) = payload.map_err(AppError::from_json_rejection)?;
    req.validate().map_err(AppError::BadRequest)?;

    let id = Uuid::new_v4().to_string();
    let title = req.title.trim().to_string();
    let description = req.description.trim().to_string();
    let category = req.category.trim().to_string();
    let priority = req.priority.trim().to_string();
    let status = if auth.is_admin() {
        req.status
            .as_deref()
            .map(|s| s.trim().to_string())
            .unwrap_or_else(|| "Open".to_string())
    } else {
        "Open".to_string()
    };

    sqlx::query(
        r#"
        INSERT INTO tickets (id, title, description, category, priority, status, user_id, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
        "#,
    )
    .bind(&id)
    .bind(&title)
    .bind(&description)
    .bind(&category)
    .bind(&priority)
    .bind(&status)
    .bind(&auth.user_id)
    .execute(&pool)
    .await?;

    let created = sqlx::query_as::<_, Ticket>(TICKET_BY_ID_SQL)
        .bind(&id)
        .fetch_one(&pool)
        .await?;

    Ok((StatusCode::CREATED, Json(created)))
}

pub async fn update_ticket(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    Path(id): Path<String>,
    payload: Result<Json<UpdateTicketRequest>, JsonRejection>,
) -> Result<Json<Ticket>, AppError> {
    auth.require_admin()?;
    validate_uuid(&id)?;
    let Json(req) = payload.map_err(AppError::from_json_rejection)?;
    req.validate().map_err(AppError::BadRequest)?;

    let existing = sqlx::query_as::<_, Ticket>(TICKET_BY_ID_SQL)
        .bind(&id)
        .fetch_optional(&pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Ticket with id '{id}' not found")))?;

    let title = req
        .title
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.title);
    let description = req
        .description
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.description);
    let category = req
        .category
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.category);
    let priority = req
        .priority
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.priority);
    let status = req
        .status
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.status);
    let assigned_to = req
        .assigned_to
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.assigned_to);
    let it_notes = req
        .it_notes
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.it_notes);

    sqlx::query(
        r#"
        UPDATE tickets
        SET title = ?, description = ?, category = ?, priority = ?, status = ?,
            assigned_to = ?, it_notes = ?, updated_at = datetime('now')
        WHERE id = ?
        "#,
    )
    .bind(&title)
    .bind(&description)
    .bind(&category)
    .bind(&priority)
    .bind(&status)
    .bind(&assigned_to)
    .bind(&it_notes)
    .bind(&id)
    .execute(&pool)
    .await?;

    let updated = sqlx::query_as::<_, Ticket>(TICKET_BY_ID_SQL)
        .bind(&id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(updated))
}

pub async fn delete_ticket(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    Path(id): Path<String>,
) -> Result<Json<DeleteResponse>, AppError> {
    auth.require_admin()?;
    validate_uuid(&id)?;

    let result = sqlx::query("DELETE FROM tickets WHERE id = ?")
        .bind(&id)
        .execute(&pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound(format!(
            "Ticket with id '{id}' not found"
        )));
    }

    Ok(Json(DeleteResponse {
        message: "Ticket deleted successfully".to_string(),
        id,
    }))
}

// ==========================================
// Asset Handlers (IT_ADMIN Only)
// ==========================================

pub async fn list_assets(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<Asset>>, AppError> {
    auth.require_admin()?;

    let assets = sqlx::query_as::<_, Asset>(
        r#"
        SELECT id, asset_name, asset_type, serial_number, assigned_to, department, status, purchase_date
        FROM assets
        ORDER BY purchase_date DESC, asset_name ASC
        "#,
    )
    .fetch_all(&pool)
    .await?;

    Ok(Json(assets))
}

pub async fn get_asset(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    Path(id): Path<String>,
) -> Result<Json<Asset>, AppError> {
    auth.require_admin()?;
    validate_uuid(&id)?;

    let asset = sqlx::query_as::<_, Asset>(
        r#"
        SELECT id, asset_name, asset_type, serial_number, assigned_to, department, status, purchase_date
        FROM assets
        WHERE id = ?
        "#,
    )
    .bind(&id)
    .fetch_optional(&pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Asset with id '{id}' not found")))?;

    Ok(Json(asset))
}

pub async fn create_asset(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    payload: Result<Json<CreateAssetRequest>, JsonRejection>,
) -> Result<(StatusCode, Json<Asset>), AppError> {
    auth.require_admin()?;
    let Json(req) = payload.map_err(AppError::from_json_rejection)?;
    req.validate().map_err(AppError::BadRequest)?;

    let id = Uuid::new_v4().to_string();
    let asset_name = req.asset_name.trim().to_string();
    let asset_type = req.asset_type.trim().to_string();
    let serial_number = req.serial_number.trim().to_string();
    let assigned_to = req
        .assigned_to
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or_default();
    let department = req.department.trim().to_string();
    let status = req
        .status
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or_else(|| {
            if assigned_to.is_empty() {
                "Available".to_string()
            } else {
                "Assigned".to_string()
            }
        });
    let purchase_date = req.purchase_date.trim().to_string();

    sqlx::query(
        r#"
        INSERT INTO assets (id, asset_name, asset_type, serial_number, assigned_to, department, status, purchase_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        "#,
    )
    .bind(&id)
    .bind(&asset_name)
    .bind(&asset_type)
    .bind(&serial_number)
    .bind(&assigned_to)
    .bind(&department)
    .bind(&status)
    .bind(&purchase_date)
    .execute(&pool)
    .await?;

    let created = sqlx::query_as::<_, Asset>(
        r#"
        SELECT id, asset_name, asset_type, serial_number, assigned_to, department, status, purchase_date
        FROM assets
        WHERE id = ?
        "#,
    )
    .bind(&id)
    .fetch_one(&pool)
    .await?;

    Ok((StatusCode::CREATED, Json(created)))
}

pub async fn update_asset(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    Path(id): Path<String>,
    payload: Result<Json<UpdateAssetRequest>, JsonRejection>,
) -> Result<Json<Asset>, AppError> {
    auth.require_admin()?;
    validate_uuid(&id)?;
    let Json(req) = payload.map_err(AppError::from_json_rejection)?;
    req.validate().map_err(AppError::BadRequest)?;

    let existing = sqlx::query_as::<_, Asset>(
        r#"
        SELECT id, asset_name, asset_type, serial_number, assigned_to, department, status, purchase_date
        FROM assets
        WHERE id = ?
        "#,
    )
    .bind(&id)
    .fetch_optional(&pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Asset with id '{id}' not found")))?;

    let asset_name = req
        .asset_name
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.asset_name);
    let asset_type = req
        .asset_type
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.asset_type);
    let serial_number = req
        .serial_number
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.serial_number);
    let assigned_to = req
        .assigned_to
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.assigned_to);
    let department = req
        .department
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.department);
    let status = req
        .status
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.status);
    let purchase_date = req
        .purchase_date
        .as_deref()
        .map(|s| s.trim().to_string())
        .unwrap_or(existing.purchase_date);

    sqlx::query(
        r#"
        UPDATE assets
        SET asset_name = ?, asset_type = ?, serial_number = ?, assigned_to = ?, department = ?, status = ?, purchase_date = ?
        WHERE id = ?
        "#,
    )
    .bind(&asset_name)
    .bind(&asset_type)
    .bind(&serial_number)
    .bind(&assigned_to)
    .bind(&department)
    .bind(&status)
    .bind(&purchase_date)
    .bind(&id)
    .execute(&pool)
    .await?;

    let updated = sqlx::query_as::<_, Asset>(
        r#"
        SELECT id, asset_name, asset_type, serial_number, assigned_to, department, status, purchase_date
        FROM assets
        WHERE id = ?
        "#,
    )
    .bind(&id)
    .fetch_one(&pool)
    .await?;

    Ok(Json(updated))
}

pub async fn delete_asset(
    auth: AuthUser,
    State(pool): State<SqlitePool>,
    Path(id): Path<String>,
) -> Result<Json<DeleteResponse>, AppError> {
    auth.require_admin()?;
    validate_uuid(&id)?;

    let result = sqlx::query("DELETE FROM assets WHERE id = ?")
        .bind(&id)
        .execute(&pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound(format!(
            "Asset with id '{id}' not found"
        )));
    }

    Ok(Json(DeleteResponse {
        message: "Asset deleted successfully".to_string(),
        id,
    }))
}

fn validate_uuid(id: &str) -> Result<(), AppError> {
    Uuid::parse_str(id)
        .map(|_| ())
        .map_err(|_| AppError::BadRequest(format!("Invalid id format: '{id}'")))
}
