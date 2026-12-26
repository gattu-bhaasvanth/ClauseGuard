import logging
import warnings

# Suppress noisy upstream LibreSSL and SwigPy C-extension warnings cleanly
warnings.filterwarnings("ignore", category=DeprecationWarning, message=r".*SwigPy.*")
warnings.filterwarnings("ignore", category=DeprecationWarning, message=r".*swigvarlink.*")
warnings.filterwarnings("ignore", category=DeprecationWarning, message=r".*has no __module__ attribute.*")
try:
    from urllib3.exceptions import NotOpenSSLWarning
    warnings.filterwarnings("ignore", category=NotOpenSSLWarning)
except ImportError:
    pass

from contextlib import asynccontextmanager
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.config import settings
from app.database import init_db, AsyncSessionLocal
from app.services.seed_service import seed_demo_data
from app.api.router import api_router

logger = logging.getLogger("clauseguard")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database schema exists and seed demo bundles
    await init_db()
    async with AsyncSessionLocal() as session:
        await seed_demo_data(session)
    yield
    # Shutdown logic if needed


app = FastAPI(
    title=settings.APP_NAME,
    description="ClauseGuard: AI-Powered Real-Estate Transaction Intelligence Platform API",
    version="1.0.0-phase11",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        return response


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected internal server error occurred."},
    )


# Security headers middleware
app.add_middleware(SecurityHeadersMiddleware)

# Restrict CORS strictly to configured frontend origins with explicit methods/headers
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"],
)

# Mount API v1 router
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/")
async def root():
    return {
        "app": settings.APP_NAME,
        "message": "ClauseGuard Real-Estate Transaction Intelligence API",
        "documentation": "/docs",
        "health": f"{settings.API_V1_PREFIX}/health",
        "transactions": f"{settings.API_V1_PREFIX}/transactions",
    }
