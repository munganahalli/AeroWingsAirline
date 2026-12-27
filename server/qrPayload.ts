import type { Booking } from './types.ts';

export interface QrCurrencyInfo {
  code?: string;
  rateFromUSD?: number;
}

function formatUtcDateTime(value?: string): string {
  if (!value) return 'Scheduled';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'Scheduled';
  return d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

function formatFareForQr(usdAmount: number, currencyCode: string, rate: number): string {
  const code = (currencyCode || 'USD').toUpperCase();
  const safeRate = Number.isFinite(rate) && rate > 0 ? rate : 1;
  const converted = (Number(usdAmount) || 0) * safeRate;
  const decimals = code === 'INR' || code === 'JPY' ? 0 : 2;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${code} ${formatted}`;
}

/**
 * Builds a plain-text QR code payload containing ONLY registered person details,
 * flight details, phone number, and registered email ID (no URLs or app links).
 */
export function buildTicketQrPayload(booking: Partial<Booking> & Record<string, any>, displayCurrency?: QrCurrencyInfo): string {
  const flight: Record<string, any> = booking.flight || {};
  const origin: Record<string, any> = flight.origin || booking.origin || {};
  const destination: Record<string, any> = flight.destination || booking.destination || {};
  const passengers: any[] = Array.isArray(booking.passengers) ? booking.passengers : [];

  const currencyCode = (
    displayCurrency?.code ||
    booking.originalCurrency ||
    booking.fareBreakdown?.currency ||
    'USD'
  ).toUpperCase();

  const rateFromUSD =
    displayCurrency?.rateFromUSD && displayCurrency.rateFromUSD > 0
      ? displayCurrency.rateFromUSD
      : booking.exchangeRate && booking.exchangeRate > 0
      ? booking.exchangeRate
      : 1;

  const usdTotal = Number(booking.fareBreakdown?.totalAmount ?? booking.totalAmount ?? 0);
  const fareLine = formatFareForQr(usdTotal, currencyCode, rateFromUSD);

  const accountHolder = (booking.customerName || '').toString().trim();
  const email = (booking.contactEmail || 'Not Provided').toString().trim();
  const phone = (booking.contactPhone || 'Not Provided').toString().trim();

  const cabinLabel = (booking.cabinClass || 'economy').toString();
  const cabinFormatted = cabinLabel.charAt(0).toUpperCase() + cabinLabel.slice(1);

  const buildText = (compactPassengers: boolean): string => {
    const lines: string[] = [
      'AEROWINGS E-TICKET',
      `PNR: ${booking.pnr || 'N/A'} | Status: ${booking.bookingStatus || 'CONFIRMED'}`,
      '',
      'REGISTERED PERSON',
    ];

    if (accountHolder) {
      lines.push(`Account Holder: ${accountHolder}`);
    }

    if (passengers.length > 0) {
      passengers.forEach((p, idx) => {
        const fullName = p.name
          ? String(p.name).trim()
          : [p.title, p.firstName, p.lastName].filter(Boolean).join(' ').trim();
        const seat = p.seatNumber || 'Standard';
        lines.push(`Passenger ${idx + 1}: ${fullName || 'Traveler'} | Seat: ${seat}`);
        if (!compactPassengers) {
          const idParts: string[] = [];
          if (p.dateOfBirth) idParts.push(`DOB: ${p.dateOfBirth}`);
          if (p.gender) idParts.push(`Gender: ${String(p.gender).charAt(0).toUpperCase() + String(p.gender).slice(1)}`);
          if (idParts.length > 0) lines.push(idParts.join(' | '));

          const docParts: string[] = [];
          if (p.nationality) docParts.push(`Nationality: ${p.nationality}`);
          if (p.passportNumber) docParts.push(`ID: ${p.passportNumber}`);
          if (p.mealPreference) docParts.push(`Meal: ${p.mealPreference}`);
          if (docParts.length > 0) lines.push(docParts.join(' | '));
        }
      });
    } else if (accountHolder) {
      lines.push(`Passenger 1: ${accountHolder}`);
    }

    lines.push('');
    lines.push('CONTACT DETAILS');
    lines.push(`Email: ${email}`);
    lines.push(`Phone: ${phone}`);

    lines.push('');
    lines.push('FLIGHT DETAILS');
    lines.push(`Airline: ${flight.airline || booking.airline || 'AeroWings'}`);
    lines.push(`Flight: ${flight.flightNumber || booking.flightNumber || 'N/A'} | Aircraft: ${flight.aircraft || booking.aircraft || 'Jet'}`);
    lines.push(`Cabin: ${cabinFormatted} | Gate: ${flight.gate || booking.gate || 'TBD'}`);
    lines.push(`From: ${origin.code || ''} (${origin.city || ''}) T${origin.terminal || '1'}`);
    lines.push(`To: ${destination.code || ''} (${destination.city || ''}) T${destination.terminal || '2'}`);
    lines.push(`Departure: ${formatUtcDateTime(flight.departureTime || booking.departureTime)}`);
    lines.push(`Arrival: ${formatUtcDateTime(flight.arrivalTime || booking.arrivalTime)}`);
    lines.push(`Duration: ${flight.duration || booking.duration || 'N/A'}`);
    lines.push(`Total Fare: ${fareLine}`);

    return lines.join('\n');
  };

  const fullText = buildText(false);
  // Keep well within reliable QR scan capacity even for large group bookings
  if (fullText.length > 1200) {
    return buildText(true);
  }
  return fullText;
}
