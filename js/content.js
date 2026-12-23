/* Everything you'll want to edit later is in this file. */
window.REWIRE = {
  email: "nipunssaha@gmail.com",
  phone: "+91 9867712655",  // leave as "" to hide it
  linkedin: "https://www.linkedin.com/company/rewire-india7",
  instagram: "",            // full link, e.g. "https://instagram.com/yourpage"

  // The form sends through your EmailJS account.
  // These match the Gmail service and the "Contact Us" template in your dashboard.
  emailjs: { publicKey: "JVH849tM2PzpRPmb9", service: "service_qheq2db", template: "template_2nal40d" },

  stats: { kg: 250, kits: 500, volunteers: 20, raisedLakh: 3.5 },

  cities: [
    { name: "Mumbai",  lat: 19.076, lon: 72.878 },
    { name: "Delhi",   lat: 28.614, lon: 77.209 },
    { name: "Chennai", lat: 13.083, lon: 80.270 },
    { name: "Noida",   lat: 28.535, lon: 77.391 }
  ],

  // The sliding logos. To add one, put it in /images/partners and add a line.
  partners: [
    { name: "edYouth Learning Foundation", logo: "images/partners/edyouth.png" },
    { name: "Goonj", logo: "images/partners/goonj.png" },
    { name: "Aseema", logo: "images/partners/aseema.png" },
    { name: "Shikshantar", logo: "images/partners/shikshantar.png" },
    { name: "Bhumi", logo: "images/partners/bhumi.png" },
    { name: "Samskriya Foundation", logo: "images/partners/samskriya.png" },
    { name: "Light of Life Trust", logo: "images/partners/lightoflife.png" },
    { name: "Khushii", logo: "images/partners/khushii.png" },
    { name: "Angel Xpress Foundation", logo: "images/partners/angelxpress.png" },
    { name: "Ek Parivartan Foundation", logo: "images/partners/ekparivartan.png" }
  ],

  // To add a photo, put the file in /images and add a line here.
  gallery: [
    { src: "images/aseema-5.jpg", alt: "Three volunteers standing in front of a class, one of them explaining something with his hands", caption: "Starting a session" },
    { src: "images/aseema-4.jpg", alt: "A full classroom with volunteers working beside students at their desks", caption: "Working in small groups" },
    { src: "images/aseema-1.jpg", alt: "A volunteer leaning over a desk to go through a maths book with students", caption: "Going through a problem together" },
    { src: "images/aseema-3.jpg", alt: "A student and a volunteer working at a whiteboard while two other volunteers watch", caption: "Multiplication on the board" },
    { src: "images/aseema-2.jpg", alt: "Students writing in their notebooks while volunteers help", caption: "Practice time" },
  ],

  // Agastya said yes to this. Set approved to false to hide the section.
  testimonial: {
    approved: true,
    quote: "I loved working with Nipun. His passion is insane, and I loved teaching maths to the kids. They were so smart!",
    name: "Agastya Lodha",
    role: "ReWire volunteer",
    photo: "images/agastya-avatar.png"
  }
};
