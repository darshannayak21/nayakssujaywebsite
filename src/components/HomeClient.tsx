"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Phone, MapPin } from "lucide-react";
import { SiteHeader } from "./SiteHeader";
import { PageLoader } from "./PageLoader";
import { MockHeroSection } from "./MockHeroSection";
import { AboutSection } from "./AboutSection";
import { AmenitiesSection } from "./AmenitiesSection";
import { RoomsSection } from "./RoomsSection";
import { ReviewsInstagramSection } from "./ReviewsInstagramSection";
import { HomecomingSection } from "./HomecomingSection";
import { AmbientMusic } from "./AmbientMusic";
import { ScrollHint } from "./ScrollHint";
import { SujayFlower } from "./SujayFlower";
import { MagneticButton } from "./MagneticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { SITE_CONFIG, type RoomData } from "@/data/siteConfig";

export function HomeClient() {
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);
  const { lenis } = useSmoothScroll();

  useEffect(() => {
    if (!detailsModalOpen) return;
    lenis?.stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [detailsModalOpen, lenis]);

  const openModal = (room?: RoomData) => {
    setSelectedRoom(room ?? null);
    setDetailsModalOpen(true);
  };

  const whatsappText = selectedRoom
    ? `Hello Nayak's Sujay, I would like to enquire about the ${selectedRoom.name} (${selectedRoom.price}, ${selectedRoom.capacity}).`
    : "Hello Nayak's Sujay, I would like to enquire about room availability.";

  const whatsappUrl = `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <main className="relative w-full overflow-x-clip">
      <PageLoader />
      <SiteHeader onOpenDetailsPrompt={() => openModal()} />
      <MockHeroSection />
      <AboutSection onOpenDetailsPrompt={() => openModal()} />
      <AmenitiesSection />
      <RoomsSection onSelectRoom={(room) => openModal(room)} />
      <ReviewsInstagramSection />
      <HomecomingSection onOpenDetailsPrompt={() => openModal()} />
      <ScrollHint />
      <AmbientMusic />

      {/* Clean quick-enquiry modal */}
      <AnimatePresence>
        {detailsModalOpen ? (
          <motion.div
            key="details-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setDetailsModalOpen(false)}
            className="fixed inset-0 z-[210] flex items-center justify-center bg-[#0E0E0E]/82 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="details-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90svh] w-full max-w-lg overflow-y-auto overscroll-contain border border-[#0E0E0E]/15 bg-[#FFFFFF] p-6 text-[#0E0E0E] shadow-2xl md:p-10"
            >
              <button
                type="button"
                onClick={() => setDetailsModalOpen(false)}
                aria-label="Close booking preview dialog"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:border-[#E3593C] hover:bg-[#E3593C] hover:text-[#FFFFFF]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 text-[#E3593C]">
                <SujayFlower size={26} color="#E3593C" />
                <span className="font-sans text-[10px] font-semibold tracking-[0.24em] uppercase">
                  Nayak&apos;s Sujay · Quick Enquiry
                </span>
              </div>

              <h3
                id="details-modal-title"
                className="mt-5 font-serif text-3xl font-light leading-tight md:text-4xl"
              >
                {selectedRoom ? (
                  <>
                    Enquire for{" "}
                    <span className="italic text-[#E3593C]">{selectedRoom.name}</span>
                  </>
                ) : (
                  <>
                    Experience the{" "}
                    <span className="italic text-[#E3593C]">Divine Comfort</span>
                  </>
                )}
              </h3>

              <p className="mt-3 font-sans text-xs leading-relaxed text-[#0E0E0E]/70 md:text-sm">
                The full Room Key Card Booking section arrives next. Send a
                direct WhatsApp enquiry now:
              </p>

              <ul className="mt-5 divide-y divide-[#0E0E0E]/10 border-y border-[#0E0E0E]/10">
                {SITE_CONFIG.roomsPreview.map((room) => {
                  const isPicked = selectedRoom?.name === room.name;
                  return (
                    <li
                      key={room.name}
                      className={`flex items-baseline justify-between gap-4 py-2.5 font-sans text-xs md:text-sm ${
                        isPicked ? "bg-[#E3593C]/8 -mx-2 px-2 rounded" : ""
                      }`}
                    >
                      <div>
                        <p className="font-medium text-[#0E0E0E]">{room.name}</p>
                        <p className="text-[11px] text-[#0E0E0E]/55">{room.capacity}</p>
                      </div>
                      <span className="font-serif text-lg italic text-[#E3593C]">
                        {room.price}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 space-y-2 text-xs text-[#0E0E0E]/75">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E3593C]" />
                  <span>{SITE_CONFIG.contact.fullAddress}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#E3593C]" />
                  <a href={SITE_CONFIG.contact.phoneHref} className="hover:text-[#E3593C]">
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <MagneticButton variant="orange" size="md" href={whatsappUrl}>
                  Enquire on WhatsApp
                </MagneticButton>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
