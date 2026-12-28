export const STUDIO_INFO = {
  name: "Tinta Tattoo Studio",
  street: "Trubarjeva cesta 28",
  city: "1000 Ljubljana",
  country: "Slovenia",
  locality: "Ljubljana",
  postalCode: "1000",
  countryCode: "SI",
  email: "tattoostudio.tinta@gmail.com",
  hours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "10:00",
    closes: "18:00"
  },
  coordinates: {
    lat: 46.05235671111265,
    lng: 14.509266617349384
  },
  mapsLinks: {
    google: "https://maps.app.goo.gl/DrYKgSoGUZFJF1Fa6",
    apple: "https://maps.apple/p/tThtyHgn6PL.ML"
  },
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61554577949770",
    instagram: "https://instagram.com/tinta_tattoostudio"
  }
};

export const NAV_LINKS = [
  { href: "/", labelKey: "nav.home" },
  { href: "/instructions", labelKey: "nav.instructions" },
  { href: "/care", labelKey: "nav.care" },
  { href: "/pricing", labelKey: "nav.pricing" },
  { href: "/faq", labelKey: "nav.faq" }
] as const;
