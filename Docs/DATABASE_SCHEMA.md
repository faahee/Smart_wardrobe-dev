# Database Schema

This document describes the Supabase (PostgreSQL) tables used by Project Valluge.

---

## 📊 Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ITEMS : "owns"
    USERS ||--o{ OUTFITS : "creates"
    USERS ||--o{ CALENDAR_ENTRIES : "schedules"
    OUTFITS ||--o{ CALENDAR_ENTRIES : "scheduled_as"
    OUTFITS }o--o{ ITEMS : "contains (JSON)"

    USERS {
        uuid id PK
        string email
        string name
        timestamp created_at
    }

    ITEMS {
        uuid id PK
        uuid user_id FK
        string name
        string category
        string color
        string brand
        string season
        string image_url
        int wear_count
        timestamp created_at
    }

    OUTFITS {
        uuid id PK
        uuid user_id FK
        string name
        jsonb items
        timestamp created_at
    }

    CALENDAR_ENTRIES {
        uuid id PK
        uuid user_id FK
        uuid outfit_id FK
        date date
        timestamp created_at
    }
```

---

## 📋 Table Details

### `items`

Stores individual clothing items in a user's wardrobe.

| Column | Type | Description |
|---|---|---|
| `id` | `uuid` | Primary key. |
| `user_id` | `uuid` | Foreign key to `auth.users`. |
| `name` | `text` | User-given name (e.g., "Blue Oxford Shirt"). |
| `category` | `text` | Category (e.g., "tops", "bottoms", "shoes"). |
| `color` | `text` | Primary color name. |
| `brand` | `text` | Brand name (optional). |
| `season` | `text` | Season (e.g., "summer", "winter", "all-season"). |
| `image_url` | `text` | URL to the image in Supabase Storage. |
| `wear_count` | `integer` | Number of times the item has been scheduled. |
| `created_at` | `timestamptz` | Creation timestamp. |

---

### `outfits`

Stores saved outfit combinations.

| Column | Type | Description |
|---|---|---|
| `id` | `uuid` | Primary key. |
| `user_id` | `uuid` | Foreign key to `auth.users`. |
| `name` | `text` | Outfit name (e.g., "Casual Friday"). |
| `items` | `jsonb` | Array of item objects (denormalized for convenience). |
| `created_at` | `timestamptz` | Creation timestamp. |

> [!NOTE]
> The `items` column stores a JSON array of item objects, not foreign keys. This is a design choice for faster reads and simpler queries, accepting the trade-off of potential data staleness.

---

### `calendar_entries`

Links outfits to specific dates for the Outfit Planner.

| Column | Type | Description |
|---|---|---|
| `id` | `uuid` | Primary key. |
| `user_id` | `uuid` | Foreign key to `auth.users`. |
| `outfit_id` | `uuid` | Foreign key to `outfits`. |
| `date` | `date` | The scheduled date. |
| `created_at` | `timestamptz` | Creation timestamp. |

---

## 🔐 Row Level Security (RLS)

All tables have RLS policies ensuring users can only access their own data:

```sql
-- Example policy for 'items' table
CREATE POLICY "Users can only see their own items"
ON items FOR SELECT
USING (auth.uid() = user_id);
```
