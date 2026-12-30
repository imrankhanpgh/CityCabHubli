import { useState } from 'react';
import { Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
import {
  buildDirectWhatsAppUrl,
  buildEnquiryMessage,
  parseBookingEnquiryFields,
} from '../../lib/enquiryMessage';
import { deleteBookingAdmin, updateBookingStatusAdmin } from '../../lib/firestoreService';
import type { BookingEnquiry, BookingStatus } from '../../types';

interface AdminBookingsTabProps {
  bookings: BookingEnquiry[];
  brandName: string;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

const STATUS_OPTIONS: BookingStatus[] = ['new', 'contacted', 'confirmed', 'cancelled'];

const STATUS_LABEL: Record<BookingStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
};

/**
 * Customer booking & enquiry inbox inside the Admin Panel.
 * Allows updating status, adding internal notes, calling/WhatsApping directly, or deleting.
 */
export function AdminBookingsTab({
  bookings,
  brandName,
  onRefresh,
  onToast,
}: AdminBookingsTabProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | BookingStatus>('all');
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [editingStatus, setEditingStatus] = useState<Record<string, BookingStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visible = bookings.filter((b) =>
    filterStatus === 'all' ? true : b.status === filterStatus,
  );

  const handleSaveBooking = async (b: BookingEnquiry) => {
    setSavingId(b.id);
    const nextStatus = editingStatus[b.id] ?? b.status;
    const nextNotes = editingNotes[b.id] ?? b.adminNotes;
    try {
      await updateBookingStatusAdmin(b.id, nextStatus, nextNotes);
      onToast('Booking updated.');
      await onRefresh();
    } catch (err) {
      console.error(err);
      onToast('Could not update booking.', true);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBookingAdmin(id);
      setConfirmDeleteId(null);
      onToast('Enquiry deleted.');
      await onRefresh();
    } catch (err) {
      console.error(err);
      onToast('Could not delete enquiry.', true);
    }
  };

  const formatTimestamp = (ts: unknown): string => {
    if (
      ts &&
      typeof ts === 'object' &&
      'toDate' in ts &&
      typeof (ts as { toDate: () => Date }).toDate === 'function'
    ) {
      return (ts as { toDate: () => Date }).toDate().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    return 'Recent';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">Bookings &amp; Enquiries</h2>
          <p className="text-sm tabular-nums" style={{ color: 'var(--brand-muted)' }}>
            {bookings.length} total submissions ·{' '}
            {bookings.filter((b) => b.status === 'new').length} awaiting response
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', ...STATUS_OPTIONS] as const).map((st) => {
            const active = filterStatus === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer capitalize"
                style={{
                  backgroundColor: active ? 'var(--brand-secondary)' : 'var(--brand-surface)',
                  color: active ? '#FFFFFF' : 'var(--brand-text)',
                  borderColor: active ? 'var(--brand-secondary)' : 'var(--brand-border)',
                }}
              >
                {st === 'all' ? 'All' : STATUS_LABEL[st]}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div
          className="rounded-xl border p-12 text-center text-sm"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
            color: 'var(--brand-muted)',
          }}
        >
          No enquiries in this status yet. New customer submissions will appear here immediately.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((b) => {
            const currentStatus = editingStatus[b.id] ?? b.status;
            const currentNotes = editingNotes[b.id] ?? b.adminNotes;
            const enquiryFields = parseBookingEnquiryFields(b);
            const requesterCopy = buildEnquiryMessage(
              `Enquiry Sent to ${brandName}`,
              enquiryFields,
            );
            const waUrl = buildDirectWhatsAppUrl(b.phone, requesterCopy);

            return (
              <div
                key={b.id}
                className="rounded-xl border p-5 sm:p-6 space-y-4"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-heading text-xl font-bold">{b.customerName}</h3>
                      <span
                        className="text-xs font-semibold"
                        style={{
                          color:
                            b.status === 'confirmed'
                              ? 'var(--brand-accent)'
                              : b.status === 'cancelled'
                                ? '#991B1B'
                                : 'var(--brand-primary)',
                        }}
                      >
                        · {STATUS_LABEL[b.status]}
                      </span>
                    </div>
                    <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--brand-muted)' }}>
                      Ref: {b.id.slice(0, 8).toUpperCase()} · Received {formatTimestamp(b.createdAt)} ·
                      Travel Date: {b.travelDate} · {b.travelers} travelers
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                    <a
                      href={`tel:${b.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1 hover:underline tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5" style={{ color: 'var(--brand-primary)' }} />
                      <span>{b.phone}</span>
                    </a>
                    {b.email && (
                      <a
                        href={`mailto:${b.email}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" style={{ color: 'var(--brand-primary)' }} />
                        <span>{b.email}</span>
                      </a>
                    )}
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold hover:underline"
                      style={{ color: 'var(--brand-accent)' }}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Send Copy to Requester</span>
                    </a>
                  </div>
                </div>

                <div
                  className="text-sm py-3 border-y space-y-1"
                  style={{ borderColor: 'var(--brand-border)' }}
                >
                  <div>
                    <span className="font-semibold">Trip: </span>
                    <span>{b.packageTitle || 'Custom Enquiry'}</span>
                  </div>
                  {b.message && (
                    <p style={{ color: 'var(--brand-muted)' }}>“{b.message}”</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold mb-1">Status</label>
                    <select
                      value={currentStatus}
                      onChange={(e) =>
                        setEditingStatus({
                          ...editingStatus,
                          [b.id]: e.target.value as BookingStatus,
                        })
                      }
                      className="w-full h-10 px-2.5 rounded-lg border text-xs"
                      style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {STATUS_LABEL[st]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold mb-1">Internal Owner Notes</label>
                    <input
                      type="text"
                      value={currentNotes}
                      placeholder="e.g. Quoted ₹17,800/person, awaiting advance confirmation"
                      onChange={(e) =>
                        setEditingNotes({ ...editingNotes, [b.id]: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border text-xs"
                      style={{ borderColor: 'var(--brand-border)', backgroundColor: 'var(--brand-bg)' }}
                    />
                  </div>

                  <div className="sm:col-span-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveBooking(b)}
                      disabled={savingId === b.id}
                      className="btn-primary h-10 px-4 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {savingId === b.id ? 'Saving...' : 'Update'}
                    </button>

                    {confirmDeleteId === b.id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
                        className="h-10 px-3 rounded-lg text-xs font-semibold bg-red-700 text-white cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(b.id)}
                        className="h-10 w-10 rounded-lg border border-red-200 text-red-700 flex items-center justify-center hover:bg-red-50 cursor-pointer"
                        aria-label="Delete booking"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
