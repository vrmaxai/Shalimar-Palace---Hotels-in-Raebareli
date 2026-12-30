/* =====================================================================
   ROOT LAYOUT — Shalimar Palace (Civil Lines, Raebareli, Uttar Pradesh)
   AC Rooms · North Indian Restaurant · Banquet Hall · Open 24 Hours
   ===================================================================== */

export const metadata = {
  title: "Shalimar Palace, Raebareli | AI Review Generator",
  description:
    "Share your experience with Shalimar Palace right in front of Raebareli Club, Civil Lines, Raebareli, Uttar Pradesh 229001 — clean Deluxe & Premium AC rooms, family & business stays, tasty North Indian veg & non-veg food, room service, spacious banquet hall, weddings & events, conference room, free CCTV parking and 24x7 reception.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f3ec",
        }}
      >
        {children}
      </body>
    </html>
  );
}
