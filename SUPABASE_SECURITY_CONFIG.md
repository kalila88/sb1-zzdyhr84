# Supabase Security Configuration Guide

This document provides instructions for configuring security settings in your Supabase Dashboard that cannot be automated through migrations.

## Required Manual Configurations

### 1. Auth DB Connection Strategy

**Issue:** Your project's Auth server is currently configured to use a fixed number of connections (10). This means increasing instance size won't improve Auth server performance automatically.

**Solution:** Switch to percentage-based connection allocation.

**Steps:**
1. Open your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Settings** → **Database** → **Connection Pooling**
4. Change connection strategy from "Fixed Number" to **"Percentage-based"**
5. Set an appropriate percentage (recommended: 10-20%)
6. Click **Save** to apply changes

**Benefits:**
- Auth server can scale automatically with instance size
- Better resource utilization
- Improved performance under load

---

### 2. Leaked Password Protection

**Issue:** Password leak protection is currently disabled. This feature helps prevent users from using passwords that have been compromised in data breaches.

**Solution:** Enable HaveIBeenPwned.org integration.

**Steps:**
1. Open your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication** → **Policies** (or check under **Settings** → **Authentication**)
4. Look for **"Leaked Password Protection"** or **"HaveIBeenPwned Integration"**
5. **Enable** the feature
6. Save your changes

**Benefits:**
- Prevents use of compromised passwords
- Enhanced account security
- Compliance with security best practices
- No performance impact on users with strong passwords

---

## Index Optimization

The database indexes have been optimized automatically through migrations. The following changes were made:

**Added Indexes:**
- `idx_admin_users_created_by` - Required for the foreign key constraint on admin_users.created_by

**Removed Unused Indexes:**
- `idx_returns_status` - Not used in any queries
- `idx_expenses_category` - Not used in any queries
- `idx_admin_users_is_active` - Not used in any queries
- `idx_sales_buyer_name` - Cannot be used effectively with ILIKE wildcard searches
- `idx_sales_no_resi` - Cannot be used effectively with ILIKE wildcard searches

**Retained Critical Foreign Key Indexes:**
All foreign key indexes are retained even if showing as "unused" in monitoring:
- `idx_sales_product_id`
- `idx_sales_traffic_source_id`
- `idx_sales_payment_method_id`
- `idx_sales_shop_name_id`
- `idx_sales_order_status_id`
- `idx_returns_sale_id`

### Why Keep "Unused" Foreign Key Indexes?

These indexes may appear unused in Supabase monitoring for several reasons:

1. **Small Tables:** With only a few rows, PostgreSQL optimally uses sequential scans instead of indexes (this is faster and correct behavior)
2. **Future Scaling:** As tables grow to thousands of rows, these indexes become critical. Adding them later can take hours and cause downtime
3. **JOIN Operations:** Even when not showing in stats, the query planner uses these for JOIN operations
4. **Foreign Key Maintenance:** Indexes prevent locking issues when parent records are updated or deleted

These optimizations improve write performance while maintaining readiness for production scale.

---

## Verification

After completing the manual configurations:

1. **Connection Strategy:** Check that Auth performance scales with your database instance
2. **Password Protection:** Try signing up with a known compromised password (e.g., "password123") - it should be rejected
3. **Indexes:** Run your application normally - all queries should perform well

---

## Support

If you encounter any issues:
- Supabase Documentation: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
- GitHub Issues: https://github.com/supabase/supabase/issues
