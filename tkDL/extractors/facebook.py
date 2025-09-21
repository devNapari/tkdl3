
import os
import yt_dlp
from config import Config


def get_info(url):
    """Fetch video metadata without downloading."""
    ydl_opts = {
        "quiet": True,
        "skip_download": True,
        "no_warnings": True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
        return {
            "title": info.get("title"),
            "thumbnail": info.get("thumbnail"),
            "duration": info.get("duration"),
            "uploader": info.get("uploader"),
            "url": url
        }


def download(url):
    """Download video and return file path."""
    os.makedirs(Config.DOWNLOAD_DIR, exist_ok=True)

    ydl_opts = {
        "outtmpl": os.path.join(Config.DOWNLOAD_DIR, "%(title).100s.%(ext)s"),
        "quiet": True,
        "noplaylist": True,
        "format": "mp4/bestaudio/best",
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)
        file_path = ydl.prepare_filename(info)
        return file_path
