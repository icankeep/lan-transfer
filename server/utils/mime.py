import mimetypes

IMAGE_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml", "image/bmp"}
PDF_TYPE = "application/pdf"
TEXT_TYPES = {"text/plain", "text/csv", "text/html", "application/json", "application/xml"}


def get_mime(filename: str) -> str:
    mime, _ = mimetypes.guess_type(filename)
    return mime or "application/octet-stream"


def is_image(mime: str) -> bool:
    return mime in IMAGE_TYPES


def is_pdf(mime: str) -> bool:
    return mime == PDF_TYPE


def is_previewable(mime: str) -> bool:
    return is_image(mime) or is_pdf(mime)


def file_icon(mime: str) -> str:
    if is_image(mime):
        return "🖼️"
    if is_pdf(mime):
        return "📄"
    if mime.startswith("video/"):
        return "🎬"
    if mime.startswith("audio/"):
        return "🎵"
    if mime.startswith("text/") or mime in TEXT_TYPES:
        return "📝"
    if "zip" in mime or "compressed" in mime or "tar" in mime:
        return "🗜️"
    return "📁"
