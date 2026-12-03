# Hyperion

Payments microfrontend, owned by the payments squad. Runs on port 4202.

Exposes `./routes` (`PAYMENT_ROUTES`), opened with `/payments/:bookingId`. Loads the booking from the bookings API and only allows paying pending bookings.

Run with `npm install` and `npm start`.