import os 
from flask import Flask, request, jsonify, render_template
#from config import config_modes
from extractors import tiktok, youtube, instagram, twitter, facebook

# Select mode from environment (default: development)
env = os.environ.get("FLASK_ENV", "development")
#ConfigClass = config_modes.get(env, config_modes["development"])

app = Flask(__name__)
#app.config.from_object(ConfigClass)


@app.route("/keepsocial")
def keepsocial():
    """Serve homepage."""
    return render_template("keepsocial.html")


@app.route("/preview", methods=["POST"])
def preview():
    """Preview video info before downloading."""
    data = request.get_json()
    if not data or "url" not in data:
        return jsonify({"error": "Missing URL"}), 400

    url = data["url"]

    try:
        # Choose extractor based on platform
        if "tiktok.com" in url:
            info = tiktok.get_info(url)
        elif "youtube.com" in url or "youtu.be" in url:
            info = youtube.get_info(url)
        elif "instagram.com" in url:
            info = instagram.get_info(url)
        elif "twitter.com" in url or "x.com" in url:
            info = twitter.get_info(url)
        elif "facebook.com" in url:
            info = facebook.get_info(url)
            # ✅ Handle extractor returning error dict
            if isinstance(info, dict) and "error" in info:
                return jsonify(info), 400
        else:
            return jsonify({"error": "Unsupported platform"}), 400

        if not info:
            return jsonify({"error": "Could not fetch video info"}), 500

        return jsonify({"success": True, "info": info})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/download", methods=["POST"])
def download():
    """Download video after preview."""
    data = request.get_json()
    if not data or "url" not in data:
        return jsonify({"error": "Missing URL"}), 400

    url = data["url"]

    try:
        # Choose extractor based on platform
        if "tiktok.com" in url:
            info = tiktok.get_info(url)
            file_path = tiktok.download(url)
        elif "youtube.com" in url or "youtu.be" in url:
            info = youtube.get_info(url)
            file_path = youtube.download(url)
        elif "instagram.com" in url:
            info = instagram.get_info(url)
            file_path = instagram.download(url)
        elif "twitter.com" in url or "x.com" in url:
            info = twitter.get_info(url)
            file_path = twitter.download(url)
        elif "facebook.com" in url:
            info = facebook.get_info(url)
            # ✅ Handle extractor returning error dict
            if isinstance(info, dict) and "error" in info:
                return jsonify(info), 400
            file_path = facebook.download(url)
        else:
            return jsonify({"error": "Unsupported platform"}), 400

        if not file_path or not os.path.exists(file_path):
            return jsonify({"error": "Download failed"}), 500

        # ✅ Return file path + title
        return jsonify({
            "success": True,
            "file": f"/static/downloads/{os.path.basename(file_path)}",
            "title": info.get("title", "video")
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=app.config["DEBUG"])
