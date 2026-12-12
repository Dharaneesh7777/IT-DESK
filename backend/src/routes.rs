use axum::{
    Router,
    http::{HeaderValue, Method, header},
    routing::{get, post},
};
use sqlx::SqlitePool;
use tower_http::cors::CorsLayer;

use crate::handlers::{
    create_asset, create_ticket, delete_asset, delete_ticket, get_asset, get_me, get_ticket,
    health_check, list_assets, list_it_staff, list_tickets, login, register, update_asset,
    update_ticket,
};

pub fn create_router(pool: SqlitePool) -> Router {
    let cors = CorsLayer::new()
        .allow_origin([
            "http://localhost:5173"
                .parse::<HeaderValue>()
                .expect("valid origin"),
            "http://127.0.0.1:5173"
                .parse::<HeaderValue>()
                .expect("valid origin"),
        ])
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PUT,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([header::CONTENT_TYPE, header::ACCEPT, header::AUTHORIZATION]);

    Router::new()
        .route("/api/health", get(health_check))
        .route("/api/auth/login", post(login))
        .route("/api/auth/register", post(register))
        .route("/api/auth/me", get(get_me))
        .route("/api/users/it-staff", get(list_it_staff))
        .route("/api/tickets", get(list_tickets).post(create_ticket))
        .route(
            "/api/tickets/{id}",
            get(get_ticket).put(update_ticket).delete(delete_ticket),
        )
        .route("/api/assets", get(list_assets).post(create_asset))
        .route(
            "/api/assets/{id}",
            get(get_asset).put(update_asset).delete(delete_asset),
        )
        .layer(cors)
        .with_state(pool)
}
