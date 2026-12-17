import type { InquiryRecord } from "./store";

/**
 * Sample inquiries for demo mode: what the admin shows until real inquiries exist.
 * Dates are days from today and received times are hours ago, so the demo never goes stale.
 * All people are made up (example.com emails, 0917 100 xxxx numbers).
 */
type Sample = Omit<InquiryRecord, "id" | "date" | "altDate" | "createdAt" | "updatedAt"> & {
  id: string;
  date: number;
  altDate: number | null;
  receivedHoursAgo: number;
};

const samples: Sample[] = [
  {id: "demo-01",name: "Jose Mercado",phone: "+639171220557",email: "jose.mercado@example.com",eventType: "Intimate celebration",date: 12,altDate: 34,guests: 40,budget: "Below ₱100k",contactVia: "Call",packageId: "intimate",message: "",status: "new",notes: "",receivedHoursAgo: 2},
  {id: "demo-02",name: "Maria Santos",phone: "+639171000000",email: "maria.santos@example.com",eventType: "Wedding",date: 23,altDate: 34,guests: 180,budget: "₱200k – ₱350k",contactVia: "Messenger",packageId: "classic",message: "Garden ceremony at 3pm then dinner. Can we do a food tasting in January?",status: "new",notes: "",receivedHoursAgo: 4},
  {id: "demo-03",name: "Paolo Reyes",phone: "+639171073519",email: "paolo.reyes@example.com",eventType: "Corporate / Team event",date: 41,altDate: null,guests: 120,budget: "₱100k – ₱200k",contactVia: "Email",packageId: "grand",message: "Year-start planning day for our team, with lunch and a short program.",status: "new",notes: "",receivedHoursAgo: 29},
  {id: "demo-04",name: "Andrea Villanueva",phone: "+639171147038",email: "andrea.villanueva@example.com",eventType: "Debut / Birthday",date: 66,altDate: null,guests: 150,budget: "₱100k – ₱200k",contactVia: "Viber",packageId: "classic",message: "18th birthday with 18 roses. Mom is asking about the program flow.",status: "new",notes: "",receivedHoursAgo: 51},
  {id: "demo-05",name: "Rafael Cruz",phone: "+639171367595",email: "rafael.cruz@example.com",eventType: "Corporate / Team event",date: 30,altDate: null,guests: 80,budget: "₱100k – ₱200k",contactVia: "Email",packageId: "classic",message: "Christmas party moved to January.",status: "contacted",notes: "Sent quote and tasting schedule.",receivedHoursAgo: 95},
  {id: "demo-06",name: "Kristine Bautista",phone: "+639171294076",email: "kristine.bautista@example.com",eventType: "Wedding",date: 95,altDate: null,guests: 220,budget: "₱350k and up",contactVia: "Messenger",packageId: "grand",message: "We love the long table. Is there a bridal room?",status: "contacted",notes: "Sent quote and tasting schedule.",receivedHoursAgo: 143},
  {id: "demo-07",name: "Bea Garcia",phone: "+639171441114",email: "bea.garcia@example.com",eventType: "Wedding",date: 140,altDate: 31,guests: 160,budget: "₱200k – ₱350k",contactVia: "Viber",packageId: "classic",message: "",status: "contacted",notes: "Sent quote and tasting schedule.",receivedHoursAgo: 215},
  {id: "demo-08",name: "Mark Ramos",phone: "+639172102785",email: "mark.ramos@example.com",eventType: "Other",date: 25,altDate: 31,guests: 60,budget: "Not sure yet",contactVia: "Messenger",packageId: "",message: "Just checking prices for a reunion.",status: "closed",notes: "",receivedHoursAgo: 263},
  {id: "demo-09",name: "Patricia Lim",phone: "+639172029266",email: "patricia.lim@example.com",eventType: "Wedding",date: 200,altDate: null,guests: 150,budget: "₱100k – ₱200k",contactVia: "Email",packageId: "classic",message: "Went with a venue closer to Manila.",status: "closed",notes: "",receivedHoursAgo: 359},
  {id: "demo-10",name: "Rosario Family",phone: "+639171808709",email: "rosario.family@example.com",eventType: "Intimate celebration",date: 4,altDate: null,guests: 35,budget: "Below ₱100k",contactVia: "Call",packageId: "intimate",message: "50th anniversary lunch for Lola Rosario.",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 431},
  {id: "demo-11",name: "Globe Ridge Solutions",phone: "+639171661671",email: "globe.ridge.solutions@example.com",eventType: "Corporate / Team event",date: 37,altDate: 33,guests: 90,budget: "₱100k – ₱200k",contactVia: "Email",packageId: "grand",message: "Projector and sound needed. Vegetarian meals for 8.",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 503},
  {id: "demo-12",name: "Leah Navarro",phone: "+639171588152",email: "leah.navarro@example.com",eventType: "Debut / Birthday",date: 19,altDate: null,guests: 130,budget: "₱100k – ₱200k",contactVia: "Call",packageId: "classic",message: "Pastel theme, grand entrance at 7pm.",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 791},
  {id: "demo-13",name: "Miguel & Ana Torres",phone: "+639171514633",email: "miguel.ana.torres@example.com",eventType: "Wedding",date: 9,altDate: null,guests: 170,budget: "₱200k – ₱350k",contactVia: "Messenger",packageId: "classic",message: "Rain plan: hall. Lechon station confirmed.",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 959},
  {id: "demo-14",name: "Carlo & Jen Dizon",phone: "+639171735190",email: "carlo.jen.dizon@example.com",eventType: "Wedding",date: 58,altDate: null,guests: 200,budget: "₱350k and up",contactVia: "Messenger",packageId: "grand",message: "",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 1439},
  {id: "demo-15",name: "Nina Aquino",phone: "+639171882228",email: "nina.aquino@example.com",eventType: "Debut / Birthday",date: -12,altDate: 30,guests: 110,budget: "₱100k – ₱200k",contactVia: "Viber",packageId: "classic",message: "",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 1679},
  {id: "demo-16",name: "Daniel Uy",phone: "+639171955747",email: "daniel.uy@example.com",eventType: "Wedding",date: -30,altDate: null,guests: 190,budget: "₱200k – ₱350k",contactVia: "Email",packageId: "classic",message: "",status: "booked",notes: "Reservation fee received. Final headcount due 2 weeks before.",receivedHoursAgo: 2879},
];

const ymd = (now: Date, days: number) => new Date(now.getTime() + days * 864e5 + 8 * 36e5).toISOString().slice(0, 10);

export function demoInquiries(now = new Date()): InquiryRecord[] {
  return samples.map(({ date, altDate, receivedHoursAgo, ...s }) => {
    const at = new Date(now.getTime() - receivedHoursAgo * 36e5).toISOString();
    return { ...s, date: ymd(now, date), altDate: altDate === null ? "" : ymd(now, altDate), createdAt: at, updatedAt: at };
  });
}
