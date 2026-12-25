(function () {
  var downloadBtn = document.getElementById("download-btn");
  var downloadLabel = document.getElementById("download-label");
  var statusEl = document.getElementById("apk-status");
  var sizeEl = document.getElementById("apk-size");
  var shareBtn = document.getElementById("share-btn");

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    var mb = bytes / (1024 * 1024);
    return mb.toFixed(1) + " MB";
  }

  function setStatus(text, tone) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = "status-note" + (tone ? " " + tone : "");
  }

  if (downloadBtn && window.fetch) {
    var apkUrl = downloadBtn.getAttribute("href");
    fetch(apkUrl, { method: "HEAD" })
      .then(function (res) {
        if (res.ok) {
          var len = parseInt(res.headers.get("content-length") || "0", 10);
          var formatted = formatBytes(len);
          if (formatted && sizeEl) {
            sizeEl.textContent = formatted;
          }
          setStatus(
            "Ready to download (" + (formatted || "Android APK") + ") • Android 7.0 or newer",
            "ok"
          );
        } else {
          markApkPending();
        }
      })
      .catch(function () {
        // Local file:// previews or strict CORS may block HEAD; keep download link active.
      });
  }

  function markApkPending() {
    if (downloadBtn) {
      downloadBtn.classList.add("is-missing");
      downloadBtn.addEventListener("click", function (ev) {
        ev.preventDefault();
        setStatus(
          "Upload your exported APK to web/downloads/crown-of-glory-schools.apk before deploying.",
          "warn"
        );
      });
    }
    if (downloadLabel) {
      downloadLabel.textContent = "APK Upload Pending";
    }
    setStatus(
      "Place crown-of-glory-schools.apk inside web/downloads/ and redeploy Firebase Hosting.",
      "warn"
    );
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var shareUrl = window.location.href;
      if (navigator.share) {
        navigator
          .share({
            title: "Crown of Glory Schools App",
            text: "Download the official Crown of Glory Schools Android app from Chrome.",
            url: shareUrl
          })
          .catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(function () {
            setStatus("Download link copied — paste it into WhatsApp or SMS to share.", "ok");
          })
          .catch(function () {
            setStatus("Copy this page address from your Chrome bar to share it.", "");
          });
      } else {
        setStatus("Copy this page address from your Chrome bar to share it.", "");
      }
    });
  }
})();
