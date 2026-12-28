import time
import threading
from collections import defaultdict, deque
from typing import Deque, Dict, Optional
from fastapi import HTTPException, Request, status

from app.config import settings


class InMemoryRateLimiter:
    """Thread-safe sliding-window in-memory rate limiter keyed by client IP and bucket."""

    def __init__(self) -> None:
        self._buckets: Dict[str, Deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()

    def check(self, key: str, max_requests: int, window_seconds: int) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            q = self._buckets[key]
            while q and q[0] <= cutoff:
                q.popleft()
            if len(q) >= max_requests:
                retry_after = max(1, int(window_seconds - (now - q[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Rate limit exceeded. Please wait before retrying.",
                    headers={"Retry-After": str(retry_after)},
                )
            q.append(now)


rate_limiter = InMemoryRateLimiter()


def rate_limit_dependency(
    scope: str,
    max_requests: Optional[int] = None,
    window_seconds: Optional[int] = None,
):
    """FastAPI dependency enforcing lightweight sliding-window rate limits on heavy endpoints."""

    async def _limiter(request: Request) -> None:
        if not settings.RATE_LIMIT_ENABLED:
            return
        client_host = request.client.host if request.client else "unknown"
        limit = max_requests if max_requests is not None else settings.RATE_LIMIT_MAX_REQUESTS
        window = window_seconds if window_seconds is not None else settings.RATE_LIMIT_WINDOW_SECONDS
        rate_limiter.check(f"{scope}:{client_host}", limit, window)

    return _limiter
