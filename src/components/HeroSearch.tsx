import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AirportSearchSelector } from './Search/AirportSearchSelector.tsx';
import { CabinSelector } from './Search/CabinSelector.tsx';
import { TravelersSelector } from './Search/TravelersSelector.tsx';
import type { Airport, CabinClass, TravelerCounts } from '../types/index.ts';
import heroAircraftImg from '../assets/images/aerowings_hero_sky.jpg';

export type TripType = 'oneWay' | 'roundTrip' | 'multiCity';

interface MultiCityFlightLeg {
  id: string;
  origin: string;
  destination: string;
  date: string;
}

interface HeroSearchProps {
  airports?: Airport[];
  onSearch: (params: {
    origin: string;
    destination: string;
    cabinClass: CabinClass;
    travelers: number;
    travelerCounts: TravelerCounts;
    date: string;
    tripType?: TripType;
    returnDate?: string;
    multiCityLegs?: MultiCityFlightLeg[];
  }) => void;
  initialValues?: {
    origin?: string;
    destination?: string;
    cabinClass?: CabinClass;
    travelerCounts?: TravelerCounts;
    date?: string;
  };
}

function getLocalTodayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function HeroSearch({ onSearch, initialValues }: HeroSearchProps) {
  const [tripType, setTripType] = useState<TripType>('oneWay');
  const [origin, setOrigin] = useState<string>(initialValues?.origin || 'DEL');
  const [destination, setDestination] = useState<string>(initialValues?.destination || 'BOM');
  const [cabinClass, setCabinClass] = useState<CabinClass>(initialValues?.cabinClass || 'economy');
  const [travelerCounts, setTravelerCounts] = useState<TravelerCounts>(
    initialValues?.travelerCounts || { adults: 1, children: 0, infants: 0 }
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const todayIso = getLocalTodayIso(0);

  const [departureDate, setDepartureDate] = useState(() => {
    if (initialValues?.date) return initialValues.date;
    return getLocalTodayIso(2);
  });

  const [returnDate, setReturnDate] = useState(() => getLocalTodayIso(9));

  // Multi-City flight legs state
  const [multiCityLegs, setMultiCityLegs] = useState<MultiCityFlightLeg[]>([
    {
      id: 'leg-1',
      origin: 'DEL',
      destination: 'DXB',
      date: getLocalTodayIso(2),
    },
    {
      id: 'leg-2',
      origin: 'DXB',
      destination: 'LHR',
      date: getLocalTodayIso(6),
    },
  ]);

  const handleSwap = () => {
    if (!origin || !destination) return;
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
    setValidationError(null);
  };

  const handleDepartureDateChange = (nextDate: string) => {
    setDepartureDate(nextDate);
    setValidationError(null);
    if (nextDate && returnDate && returnDate < nextDate) {
      setReturnDate(nextDate);
    }
  };

  const handleAddMultiCityLeg = () => {
    if (multiCityLegs.length >= 4) {
      setValidationError('You can search up to 4 flight legs in a single multi-city itinerary.');
      return;
    }
    const lastLeg = multiCityLegs[multiCityLegs.length - 1];
    const parsedPrev = lastLeg.date ? new Date(`${lastLeg.date}T00:00:00`) : new Date();
    const prevDate = Number.isNaN(parsedPrev.getTime()) ? new Date() : parsedPrev;
    prevDate.setDate(prevDate.getDate() + 3);
    const year = prevDate.getFullYear();
    const month = String(prevDate.getMonth() + 1).padStart(2, '0');
    const day = String(prevDate.getDate()).padStart(2, '0');
    const nextDate = `${year}-${month}-${day}`;

    setMultiCityLegs([
      ...multiCityLegs,
      {
        id: `leg-${Date.now()}`,
        origin: lastLeg.destination || 'LHR',
        destination: 'DEL',
        date: nextDate,
      },
    ]);
    setValidationError(null);
  };

  const handleRemoveMultiCityLeg = (index: number) => {
    if (multiCityLegs.length <= 2) {
      setValidationError('Multi-city itineraries must contain at least 2 flight legs.');
      return;
    }
    setMultiCityLegs(multiCityLegs.filter((_, i) => i !== index));
    setValidationError(null);
  };

  const handleUpdateMultiCityLeg = (
    index: number,
    field: 'origin' | 'destination' | 'date',
    value: string
  ) => {
    const updated = [...multiCityLegs];
    updated[index] = { ...updated[index], [field]: value };
    setMultiCityLegs(updated);
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const totalTravelers = travelerCounts.adults + travelerCounts.children + travelerCounts.infants;
    if (travelerCounts.adults < 1) {
      setValidationError('At least one adult passenger (12+) is required for booking.');
      return;
    }

    if (travelerCounts.infants > travelerCounts.adults) {
      setValidationError('Each infant must be accompanied by at least one adult.');
      return;
    }

    if (tripType === 'multiCity') {
      for (let i = 0; i < multiCityLegs.length; i++) {
        const leg = multiCityLegs[i];
        if (!leg.origin || !leg.destination) {
          setValidationError(`Flight Leg ${i + 1}: Please select both Origin and Destination airports.`);
          return;
        }
        if (leg.origin.toUpperCase() === leg.destination.toUpperCase()) {
          setValidationError(`Flight Leg ${i + 1}: Origin and destination cannot be identical.`);
          return;
        }
        if (!leg.date) {
          setValidationError(`Flight Leg ${i + 1}: Please select a departure date.`);
          return;
        }
      }
      // For multi-city, search the first leg's route
      const firstLeg = multiCityLegs[0];
      onSearch({
        origin: firstLeg.origin,
        destination: firstLeg.destination,
        cabinClass,
        travelers: totalTravelers,
        travelerCounts,
        date: firstLeg.date,
        tripType,
        multiCityLegs,
      });
      return;
    }

    // One Way or Round Trip
    if (!origin || !destination) {
      setValidationError('Please select both Origin and Destination airports.');
      return;
    }

    if (origin.toUpperCase() === destination.toUpperCase()) {
      setValidationError('Origin and destination airports cannot be identical. Please select different airports.');
      return;
    }

    if (!departureDate) {
      setValidationError('Please select a departure date for your flight.');
      return;
    }

    if (tripType === 'roundTrip') {
      if (!returnDate) {
        setValidationError('Please select a return date for your round trip flight.');
        return;
      }
      if (returnDate < departureDate) {
        setValidationError('Return date must be on or after your departure date.');
        return;
      }
    }

    onSearch({
      origin,
      destination,
      cabinClass,
      travelers: totalTravelers,
      travelerCounts,
      date: departureDate,
      tripType,
      returnDate: tripType === 'roundTrip' ? returnDate : undefined,
    });
  };

  return (
    <div className="relative">
      {/* Hero Visual Section with aircraft photo */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-blue-950 shadow-lg min-h-[360px] flex items-center">
        {/* Background aircraft photo with measured airline gradient */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src={heroAircraftImg}
            alt="AeroWings airliner cruising above clouds"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/assets/images/aerowings_hero_sky.jpg';
            }}
            className="w-full h-full object-cover object-[center_35%] opacity-90 sm:opacity-95 transform scale-105 transition-transform duration-700 hover:scale-100"
          />
          {/* Measured dual-layer scrim: preserves aircraft visibility while ensuring high-contrast text */}
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/92 via-blue-950/45 to-blue-950/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/60 via-transparent to-blue-950/60" />
        </div>

        {/* Hero Content (bottom padding keeps text clear above the overlapping search card) */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-12 sm:pb-16 text-center space-y-3.5 w-full">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-white/90 border border-blue-200 text-[10px] sm:text-xs font-bold text-blue-950 shadow-xs backdrop-blur-xs max-w-full">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <span className="truncate sm:whitespace-normal">Official AeroWings Reservations • Verified OTP & E-Tickets</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight hero-title">
            Your Journey Begins Here
          </h1>

          <p className="text-xs sm:text-base md:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed font-medium">
            Discover destinations worldwide, compare flight options, and book your next journey with ease and confidence
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-2 text-[11px] sm:text-xs text-blue-100">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              294 Global Destinations
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              100 Filterable Airlines
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Multi-Currency & Instant E-Ticket
            </span>
          </div>
        </div>
      </div>

      {/* Flight Search Strip Floating Card */}
      <div className="relative z-20 -mt-8 sm:-mt-10 max-w-5xl mx-auto px-3 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="p-3.5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-4 w-full"
        >
          {validationError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Top Options Bar: Trip Types, Cabin Class & Travelers */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 pb-3 border-b border-slate-100">
            {/* Trip Type Selector (One Way, Round Trip, Multi-City) */}
            <div className="grid grid-cols-3 sm:inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 w-full sm:w-auto sm:self-start md:self-end">
              <button
                type="button"
                onClick={() => {
                  setTripType('oneWay');
                  setValidationError(null);
                }}
                className={`px-2 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                  tripType === 'oneWay'
                    ? 'bg-white text-blue-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                One Way
              </button>
              <button
                type="button"
                onClick={() => {
                  setTripType('roundTrip');
                  setValidationError(null);
                }}
                className={`px-2 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                  tripType === 'roundTrip'
                    ? 'bg-white text-blue-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Round Trip
              </button>
              <button
                type="button"
                onClick={() => {
                  setTripType('multiCity');
                  setValidationError(null);
                }}
                className={`px-2 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                  tripType === 'multiCity'
                    ? 'bg-white text-blue-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Multi-City
              </button>
            </div>

            {/* Cabin Class & Travelers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto">
              <div className="sm:w-44">
                <CabinSelector
                  value={cabinClass}
                  onChange={(c) => setCabinClass(c)}
                  label="Cabin Class"
                />
              </div>
              <div className="sm:w-56">
                <TravelersSelector
                  value={travelerCounts}
                  onChange={(t) => setTravelerCounts(t)}
                />
              </div>
            </div>
          </div>

          {/* ONE WAY INPUTS */}
          {tripType === 'oneWay' && (
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,1.25fr)_minmax(0,0.95fr)] gap-3 items-end">
              {/* From (Origin) */}
              <div className="min-w-0">
                <AirportSearchSelector
                  label="From (Origin)"
                  value={origin}
                  onChange={(code) => {
                    setOrigin(code);
                    setValidationError(null);
                  }}
                  disabledAirportCode={destination}
                  placeholder="Select origin airport..."
                  iconColor="text-blue-900"
                />
              </div>

              {/* Swap Button */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="w-full md:w-[44px] h-[44px] rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-300 hover:border-blue-300 text-slate-700 hover:text-blue-900 transition-colors shadow-xs flex items-center justify-center gap-1.5 shrink-0"
                  title="Swap Origin & Destination"
                  aria-label="Swap Origin & Destination"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span className="md:hidden text-xs font-bold">Swap</span>
                </button>
              </div>

              {/* To (Destination) */}
              <div className="min-w-0">
                <AirportSearchSelector
                  label="To (Destination)"
                  value={destination}
                  onChange={(code) => {
                    setDestination(code);
                    setValidationError(null);
                  }}
                  disabledAirportCode={origin}
                  placeholder="Select destination airport..."
                  iconColor="text-emerald-700"
                />
              </div>

              {/* Departure Date */}
              <div className="min-w-0">
                <label
                  htmlFor="oneway-departure-date"
                  className="block text-[11px] font-bold text-slate-700 uppercase mb-1 tracking-wide"
                >
                  Departure Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    id="oneway-departure-date"
                    type="date"
                    value={departureDate}
                    min={todayIso}
                    onChange={(e) => handleDepartureDateChange(e.target.value)}
                    className="w-full h-[44px] bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-500/20 focus:bg-white shadow-xs transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ROUND TRIP INPUTS */}
          {tripType === 'roundTrip' && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-3 items-end">
              {/* Origin / Swap / Destination */}
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-end">
                <div className="min-w-0">
                  <AirportSearchSelector
                    label="From (Origin)"
                    value={origin}
                    onChange={(code) => {
                      setOrigin(code);
                      setValidationError(null);
                    }}
                    disabledAirportCode={destination}
                    placeholder="Select origin airport..."
                    iconColor="text-blue-900"
                  />
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleSwap}
                    className="w-full md:w-[44px] h-[44px] rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-300 hover:border-blue-300 text-slate-700 hover:text-blue-900 transition-colors shadow-xs flex items-center justify-center gap-1.5 shrink-0"
                    title="Swap Origin & Destination"
                    aria-label="Swap Origin & Destination"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    <span className="md:hidden text-xs font-bold">Swap</span>
                  </button>
                </div>

                <div className="min-w-0">
                  <AirportSearchSelector
                    label="To (Destination)"
                    value={destination}
                    onChange={(code) => {
                      setDestination(code);
                      setValidationError(null);
                    }}
                    disabledAirportCode={origin}
                    placeholder="Select destination airport..."
                    iconColor="text-emerald-700"
                  />
                </div>
              </div>

              {/* Departure & Return Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div className="min-w-0">
                  <label
                    htmlFor="roundtrip-departure-date"
                    className="block text-[11px] font-bold text-slate-700 uppercase mb-1 tracking-wide"
                  >
                    Departure Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                    <input
                      id="roundtrip-departure-date"
                      type="date"
                      value={departureDate}
                      min={todayIso}
                      onChange={(e) => handleDepartureDateChange(e.target.value)}
                      className="w-full h-[44px] bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-500/20 focus:bg-white shadow-xs transition-all"
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="roundtrip-return-date"
                    className="flex items-center justify-between text-[11px] font-bold text-blue-900 uppercase mb-1 tracking-wide"
                  >
                    <span>Return Date</span>
                    <span className="text-[10px] text-blue-600 font-normal normal-case">Round Trip</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-700 pointer-events-none" />
                    <input
                      id="roundtrip-return-date"
                      type="date"
                      value={returnDate}
                      min={departureDate || todayIso}
                      onChange={(e) => {
                        setReturnDate(e.target.value);
                        setValidationError(null);
                      }}
                      className="w-full h-[44px] bg-blue-50/50 border border-blue-300 rounded-xl pl-9 pr-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-500/20 focus:bg-white shadow-xs transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MULTI-CITY FLIGHT LEGS BUILDER */}
          {tripType === 'multiCity' && (
            <div className="space-y-3 pt-1">
              <div className="text-xs font-bold text-slate-700 flex items-center justify-between gap-2">
                <span>Multi-City Flight Segments ({multiCityLegs.length} Legs)</span>
                <span className="text-[11px] text-slate-500 font-normal">Add up to 4 flight legs</span>
              </div>

              {multiCityLegs.map((leg, index) => (
                <div
                  key={leg.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                  <div className="md:col-span-1 flex items-center justify-between md:justify-center md:h-[44px]">
                    <span className="w-7 h-7 rounded-lg bg-blue-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {index + 1}
                    </span>
                    {multiCityLegs.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMultiCityLeg(index)}
                        className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Remove Flight Segment"
                        aria-label={`Remove flight segment ${index + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Origin */}
                  <div className="md:col-span-4 min-w-0">
                    <AirportSearchSelector
                      label={`Flight ${index + 1}: From`}
                      value={leg.origin}
                      onChange={(code) => handleUpdateMultiCityLeg(index, 'origin', code)}
                      disabledAirportCode={leg.destination}
                      placeholder="Origin airport..."
                      iconColor="text-blue-900"
                    />
                  </div>

                  {/* Destination */}
                  <div className="md:col-span-4 min-w-0">
                    <AirportSearchSelector
                      label={`Flight ${index + 1}: To`}
                      value={leg.destination}
                      onChange={(code) => handleUpdateMultiCityLeg(index, 'destination', code)}
                      disabledAirportCode={leg.origin}
                      placeholder="Destination airport..."
                      iconColor="text-emerald-700"
                    />
                  </div>

                  {/* Date & desktop remove */}
                  <div className="md:col-span-3 flex items-end gap-1.5 min-w-0">
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor={`multicity-date-${leg.id}`}
                        className="block text-[11px] font-bold text-slate-700 uppercase mb-1 tracking-wide"
                      >
                        Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                        <input
                          id={`multicity-date-${leg.id}`}
                          type="date"
                          value={leg.date}
                          min={todayIso}
                          onChange={(e) => handleUpdateMultiCityLeg(index, 'date', e.target.value)}
                          className="w-full h-[44px] bg-white border border-slate-300 rounded-xl pl-8 pr-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-500/20 shadow-xs"
                        />
                      </div>
                    </div>

                    {multiCityLegs.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMultiCityLeg(index)}
                        className="hidden md:flex h-[44px] w-9 items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                        title="Remove Flight Segment"
                        aria-label={`Remove flight segment ${index + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {multiCityLegs.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddMultiCityLeg}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors border border-slate-300"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-600" />
                  <span>Add Another Flight Leg</span>
                </button>
              )}
            </div>
          )}

          {/* Submit Action Bar */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>Live real-time inventory from 100 filterable airlines</span>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto py-3 px-8 bg-blue-900 hover:bg-blue-800 text-white font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 shadow-md text-sm hover:scale-[1.02]"
            >
              <Search className="w-4 h-4" />
              <span>
                {tripType === 'multiCity'
                  ? `Search ${multiCityLegs.length}-Leg Itinerary`
                  : tripType === 'roundTrip'
                  ? 'Search Round Trip Flights'
                  : 'Search Flights'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
