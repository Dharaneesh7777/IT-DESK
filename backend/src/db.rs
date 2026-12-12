use sqlx::{
    Row, SqlitePool,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
};
use std::str::FromStr;
use uuid::Uuid;

use crate::auth::hash_password;

pub async fn init_db(database_url: &str) -> Result<SqlitePool, sqlx::Error> {
    let connect_options = SqliteConnectOptions::from_str(database_url)?
        .create_if_missing(true)
        .foreign_keys(true);

    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect_with(connect_options)
        .await?;

    run_migrations(&pool).await?;
    seed_dev_users(&pool).await?;

    Ok(pool)
}

async fn run_migrations(pool: &SqlitePool) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK (role IN ('USER', 'IT_ADMIN')),
            department TEXT NOT NULL DEFAULT 'General',
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        "#,
    )
    .execute(pool)
    .await?;

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS tickets (
            id TEXT PRIMARY KEY NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Open',
            user_id TEXT,
            assigned_to TEXT NOT NULL DEFAULT '',
            it_notes TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        "#,
    )
    .execute(pool)
    .await?;

    // Safely add new columns to existing tickets table without losing data
    let existing_cols: Vec<String> = sqlx::query("PRAGMA table_info(tickets)")
        .fetch_all(pool)
        .await?
        .into_iter()
        .filter_map(|row| row.try_get::<String, _>("name").ok())
        .collect();

    let ticket_migrations = [
        ("user_id", "ALTER TABLE tickets ADD COLUMN user_id TEXT"),
        (
            "assigned_to",
            "ALTER TABLE tickets ADD COLUMN assigned_to TEXT NOT NULL DEFAULT ''",
        ),
        (
            "it_notes",
            "ALTER TABLE tickets ADD COLUMN it_notes TEXT NOT NULL DEFAULT ''",
        ),
        (
            "updated_at",
            "ALTER TABLE tickets ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''",
        ),
    ];

    for (col_name, alter_sql) in ticket_migrations {
        if !existing_cols.iter().any(|c| c == col_name) {
            sqlx::query(alter_sql).execute(pool).await?;
        }
    }

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS assets (
            id TEXT PRIMARY KEY NOT NULL,
            asset_name TEXT NOT NULL,
            asset_type TEXT NOT NULL,
            serial_number TEXT NOT NULL UNIQUE,
            assigned_to TEXT NOT NULL DEFAULT '',
            department TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Available',
            purchase_date TEXT NOT NULL
        );
        "#,
    )
    .execute(pool)
    .await?;

    Ok(())
}

async fn seed_dev_users(pool: &SqlitePool) -> Result<(), sqlx::Error> {
    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users")
        .fetch_one(pool)
        .await?;

    if count > 0 {
        return Ok(());
    }

    let user_password =
        std::env::var("DEV_USER_PASSWORD").unwrap_or_else(|_| "User@1234".to_string());
    let admin_password =
        std::env::var("DEV_ADMIN_PASSWORD").unwrap_or_else(|_| "Admin@1234".to_string());

    let user_hash = hash_password(&user_password).expect("Failed to hash dev user password");
    let admin_hash = hash_password(&admin_password).expect("Failed to hash dev admin password");

    let dev_accounts = [
        (
            Uuid::new_v4().to_string(),
            "Alex Rivera",
            "employee@itdesk.local",
            user_hash.clone(),
            "USER",
            "Engineering",
        ),
        (
            Uuid::new_v4().to_string(),
            "Maya Lin",
            "maya@itdesk.local",
            user_hash,
            "USER",
            "Finance",
        ),
        (
            Uuid::new_v4().to_string(),
            "Jordan Vance",
            "admin@itdesk.local",
            admin_hash.clone(),
            "IT_ADMIN",
            "IT Operations",
        ),
        (
            Uuid::new_v4().to_string(),
            "Priya Nair",
            "priya@itdesk.local",
            admin_hash,
            "IT_ADMIN",
            "IT Operations",
        ),
    ];

    for (id, name, email, pw_hash, role, department) in dev_accounts {
        sqlx::query(
            r#"
            INSERT OR IGNORE INTO users (id, name, email, password_hash, role, department)
            VALUES (?, ?, ?, ?, ?, ?)
            "#,
        )
        .bind(id)
        .bind(name)
        .bind(email)
        .bind(pw_hash)
        .bind(role)
        .bind(department)
        .execute(pool)
        .await?;
    }

    Ok(())
}
