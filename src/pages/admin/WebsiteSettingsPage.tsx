import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { Button } from '../../components/common/Button';
import type { RentalDurationOption } from '../../types';

export const WebsiteSettingsPage: React.FC = () => {
  const { settings, books, updateSettings } = useLibrary();

  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [contactPhone, setContactPhone] = useState(settings.contactPhone);
  const [instagramHandle, setInstagramHandle] = useState(settings.instagramHandle);
  const [pickupHours, setPickupHours] = useState(settings.pickupHours);
  const [homeDeliveryFee, setHomeDeliveryFee] = useState(settings.homeDeliveryFee);
  const [daaneshPickBookId, setDaaneshPickBookId] = useState(settings.daaneshPickBookId);
  const [bookOfTheMonthId, setBookOfTheMonthId] = useState(settings.bookOfTheMonthId);
  const [daaneshPickNote, setDaaneshPickNote] = useState(settings.daaneshPickNote);
  const [bookOfTheMonthNote, setBookOfTheMonthNote] = useState(settings.bookOfTheMonthNote);
  const [durations, setDurations] = useState<RentalDurationOption[]>(settings.rentalDurations);

  const toggleDuration = (days: number) => {
    setDurations((prev) =>
      prev.map((d) => (d.days === days ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const updateMultiplier = (days: number, multiplier: number) => {
    setDurations((prev) =>
      prev.map((d) => (d.days === days ? { ...d, multiplier } : d))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      contactEmail,
      contactPhone,
      instagramHandle,
      pickupHours,
      homeDeliveryFee: Number(homeDeliveryFee),
      daaneshPickBookId,
      bookOfTheMonthId,
      daaneshPickNote,
      bookOfTheMonthNote,
      rentalDurations: durations,
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-6">
        <p className="editorial-label">Configuration</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Website Settings</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Configure rental durations, delivery charges, editorial highlights, and contact details.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8 max-w-3xl">
        {/* Configurable Rental Durations */}
        <section className="border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-xl text-ink-primary">
            Configurable Rental Durations
          </h2>
          <p className="text-xs text-ink-secondary">
            Enable or disable rental windows and adjust the fee multiplier applied to each book&apos;s
            7-day base rental charge.
          </p>

          <div className="divide-y divide-line border border-line bg-canvas">
            {durations.map((opt) => (
              <div
                key={opt.days}
                className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opt.enabled}
                    onChange={() => toggleDuration(opt.days)}
                    className="h-4 w-4 accent-burgundy"
                  />
                  <span className="font-medium text-ink-primary">{opt.label}</span>
                </label>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-ink-secondary">Multiplier:</span>
                  <input
                    type="number"
                    step="0.05"
                    min="0.25"
                    max="5"
                    value={opt.multiplier}
                    onChange={(e) => updateMultiplier(opt.days, Number(e.target.value))}
                    className="w-20 border border-line px-2 py-1 text-right text-xs focus:border-burgundy focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-xs pt-2">
            <label htmlFor="set-delivery-fee" className="editorial-label block">
              Home Delivery Fee (₹)
            </label>
            <input
              id="set-delivery-fee"
              type="number"
              min={0}
              value={homeDeliveryFee}
              onChange={(e) => setHomeDeliveryFee(Number(e.target.value))}
              className="editorial-input mt-2"
            />
          </div>
        </section>

        {/* Editorial Highlights */}
        <section className="border border-line bg-surface p-6 space-y-5">
          <h2 className="font-serif text-xl text-ink-primary">Editorial Highlights</h2>

          <div>
            <label htmlFor="set-pick" className="editorial-label block">
              Daanesh&apos;s Pick
            </label>
            <select
              id="set-pick"
              value={daaneshPickBookId}
              onChange={(e) => setDaaneshPickBookId(e.target.value)}
              className="editorial-select mt-2"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={daaneshPickNote}
              onChange={(e) => setDaaneshPickNote(e.target.value)}
              className="editorial-input mt-2"
            />
          </div>

          <div>
            <label htmlFor="set-botm" className="editorial-label block">
              Book of the Month
            </label>
            <select
              id="set-botm"
              value={bookOfTheMonthId}
              onChange={(e) => setBookOfTheMonthId(e.target.value)}
              className="editorial-select mt-2"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={bookOfTheMonthNote}
              onChange={(e) => setBookOfTheMonthNote(e.target.value)}
              className="editorial-input mt-2"
            />
          </div>
        </section>

        {/* Contact & Library Desk */}
        <section className="border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-xl text-ink-primary">Contact &amp; Desk Details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-email" className="editorial-label block">
                Contact Email
              </label>
              <input
                id="set-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="editorial-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="set-phone" className="editorial-label block">
                WhatsApp / Contact Number
              </label>
              <input
                id="set-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="editorial-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="set-ig" className="editorial-label block">
                Instagram Handle
              </label>
              <input
                id="set-ig"
                type="text"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                className="editorial-input mt-1.5"
              />
            </div>
          </div>
          <div>
            <label htmlFor="set-hours" className="editorial-label block">
              Pickup Hours
            </label>
            <input
              id="set-hours"
              type="text"
              value={pickupHours}
              onChange={(e) => setPickupHours(e.target.value)}
              className="editorial-input mt-1.5"
            />
          </div>
        </section>

        <Button type="submit" variant="primary" size="lg">
          Save Settings
        </Button>
      </form>
    </div>
  );
};
