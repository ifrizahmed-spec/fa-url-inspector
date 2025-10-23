from flask import Flask, render_template, request, jsonify
import requests, socket, time
from urllib.parse import urlparse

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html", title="FA URL Inspector")

@app.route("/api/scan", methods=["POST"])
def scan():
    import time, requests, socket
    from urllib.parse import urlparse

    start = time.time()  # لحساب مدة الفحص

    data = request.get_json(force=True) or {}
    url = (data.get("url") or "").strip()

    if not url or not (url.startswith("http://") or url.startswith("https://")):
        return jsonify({"error": "invalid_url", "level": "bad"}), 400

    try:
        parsed = urlparse(url)
        hostname = parsed.hostname
        ip = socket.gethostbyname(hostname) if hostname else None

        r = requests.get(url, timeout=6, allow_redirects=True)

        is_https = parsed.scheme.lower() == "https"
        level = "ok" if is_https and r.status_code < 400 else ("warn" if r.status_code < 400 else "bad")

        # 🔍 جلب معلومات الموقع الجغرافي
        location = "—"
        if ip:
            geo = requests.get(f"http://ip-api.com/json/{ip}?fields=status,country,city", timeout=5).json()
            if geo.get("status") == "success":
                country = geo.get("country", "غير معروف")
                city = geo.get("city", "غير معروف")
                location = f"{country} – {city}"

        duration = round(time.time() - start, 2)  # المدة بالثواني

        return jsonify({
            "protocol": parsed.scheme.upper(),
            "ssl": is_https,
            "status": r.status_code,
            "ip": ip,
            "location": location,
            "duration": duration,
            "level": level
        })

    except Exception as e:
        print("❌ Error:", e)
        return jsonify({"error": "scan_failed", "level": "bad"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
