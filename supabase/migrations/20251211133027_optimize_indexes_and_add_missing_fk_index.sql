/*
  # Optimize Database Indexes and Add Missing Foreign Key Index

  ## Overview
  This migration addresses index optimization by:
  1. Adding a missing index for the admin_users.created_by foreign key
  2. Removing text search indexes that cannot be used effectively
  3. Documenting why foreign key indexes are retained

  ## Changes

  ### 1. Add Missing Foreign Key Index
  **Index:** `idx_admin_users_created_by`
  - **Purpose:** Index for the `admin_users_created_by_fkey` foreign key constraint
  - **Reason:** Foreign keys should always have indexes to:
    - Prevent locking issues on DELETE/UPDATE of parent records
    - Improve JOIN performance
    - Enable efficient cascade operations

  ### 2. Remove Ineffective Text Search Indexes
  **Indexes Removed:**
  - `idx_sales_buyer_name`
  - `idx_sales_no_resi`

  **Reason for Removal:**
  These indexes cannot be used effectively because the application uses ILIKE searches
  with leading wildcards (e.g., `buyer_name.ilike.%search%`). B-tree indexes cannot
  optimize searches with leading wildcards. For full-text search, you would need:
  - pg_trgm extension with GIN indexes
  - Full-text search with tsvector
  - Elasticsearch or similar external search solution

  Since these indexes provide no benefit but add overhead to INSERT/UPDATE operations,
  they are being removed.

  ### 3. Foreign Key Indexes Status (KEPT)
  The following indexes may show as "unused" in monitoring but are CRITICAL for production:

  **Sales Table Foreign Key Indexes:**
  - `idx_sales_product_id` - For JOINs with products table
  - `idx_sales_traffic_source_id` - For JOINs with traffic_sources table
  - `idx_sales_payment_method_id` - For JOINs with payment_methods table
  - `idx_sales_shop_name_id` - For JOINs with shop_names table
  - `idx_sales_order_status_id` - For JOINs with order_statuses table

  **Returns Table Foreign Key Indexes:**
  - `idx_returns_sale_id` - For JOINs with sales table

  **Why Keep "Unused" Foreign Key Indexes?**
  1. **Small Table Optimization:** With only a few rows, Postgres uses sequential scans
     (faster than index scans for small tables). This is normal and efficient.
  2. **Future Scaling:** As tables grow, these indexes become essential. Adding them
     later on large tables can take hours and cause performance issues.
  3. **JOIN Performance:** Even if not showing in stats, these indexes are used by
     the query planner for JOIN operations.
  4. **Foreign Key Maintenance:** Indexes on FK columns prevent locking issues during
     parent table modifications.

  ## Performance Impact
  - **Write Performance:** Slightly improved by removing unused text search indexes
  - **Read Performance:** No impact (removed indexes weren't being used anyway)
  - **Storage:** Reduced by removing ineffective indexes
  - **Future Scaling:** Maintained by keeping all foreign key indexes

  ## Notes
  - For better text search, consider implementing pg_trgm or full-text search
  - Foreign key indexes will show usage as tables grow and queries increase
  - This configuration is optimized for both current performance and future scale
*/

-- Add missing foreign key index for admin_users.created_by
CREATE INDEX IF NOT EXISTS idx_admin_users_created_by ON admin_users(created_by);

-- Remove text search indexes that cannot be used effectively with ILIKE
DROP INDEX IF EXISTS idx_sales_buyer_name;
DROP INDEX IF EXISTS idx_sales_no_resi;
