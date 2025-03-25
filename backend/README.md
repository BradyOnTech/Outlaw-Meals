# Outlaw Meal Prep Backend

This is the Django backend for the Outlaw Meal Prep service.

## Environment Setup

1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Update the values in `.env` with your actual configuration

4. Run migrations:
   ```bash
   python manage.py migrate
   ```

5. Create a superuser:
   ```bash
   python manage.py createsuperuser
   ```

6. Run the development server:
   ```bash
   python manage.py runserver
   ```

## Environment Variables

The application uses environment variables for configuration. These should be set in a `.env` file in the root directory. See `.env.example` for the required variables.

Key environment variables include:
- `SECRET_KEY`: Django secret key
- `DEBUG`: Set to True for development, False for production
- `ALLOWED_HOSTS`: Comma-separated list of allowed hosts
- `DATABASE_URL`: Database connection string (or individual DB_* settings)
- Email settings for SendGrid
- Stripe API keys
- AWS S3 settings (optional)

## Adding python-dotenv

To use the `.env` file, you need to install python-dotenv:

```bash
pip install python-dotenv
```

Then update `requirements.txt`:

```bash
pip freeze > requirements.txt
```
