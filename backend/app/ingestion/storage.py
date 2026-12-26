import hashlib
import math
import re
from pathlib import Path
from typing import Tuple


class StorageManager:
    """Manages file storage, path-traversal-safe filenames, and checksums in data/uploads/."""

    def __init__(self, upload_dir: str = None):
        if upload_dir:
            self.upload_dir = Path(upload_dir)
        else:
            root_dir = Path(__file__).resolve().parent.parent.parent.parent
            self.upload_dir = root_dir / "data" / "uploads"
        self.upload_dir.mkdir(parents=True, exist_ok=True)

    @staticmethod
    def sanitize_filename(original_filename: str) -> str:
        """Strip path components, traversal sequences, and unsafe characters from an uploaded filename."""
        raw_name = (original_filename or "document.pdf").replace("\x00", "")
        # Normalize Windows backslashes and POSIX forward slashes before extracting basename
        base_name = Path(raw_name.replace("\\", "/")).name
        safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", base_name).lstrip(".")
        # Remove any residual '..' runs
        while ".." in safe_name:
            safe_name = safe_name.replace("..", "_")
        if not safe_name or not safe_name.lower().endswith(".pdf"):
            stem = re.sub(r"\.+$", "", safe_name) or "document"
            if not stem.lower().endswith(".pdf"):
                safe_name = f"{stem}.pdf"
        return safe_name[:120]

    def save_upload_stream(
        self, file_content: bytes, original_filename: str
    ) -> Tuple[Path, str, str]:
        """Saves bytes to disk inside upload_dir, returning (saved_path, sha256_hash, formatted_size)."""
        sha256 = hashlib.sha256(file_content).hexdigest()
        sanitized_name = self.sanitize_filename(original_filename)
        stored_filename = f"{sha256[:10]}_{sanitized_name}"

        resolved_dir = self.upload_dir.resolve()
        target_path = (resolved_dir / stored_filename).resolve()
        if not target_path.is_relative_to(resolved_dir):
            raise ValueError("Resolved upload path escapes the designated upload directory.")

        with open(target_path, "wb") as f:
            f.write(file_content)

        size_bytes = len(file_content)
        size_formatted = self.format_file_size(size_bytes)
        return target_path, sha256, size_formatted

    @staticmethod
    def format_file_size(bytes_count: int) -> str:
        if bytes_count == 0:
            return "0 KB"
        k = 1024
        sizes = ["Bytes", "KB", "MB", "GB"]
        i = int(math.floor(math.log(bytes_count) / math.log(k)))
        if i >= len(sizes):
            i = len(sizes) - 1
        p = math.pow(k, i)
        s = round(bytes_count / p, 1)
        return f"{s} {sizes[i]}"


storage_manager = StorageManager()
