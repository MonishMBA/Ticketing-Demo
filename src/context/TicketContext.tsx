import React, { createContext, useContext, useState } from "react";
import { tickets as initialTickets, Ticket } from "@/data/mockData";

interface TicketContextType {
  tickets: Ticket[];
  updateTicketStatus: (ticketId: string, status: Ticket["status"]) => void;
  addTicket: (ticket: Ticket) => void;
  deleteTicket: (ticketId: string) => void;
}

const TicketContext = createContext<TicketContextType>({
  tickets: [],
  updateTicketStatus: () => {},
  addTicket: () => {},
  deleteTicket: () => {},
});

export const useTickets = () => useContext(TicketContext);

export function TicketProvider({ children }: { children: React.ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);

  const updateTicketStatus = (ticketId: string, status: Ticket["status"]) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
  };

  const addTicket = (ticket: Ticket) => {
    setTickets((prev) => [...prev, ticket]);
  };

  const deleteTicket = (ticketId: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
  };

  return (
    <TicketContext.Provider value={{ tickets, updateTicketStatus, addTicket, deleteTicket }}>
      {children}
    </TicketContext.Provider>
  );
}
