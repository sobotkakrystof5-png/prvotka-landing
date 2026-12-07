"use client";

import { useState } from "react";
import { cs } from "@/content/cs";
import { CONTACT_FOCUS_ID } from "@/lib/navigate";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingWidget } from "./BookingWidget";
import { ContactForm } from "./ContactForm";

/**
 * Dvě rovnocenné záložky v sekci Kontakt (rozhodnutí zadavatele 2026-12-07):
 * rezervace hovoru přes kalendář ZakazIQ a původní formulář se zprávou.
 * Výchozí je rezervace. Obsah obou záložek zůstává v paměti (`forceMount`),
 * takže přepnutí nesmaže rozepsané údaje.
 */
export function ContactPanel() {
  const { tabs } = cs.contact;
  const [tab, setTab] = useState<"booking" | "message">("booking");

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as "booking" | "message")} className="gap-7">
      <TabsList aria-label={tabs.label}>
        <TabsTrigger data-focus-id={CONTACT_FOCUS_ID} value="booking" className="px-2 text-[0.88rem] whitespace-nowrap sm:text-[0.95rem]">
          {tabs.booking}
        </TabsTrigger>
        <TabsTrigger value="message" className="px-2 text-[0.88rem] whitespace-nowrap sm:text-[0.95rem]">
          {tabs.message}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="booking" forceMount className="data-[state=inactive]:hidden">
        <BookingWidget onWriteMessage={() => setTab("message")} />
      </TabsContent>
      <TabsContent value="message" forceMount className="data-[state=inactive]:hidden">
        <ContactForm />
      </TabsContent>
    </Tabs>
  );
}
