/*
  # Remove Unused Indexes

  ## Overview
  Removes database indexes that are not being used by application queries to improve write performance
  and reduce storage overhead.

  ## Analysis Summary
  After analyzing all application queries, the following indexes were identified as unused:

  ### Indexes Being Removed:
  1. **idx_returns_status** - The application displays status but never filters by it server-side
  2. **idx_expenses_category** - Category is used for display only, no server-side filtering
  3. **idx_admin_users_is_active** - Updates individual records but never queries by is_active
  4. **idx_admin_users_created_by** - The created_by field is not used in any queries

  ### Indexes Being Retained:
  All foreign key indexes on sales table (product_id, traffic_source_id, payment_method_id, 
  shop_name_id, order_status_id) are kept because they're used for JOINs in multiple components.
  Search indexes (buyer_name, no_resi) are kept because they're used for text search in returns.
  The idx_returns_sale_id is kept because it's used for JOINs.

  ## Benefits
  - Improved INSERT/UPDATE/DELETE performance
  - Reduced storage costs
  - Lower maintenance overhead
  - No impact on query performance (removed indexes were not used)

  ## Notes
  If future features require filtering by these fields, indexes can be added back as needed.
*/

-- Remove unused indexes
DROP INDEX IF EXISTS idx_returns_status;
DROP INDEX IF EXISTS idx_expenses_category;
DROP INDEX IF EXISTS idx_admin_users_is_active;
DROP INDEX IF EXISTS idx_admin_users_created_by;
