export const ROLES = [
  {
    id: "patient",
    verification: "none",
    label: "Patient",
    blurb: "Order medicine, book tests and find care.",
    icon: "🧑",
    tasks: ["Upload a prescription", "Book a home lab visit", "Find a caregiver"],
  },
  {
    id: "pharmacy",
    verification: "kyb",
    label: "Pharmacy",
    blurb: "Review prescriptions and fulfil orders.",
    icon: "💊",
    tasks: ["Review new prescriptions", "Prepare orders", "Update stock"],
  },
  {
    id: "laboratory",
    verification: "kyb",
    label: "Laboratory",
    blurb: "Manage home-visit bookings and results.",
    icon: "🧪",
    tasks: ["See today's home visits", "Assign a collector", "Publish results"],
  },
  {
    id: "caregiver",
    verification: "kyc",
    label: "Caregiver",
    blurb: "Offer care and manage your bookings.",
    icon: "🤝",
    tasks: ["Set your availability", "Accept booking requests", "View your schedule"],
  },
  {
    id: "dispatch",
    verification: "kyc",
    label: "Dispatch",
    blurb: "Assign pharmacy orders to delivery riders.",
    icon: "🗺️",
    tasks: ["See orders ready for pickup", "Assign a rider", "Track deliveries"],
  },
  {
    id: "delivery",
    verification: "kyc",
    label: "Delivery",
    blurb: "Collect medicine and deliver it to patients.",
    icon: "🛵",
    tasks: ["See your assigned pickups", "Confirm collection", "Confirm delivery"],
  },
  {
    id: "clinic",
    verification: "kyb",
    label: "Clinic Provider",
    blurb: "Manage service requests sent to your clinic.",
    icon: "🩺",
    tasks: ["Review service requests", "Schedule appointments", "Send quotes"],
  },
] as const;

export type RoleId = (typeof ROLES)[number]["id"];

export function getRole(id: string) {
  return ROLES.find((r) => r.id === id);
}
