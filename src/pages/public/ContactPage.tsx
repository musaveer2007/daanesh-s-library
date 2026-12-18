import React, { useState } from 'react';
import { Check, Instagram, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Button } from '../../components/common/Button';
import { buildWhatsAppUrl } from '../../utils/formatters';

export const ContactPage: React.FC = () => {
  const { settings, submitContactInquiry, showToast } = useLibrary();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactInquiry({ name, email, subject, message });
      setSent(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        <header className="border-b border-line pb-10">
          <p className="editorial-label">Correspondence</p>
          <h1 className="mt-2 font-serif text-4xl text-ink-primary sm:text-5xl">Contact</h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            Questions about borrowing, book recommendations, home delivery, or returning an
            edition? Write to the library desk.
          </p>
        </header>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Contact Details */}
          <div className="space-y-8 lg:col-span-5">
            <div className="space-y-5 border-b border-line pb-8 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-burgundy stroke-[1.5]" />
                <div>
                  <p className="editorial-label">Email</p>
                  <p className="mt-1 text-ink-primary">{settings.contactEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-burgundy stroke-[1.5]" />
                <div>
                  <p className="editorial-label">WhatsApp</p>
                  <a
                    href={buildWhatsAppUrl(
                      settings.contactPhone,
                      "Hello Daanesh, I have an inquiry regarding Daanesh Durriya's Library."
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-ink-primary transition-colors hover:text-burgundy"
                  >
                    {settings.contactPhone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-burgundy stroke-[1.5]" />
                <div>
                  <p className="editorial-label">Instagram</p>
                  <p className="mt-1 text-ink-primary">{settings.instagramHandle}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-burgundy stroke-[1.5]" />
                <div>
                  <p className="editorial-label">Pickup</p>
                  <p className="mt-1 text-ink-secondary">{settings.pickupLocation}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-burgundy stroke-[1.5]" />
                <div>
                  <p className="editorial-label">Hours</p>
                  <p className="mt-1 text-ink-secondary">{settings.pickupHours}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="editorial-label">Borrowing Notes</p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                <li>&bull; Security deposits are refunded in full upon timely, clean return.</li>
                <li>&bull; Rental extensions can be requested before your due date.</li>
                <li>&bull; Please avoid folding pages, underlining, or writing in library copies.</li>
              </ul>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="border border-line bg-surface p-7 sm:p-10">
              {sent ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center border border-emerald-200 bg-canvas text-emerald-800">
                    <Check className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-serif text-2xl text-ink-primary">Message Received</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
                    Thank you, {name || 'reader'}. Daanesh will respond to your message at{' '}
                    {email || 'your email address'} shortly.
                  </p>
                  <div className="mt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSent(false);
                        setMessage('');
                      }}
                    >
                      Send Another Note
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="editorial-label block">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="editorial-input mt-2"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="editorial-label block">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="editorial-input mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="editorial-label block">
                      Topic
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="editorial-select mt-2"
                    >
                      <option>General Inquiry</option>
                      <option>Book Availability &amp; Rental</option>
                      <option>Home Delivery Area</option>
                      <option>Book Recommendation Request</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="editorial-label block">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your note here..."
                      className="editorial-input mt-2"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
