const urlInput = document.getElementById("url");
    const previewDiv = document.getElementById("preview");
    const previewSpinner = document.getElementById("preview-spinner");
    const thumb = document.getElementById("thumb");
    const video = document.getElementById("video");
    const downloadBtn = document.getElementById("downloadBtn");



    // Run on page load
    document.addEventListener("DOMContentLoaded", () => {
      const savedTheme = localStorage.getItem("theme") || "light"; // default light
      document.documentElement.setAttribute("data-theme", savedTheme);

      // Set correct icon
      const themeToggle = document.getElementById("theme-toggle");
      themeToggle.setAttribute("data-lucide", savedTheme === "dark" ? "sun" : "moon");
      lucide.createIcons();
    });

    function toggleTheme() {
      const htmlEl = document.documentElement;
      const current = htmlEl.getAttribute("data-theme");
      const newTheme = current === "dark" ? "light" : "dark";

      htmlEl.setAttribute("data-theme", newTheme);
      localStorage.setItem("theme", newTheme); // save choice

      // Update icon
      const themeToggle = document.getElementById("theme-toggle");
      themeToggle.setAttribute("data-lucide", newTheme === "dark" ? "sun" : "moon");

      // Re-render Lucide icons
      lucide.createIcons();
    }


    async function fetchPreview(url) {
      previewDiv.style.display = "block";
      previewSpinner.style.display = "inline-block";
      thumb.style.display = "none";
      video.style.display = "none";
      try {
        const res = await fetch("/preview", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({url})
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        thumb.src = data.thumb_url;
        thumb.style.display = "block";
        video.src = data.video_url;
        video.style.display = "none";
      } catch (e) {
        alert("Could not load preview.");
      } finally {
        previewSpinner.style.display = "none";
      }
    }

    urlInput.addEventListener("input", () => {
      const url = urlInput.value.trim();
      if (url) {
        setTimeout(() => fetchPreview(url), 1000);
      }
    });

    downloadBtn.addEventListener("click", async () => {
      const url = urlInput.value.trim();
      if (!url) return;
      downloadBtn.disabled = true;
      const oldText = downloadBtn.textContent;
      downloadBtn.innerHTML = '<div class="spinner"></div>';
      try {
        const res = await fetch("/download", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({url})
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        const a = document.createElement("a");
        a.href = data.download_url;
        a.download = "";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (e) {
        alert("Download failed.");
      } finally {
        downloadBtn.disabled = false;
        downloadBtn.textContent = oldText;
      }
    });


    function toggleFAQ() {
        const moreFaq = document.getElementById("more-faq");
        const btn = document.querySelector(".read-more");

        if (moreFaq.classList.contains("show")) {
            moreFaq.classList.remove("show");
            btn.textContent = "Read More";
        } else {
            moreFaq.classList.add("show");
            btn.textContent = "Read Less";
        }
    }



    lucide.createIcons(); // renders icons

    // Mobile nav toggle
    function toggleNav() {
    const navLinks = document.getElementById("nav-links");
    navLinks.classList.toggle("show");
    }

    // Auto year in footer
    document.getElementById("year").textContent = new Date().getFullYear();
