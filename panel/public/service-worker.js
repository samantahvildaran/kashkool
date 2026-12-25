self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "Hello!";
  const options = {
    body: data.body || "You have a notification",
    icon: "/icon.png",
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
