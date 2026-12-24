// Yongi Technologies: the projects shown on the website, in order.
// To add one: copy a whole { ... } block, change the words, put the
// screenshots in the images folder, and save. Nothing else needs editing.
//
//   id       short name for links, letters and hyphens only
//   layout   "desktop" for a website, "phone" for a mobile app
//   field    background colour of the section (use the client's own colour)
//   ink      text colour on that background
//   word     (optional) the word the truck builds under the project:
//            letters, numbers and spaces, ten or fewer
//   shots    one or two pictures, each with a description for screen readers
const PROJECTS = [
  {
    id: "clinette",
    name: "Clinette Shipping & Logistics",
    short: "Clinette Shipping",
    summary: "Clinette moves air and sea cargo from China to Ghana. Their website lets customers book a shipment and follow it without having to call the office.",
    does: [
      "Tracks a shipment from its number, right on the home page",
      "Takes shipment requests online, for sea or air freight",
      "Gives customers their own sign-in",
      "Gives phone lines and map directions for the Accra and Kumasi warehouses"
    ],
    url: "https://clinetteshipping.com",
    link: "Visit clinetteshipping.com",
    word: "Shipped",
    layout: "desktop",
    field: "#f97a16",
    ink: "#0d1c45",
    shots: [
      { src: "images/clinette-home.jpg", alt: "Clinette home page: a container ship at sea, with a box below to track a shipment" },
      { src: "images/clinette-request.jpg", alt: "The shipment request form, with a choice of sea or air freight" }
    ]
  },
  {
    id: "star-experience",
    name: "The Star Experience",
    short: "The Star Experience",
    summary: "An ordering app for Kwesi Dain’s live night at The Republic Bar & Grill in Osu, Accra. Guests open it on their phone, order to their table and pay with MoMo.",
    does: [
      "Puts 70 dishes and drinks in one searchable menu",
      "Keeps a running total while guests add to their order",
      "Takes mobile money from the same phone",
      "Has a separate staff login"
    ],
    url: "https://starex.edonkor.dev",
    link: "Open the ordering app",
    word: "Served",
    layout: "phone",
    field: "#0c0b09",
    ink: "#f6f1e7",
    accent: "#fbd914",
    shots: [
      { src: "images/star-menu.jpg", alt: "The food menu, with photos, prices in cedis and add buttons" },
      { src: "images/star-order.jpg", alt: "Jollof rice added to an order, with a View order bar showing GH₵70" }
    ]
  }
];
