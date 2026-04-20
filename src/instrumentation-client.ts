import { initBotId } from "botid/client/core";

initBotId({
  protect: [{ path: "/api/bookings", method: "POST" }],
});
