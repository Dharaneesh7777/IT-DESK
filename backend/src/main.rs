mod auth;
mod db;
mod error;
mod handlers;
mod models;
mod routes;

use std::net::SocketAddr;

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();

    let database_url =
        std::env::var("DATABASE_URL").unwrap_or_else(|_| "sqlite://itdesk.db".to_string());
    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);

    let pool = db::init_db(&database_url)
        .await
        .expect("Failed to initialize SQLite database");

    let app = routes::create_router(pool);

    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    println!("IT DESK backend listening on http://{addr}");

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind TCP listener");

    axum::serve(listener, app)
        .await
        .expect("Server failed to run");
}
