export type Batch = {
  id: "A" | "B" | "C";
  name: string;
  startHour: number;
  endHour: number;
  label: string;
};

export const batches: Batch[] = [
  { id: "A", name: "Batch A", startHour: 9, endHour: 12, label: "9:00 AM – 12:00 PM" },
  { id: "B", name: "Batch B", startHour: 12, endHour: 15, label: "12:00 PM – 3:00 PM" },
  { id: "C", name: "Batch C", startHour: 15, endHour: 18, label: "3:00 PM – 6:00 PM" },
];
