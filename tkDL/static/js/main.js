document.addEventListener("DOMContentLoaded", () => {
  const previewBtn = document.getElementById("preview-btn");
  const previewArea = document.getElementById("preview-area");

  previewBtn.addEventListener("click", async () => {
    const url = document.getElementById("video-url").value.trim();
    if (!url) {
      alert("Please enter a video URL.");
      return;
    }

    previewArea.innerHTML = "<p>Loading preview...</p>";

    try {
      const res = await fetch("/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (data.error) {
        // ✅ Show error from backend (Facebook etc.)
        previewArea.innerHTML = `<p style="color:red; font-weight:bold;">${data.error}</p>`;
        return;
      }

      // ✅ Access info object from backend
      const info = data.info;

      previewArea.innerHTML = `
        <h3>${info.title || "Untitled Video"}</h3>
        ${info.thumbnail ? `<img src="${info.thumbnail}" alt="Thumbnail" style="max-width:300px;">` : ""}
        <p><strong>Uploader:</strong> ${info.uploader || "Unknown"}</p>
        <p><strong>Duration:</strong> ${info.duration || "N/A"} seconds</p>
        <br>
        <button id="download-btn">Download Video</button>
      `;

      // ✅ Add download logic
      document.getElementById("download-btn").addEventListener("click", async () => {
        const downloadRes = await fetch("/download", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        const downloadData = await downloadRes.json();

        if (downloadData.error) {
          alert("Error: " + downloadData.error);
        } else if (downloadData.file) {
          // ✅ Prefer backend-provided title, fallback to preview info
          let rawTitle = downloadData.title || info.title || "video";

          // ✅ Sanitize invalid filename characters
          let filename = rawTitle.replace(/[\\\/:*?"<>|]+/g, "_") + ".mp4";

          const a = document.createElement("a");
          a.href = downloadData.file;
          a.download = filename; // force filename
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        } else {
          alert("Error: No file returned from server.");
        }
      });

    } catch (err) {
      previewArea.innerHTML = `<p style="color:red;">Error: ${err.message || err}</p>`;
    }
  });
});
