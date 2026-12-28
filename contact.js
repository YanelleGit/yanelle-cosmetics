document.getElementById("contact-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const data = new FormData(this);
  location.href = "mailto:Tmianelle@gmail.com?subject=" + encodeURIComponent("Yanelle Cosmetics: message from " + data.get("name")) + "&body=" + encodeURIComponent(data.get("message"));
});
