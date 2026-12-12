use serde::{Deserialize, Serialize};
use sqlx::FromRow;

pub const VALID_PRIORITIES: &[&str] = &["Low", "Medium", "High", "Critical"];
pub const VALID_STATUSES: &[&str] = &["Open", "In Progress", "Resolved", "Closed"];
pub const VALID_ASSET_STATUSES: &[&str] = &["Available", "Assigned", "Maintenance", "Retired"];

#[derive(Debug, Serialize, FromRow)]
pub struct UserRecord {
    pub id: String,
    pub name: String,
    pub email: String,
    pub password_hash: String,
    pub role: String,
    pub department: String,
    pub created_at: String,
}

#[derive(Debug, Serialize, Clone, FromRow)]
pub struct UserPublic {
    pub id: String,
    pub name: String,
    pub email: String,
    pub role: String,
    pub department: String,
    pub created_at: String,
}

impl From<UserRecord> for UserPublic {
    fn from(u: UserRecord) -> Self {
        Self {
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            department: u.department,
            created_at: u.created_at,
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct RegisterRequest {
    pub name: String,
    pub email: String,
    pub password: String,
    pub department: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: UserPublic,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Ticket {
    pub id: String,
    pub title: String,
    pub description: String,
    pub category: String,
    pub priority: String,
    pub status: String,
    pub user_id: Option<String>,
    pub assigned_to: String,
    pub it_notes: String,
    pub updated_at: String,
    pub created_at: String,
    pub created_by_name: Option<String>,
    pub created_by_email: Option<String>,
    pub created_by_department: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CreateTicketRequest {
    pub title: String,
    pub description: String,
    pub category: String,
    pub priority: String,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateTicketRequest {
    pub title: Option<String>,
    pub description: Option<String>,
    pub category: Option<String>,
    pub priority: Option<String>,
    pub status: Option<String>,
    pub assigned_to: Option<String>,
    pub it_notes: Option<String>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Asset {
    pub id: String,
    pub asset_name: String,
    pub asset_type: String,
    pub serial_number: String,
    pub assigned_to: String,
    pub department: String,
    pub status: String,
    pub purchase_date: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateAssetRequest {
    pub asset_name: String,
    pub asset_type: String,
    pub serial_number: String,
    pub assigned_to: Option<String>,
    pub department: String,
    pub status: Option<String>,
    pub purchase_date: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateAssetRequest {
    pub asset_name: Option<String>,
    pub asset_type: Option<String>,
    pub serial_number: Option<String>,
    pub assigned_to: Option<String>,
    pub department: Option<String>,
    pub status: Option<String>,
    pub purchase_date: Option<String>,
}

impl LoginRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.email.trim().is_empty() || !self.email.contains('@') {
            return Err("Please enter a valid email address".to_string());
        }
        if self.password.is_empty() {
            return Err("Password cannot be empty".to_string());
        }
        Ok(())
    }
}

impl RegisterRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.name.trim().is_empty() {
            return Err("Name cannot be empty".to_string());
        }
        if self.email.trim().is_empty() || !self.email.contains('@') {
            return Err("Please enter a valid email address".to_string());
        }
        if self.password.len() < 6 {
            return Err("Password must be at least 6 characters".to_string());
        }
        Ok(())
    }
}

impl CreateTicketRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.title.trim().is_empty() {
            return Err("Field 'title' cannot be empty".to_string());
        }
        if self.title.trim().len() > 200 {
            return Err("Field 'title' cannot exceed 200 characters".to_string());
        }
        if self.description.trim().is_empty() {
            return Err("Field 'description' cannot be empty".to_string());
        }
        if self.category.trim().is_empty() {
            return Err("Field 'category' cannot be empty".to_string());
        }
        validate_priority(&self.priority)?;
        if let Some(status) = &self.status {
            validate_status(status)?;
        }
        Ok(())
    }
}

impl UpdateTicketRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.title.is_none()
            && self.description.is_none()
            && self.category.is_none()
            && self.priority.is_none()
            && self.status.is_none()
            && self.assigned_to.is_none()
            && self.it_notes.is_none()
        {
            return Err("At least one field must be provided for update".to_string());
        }
        if let Some(title) = &self.title {
            if title.trim().is_empty() {
                return Err("Field 'title' cannot be empty".to_string());
            }
            if title.trim().len() > 200 {
                return Err("Field 'title' cannot exceed 200 characters".to_string());
            }
        }
        if let Some(description) = &self.description
            && description.trim().is_empty()
        {
            return Err("Field 'description' cannot be empty".to_string());
        }
        if let Some(category) = &self.category
            && category.trim().is_empty()
        {
            return Err("Field 'category' cannot be empty".to_string());
        }
        if let Some(priority) = &self.priority {
            validate_priority(priority)?;
        }
        if let Some(status) = &self.status {
            validate_status(status)?;
        }
        Ok(())
    }
}

impl CreateAssetRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.asset_name.trim().is_empty() {
            return Err("Field 'asset_name' cannot be empty".to_string());
        }
        if self.asset_name.trim().len() > 150 {
            return Err("Field 'asset_name' cannot exceed 150 characters".to_string());
        }
        if self.asset_type.trim().is_empty() {
            return Err("Field 'asset_type' cannot be empty".to_string());
        }
        if self.serial_number.trim().is_empty() {
            return Err("Field 'serial_number' cannot be empty".to_string());
        }
        if self.department.trim().is_empty() {
            return Err("Field 'department' cannot be empty".to_string());
        }
        if self.purchase_date.trim().is_empty() {
            return Err("Field 'purchase_date' cannot be empty".to_string());
        }
        if let Some(status) = &self.status {
            validate_asset_status(status)?;
        }
        Ok(())
    }
}

impl UpdateAssetRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.asset_name.is_none()
            && self.asset_type.is_none()
            && self.serial_number.is_none()
            && self.assigned_to.is_none()
            && self.department.is_none()
            && self.status.is_none()
            && self.purchase_date.is_none()
        {
            return Err("At least one field must be provided for update".to_string());
        }
        if let Some(name) = &self.asset_name {
            if name.trim().is_empty() {
                return Err("Field 'asset_name' cannot be empty".to_string());
            }
            if name.trim().len() > 150 {
                return Err("Field 'asset_name' cannot exceed 150 characters".to_string());
            }
        }
        if let Some(asset_type) = &self.asset_type
            && asset_type.trim().is_empty()
        {
            return Err("Field 'asset_type' cannot be empty".to_string());
        }
        if let Some(serial_number) = &self.serial_number
            && serial_number.trim().is_empty()
        {
            return Err("Field 'serial_number' cannot be empty".to_string());
        }
        if let Some(department) = &self.department
            && department.trim().is_empty()
        {
            return Err("Field 'department' cannot be empty".to_string());
        }
        if let Some(purchase_date) = &self.purchase_date
            && purchase_date.trim().is_empty()
        {
            return Err("Field 'purchase_date' cannot be empty".to_string());
        }
        if let Some(status) = &self.status {
            validate_asset_status(status)?;
        }
        Ok(())
    }
}

fn validate_priority(priority: &str) -> Result<(), String> {
    if !VALID_PRIORITIES.contains(&priority.trim()) {
        return Err(format!(
            "Invalid priority '{}'. Must be one of: {}",
            priority,
            VALID_PRIORITIES.join(", ")
        ));
    }
    Ok(())
}

fn validate_status(status: &str) -> Result<(), String> {
    if !VALID_STATUSES.contains(&status.trim()) {
        return Err(format!(
            "Invalid status '{}'. Must be one of: {}",
            status,
            VALID_STATUSES.join(", ")
        ));
    }
    Ok(())
}

fn validate_asset_status(status: &str) -> Result<(), String> {
    if !VALID_ASSET_STATUSES.contains(&status.trim()) {
        return Err(format!(
            "Invalid asset status '{}'. Must be one of: {}",
            status,
            VALID_ASSET_STATUSES.join(", ")
        ));
    }
    Ok(())
}
