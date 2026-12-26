from fastapi import APIRouter
from app.api.v1.health import router as health_router
from app.api.v1.transactions import router as transactions_router
from app.api.v1.documents import router as documents_router, global_documents_router
from app.api.v1.rag import router as rag_router
from app.api.v1.intelligence import router as intelligence_router
from app.api.v1.copilot import router as copilot_router

api_router = APIRouter()

api_router.include_router(health_router)
api_router.include_router(transactions_router)
api_router.include_router(documents_router)
api_router.include_router(global_documents_router)
api_router.include_router(rag_router)
api_router.include_router(intelligence_router)
api_router.include_router(copilot_router)
