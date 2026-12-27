export const REVIEW_SUMMARY = {
  // Copied from the Google listing on December 27, 2026.
  rating: 4.9,
  count: 56,
  label: "Excellent",
  href: "https://www.google.com/maps/search/?api=1&query=Pfeifer+Building+Company+1415+Senoia+Road+Tyrone+GA",
};

/** Quotes copied from Google, each with the stars the reviewer gave. */
const ALL_REVIEWS = [
  {
    name: "Curtiss Siegel",
    date: "June 4, 2026",
    stars: 5,
    quote:
      "Built a new laundry room on the second floor and turned our old laundry room into a walk-in pantry / mudroom. Brian and his crew were absolutely top notch! They showed up on time, every time. Communication was spot on...we never waited longer than five minutes for a response to any of our messages, which is rare of any contractor these days. Brian kept us in the loop from the start of the project until the end. The price was fair and we highly recommend them for your next project!",
  },
  {
    name: "Ruth Connelly",
    date: "May 29, 2026",
    stars: 5,
    quote:
      "I reached out to Pfeifer for an estimate on an expansion of my concrete patio and fire pit. Brian came out, not once but 3 times, to help me visualize the end result before I signed a contract. As a woman and widow, Brian was patient with all my questions. I was brought in on discussions when hiccups arose, such as unknown sprinkler piping. At no time was I ever made to feel left out of the process. I highly recommend Pfeifer to anyone looking to upgrade their home exterior.",
  },
  {
    name: "Jim Pate",
    date: "May 27, 2026",
    stars: 5,
    quote:
      "Brian with Pfeifer construction did a great job on fixing our front porch that was sagging. Very easy to work with, easy to stay in contact with and would recommend for any construction project.",
  },
  {
    name: "Dale Phenicie",
    date: "April 23, 2026",
    stars: 5,
    quote:
      "Pfeiffer Building has been my \"go to\" contractors for three decades. On big or small projects, their work is first rate. Prompt, fairly priced, thorough, and warranty backed. I highly recommend them.",
  },
  {
    name: "Thomas Boyle",
    date: "April 7, 2026",
    stars: 5,
    quote:
      "Got four quotes for the deck, ultimately picked who I was most comfortable with. Brian and Brooks and their team did a fantastic job on the deck. Very professional and would most certainly use them again. There can be a lot of shady characters who will promise you the world but these guys do what they say.",
  },
  {
    name: "Mark Laurer",
    date: "March 31, 2026",
    stars: 5,
    quote:
      "We highly recommend this team of seasoned professionals. They were excellent to work with from start to finish. Our project included expanding our family room, sunroom, and kitchen. The crew enlarged the foundation, safely removed existing walls, and installed structural beams to support a new open-concept layout. Their comprehensive expertise made the entire process smooth and efficient—they truly do it all.",
  },
  {
    name: "Laura Benefield",
    date: "March 30, 2026",
    stars: 5,
    quote:
      "Pfeifer was a breeze to work with! They were on time and were great communicators. Their workers were top notch. We love our new basement!",
  },
  {
    name: "Daniel Raubenheimer",
    date: "March 12, 2026",
    stars: 5,
    quote:
      "These guys are AMAZING! Am so happy I found them for my project — the kitchen shaped up great and Brooks and team were responsive, reliable and worked with utmost integrity.",
  },
  {
    name: "Cuauhtemoc Nunez",
    date: "February 18, 2026",
    stars: 5,
    quote:
      "Brian and the team were great to work with. After an unfortunate accident we had to get our garage repaired. Reasonably priced and work was completed at record time. Great quality work was done and I would use them again for any future projects I may have.",
  },
] as const;

/** Only reviews of four stars or better are ever shown on the site. */
export const REVIEWS = ALL_REVIEWS.filter((review) => review.stars >= 4);
