# Database Setup Guide

## Issue: Authentication Failed

If you're getting an authentication error, follow these steps:

## Step 1: Check MySQL is Running

Make sure MySQL service is running on your system.

**Windows:**
```powershell
# Check MySQL service status
Get-Service -Name MySQL*

# Or check if MySQL is running
netstat -an | findstr 3306
```

## Step 2: Find Your MySQL Credentials

You need to know:
- MySQL username (usually `root`)
- MySQL password (the password you set during MySQL installation)
- MySQL port (usually `3306`)

**If you forgot your MySQL root password:**
- Check if you have it saved somewhere
- Or reset it using MySQL's password reset procedure

## Step 3: Create the Database

1. Open MySQL Command Line or MySQL Workbench
2. Login with your credentials:
   ```sql
   mysql -u root -p
   ```
3. Create the database:
   ```sql
   CREATE DATABASE travelport_db;
   ```
4. Verify it was created:
   ```sql
   SHOW DATABASES;
   ```

## Step 4: Update .env File

Edit `backend/.env` file and update the `DATABASE_URL`:

```env
DATABASE_URL="mysql://YOUR_USERNAME:YOUR_PASSWORD@localhost:3306/travelport_db"
```

**Examples:**
- If your MySQL username is `root` and password is `mypassword123`:
  ```env
  DATABASE_URL="mysql://root:mypassword123@localhost:3306/travelport_db"
  ```

- If your MySQL has no password (not recommended):
  ```env
  DATABASE_URL="mysql://root@localhost:3306/travelport_db"
  ```

- If MySQL is on a different port (e.g., 3307):
  ```env
  DATABASE_URL="mysql://root:password@localhost:3307/travelport_db"
  ```

## Step 5: Test Connection

After updating `.env`, test the connection:

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

If migrations succeed, your connection is working!

## Step 6: Seed the Database

Once connection is working:

```bash
npm run prisma:seed
```

## Common Issues

### Issue: "Access denied for user"
- **Solution:** Check username and password in `.env` file

### Issue: "Unknown database"
- **Solution:** Create the database first (Step 3)

### Issue: "Can't connect to MySQL server"
- **Solution:** 
  - Make sure MySQL service is running
  - Check if MySQL is on a different port
  - Verify MySQL is installed correctly

### Issue: "Connection refused"
- **Solution:** 
  - Check if MySQL is running: `Get-Service MySQL*`
  - Verify port 3306 is not blocked by firewall

## Quick Test

Test your MySQL connection directly:

```bash
mysql -u root -p -e "SHOW DATABASES;"
```

If this works, use the same credentials in your `.env` file.

