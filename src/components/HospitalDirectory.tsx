import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Hospital,
  LocateFixed,
  MapPin,
  Navigation,
  Pencil,
  PhoneCall,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { FacilityCategory, HospitalFacility } from '../types/care';
import { speakText } from '../utils/speech';

interface HospitalDirectoryProps {
  hospitals: HospitalFacility[];
  userHomeAddress?: string;
  onAddHospital: (facility: Omit<HospitalFacility, 'id'>) => void;
  onUpdateHospital: (facility: HospitalFacility) => void;
  onDeleteHospital: (id: string) => void;
}

const CATEGORIES: ('All' | FacilityCategory)[] = [
  'All',
  'Hospital',
  'Clinic',
  'Emergency Room',
  'Urgent Care',
  'Pharmacy',
];

export function buildDirectionsUrl(destination: string, origin?: string): string {
  const params = new URLSearchParams({
    api: '1',
    destination,
  });
  if (origin && origin.trim()) {
    params.set('origin', origin.trim());
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}




export function buildNearbySearchUrl(
  queryText: string,
  locationBias?: string
): string {
  const location = locationBias?.trim();

  const coordinates = location?.match(
    /^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/
  );

  const query = coordinates
    ? `${queryText} near ${coordinates[1]},${coordinates[2]}`
    : location
      ? `${queryText} near ${location}`
      : queryText;

  const params = new URLSearchParams({
    api: '1',
    query,
  });
console.log("Google Maps URL:", `https://www.google.com/maps/search/?${params.toString()}`);
  return `https://www.google.com/maps/search/?${params.toString()}`;
}




export const HospitalDirectory: React.FC<HospitalDirectoryProps> = ({
  hospitals,
  userHomeAddress = '',
  onAddHospital,
  onUpdateHospital,
  onDeleteHospital,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FacilityCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dialBanner, setDialBanner] = useState<string | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingFacility, setEditingFacility] = useState<HospitalFacility | null>(
    null
  );

  // Explicit on-demand location / fallback city input (never tracked in background)
  const [manualLocation, setManualLocation] = useState(userHomeAddress);
  const [coordsOrigin, setCoordsOrigin] = useState<string>('');
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!manualLocation && userHomeAddress) {
      setManualLocation(userHomeAddress);
    }
  }, [userHomeAddress, manualLocation]);

  // Add / Edit form state
  const [name, setName] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState<FacilityCategory>('Hospital');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [notes, setNotes] = useState('');

  const openAddModal = () => {
    setEditingFacility(null);
    setName('');
    setDoctorName('');
    setDepartment('');
    setCategory('Hospital');
    setAddress('');
    setPhone('');
    setAppointmentDate('');
    setNotes('');
    setShowFormModal(true);
  };

  const openEditModal = (facility: HospitalFacility) => {
    setEditingFacility(facility);
    setName(facility.name);
    setDoctorName(facility.doctorName);
    setDepartment(facility.department);
    setCategory(facility.category);
    setAddress(facility.address);
    setPhone(facility.phone);
    setAppointmentDate(facility.appointmentDate);
    setNotes(facility.notes);
    setShowFormModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !phone.trim()) return;
    const payload: Omit<HospitalFacility, 'id'> = {
      name: name.trim(),
      doctorName: doctorName.trim(),
      department: department.trim(),
      category,
      address: address.trim(),
      phone: phone.trim(),
      appointmentDate: appointmentDate.trim(),
      notes: notes.trim(),
    };
    if (editingFacility) {
      onUpdateHospital({ id: editingFacility.id, ...payload });
    } else {
      onAddHospital(payload);
    }
    setShowFormModal(false);
  };

  const handleRequestLocationOnClick = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationNotice(
        'Device location is unavailable in this browser. Please enter your city or street address below.'
      );
      return;
    }
    setLocating(true);
    setLocationNotice(null);
    navigator.geolocation.getCurrentPosition(
      
      (pos) => {
        console.log("GPS SUCCESS:", pos.coords.latitude, pos.coords.longitude);
        const latLon = `${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`;
        setCoordsOrigin(latLon);
        setManualLocation(latLon);
        setLocating(false);
        setLocationNotice('Location ready for Nearby Healthcare searches and directions.');
      },
      (error) => {
  console.log("GPS ERROR:", error.code, error.message);

  setLocating(false);
        setLocating(false);
        setLocationNotice(
          'Location permission was declined or timed out. You can type your city or address below instead.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const filtered = hospitals.filter((h) => {
    const matchesCat =
      selectedCategory === 'All' || h.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      h.name.toLowerCase().includes(q) ||
      h.doctorName.toLowerCase().includes(q) ||
      h.department.toLowerCase().includes(q) ||
      h.address.toLowerCase().includes(q) ||
      h.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleCopyAddress = async (facility: HospitalFacility) => {
    try {
      await navigator.clipboard.writeText(facility.address);
    } catch {
      // Ignore clipboard restriction
    }
    setCopiedId(facility.id);
    window.setTimeout(() => setCopiedId(null), 2500);
  };

  const effectiveOrigin = coordsOrigin || manualLocation;
console.log({
  coordsOrigin,
  manualLocation,
  effectiveOrigin
});
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-base font-bold text-sky-800 dark:text-amber-300">
            Saved Healthcare & Navigation <span aria-hidden="true">·</span>{' '}
            <span className="font-mono-nums">{hospitals.length}</span> saved providers
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1">
            Hospitals & Healthcare Providers
          </h1>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span>Add Healthcare Provider</span>
        </button>
      </div>

      {/* Explicit Nearby Healthcare & Location Assistance Card */}
      <section
        aria-label="Nearby Healthcare and Directions Assistance"
        className="p-6 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border-2 border-sky-300 dark:border-sky-700 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold flex items-center gap-2">
              <Navigation className="w-6 h-6 text-sky-700 dark:text-amber-300" aria-hidden="true" />
              <span>Nearby Healthcare & Directions</span>
            </h2>
            <p className="text-base text-slate-800 dark:text-slate-200 mt-1">
              Find nearby care in Google Maps using your chosen address or on-demand location. Nothing is tracked in the background.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestLocationOnClick}
            disabled={locating}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border-2 border-sky-700 dark:border-amber-400 font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer self-start lg:self-auto"
          >
            <LocateFixed className="w-5 h-5" aria-hidden="true" />
            <span>{locating ? 'Checking Location...' : 'Use My Current Location'}</span>
          </button>
        </div>

        {locationNotice && (
          <p className="text-sm font-bold text-sky-900 dark:text-amber-200">
            {locationNotice}
          </p>
        )}

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="nearby-area-input" className="sr-only">
              Enter your city, ZIP code, or home address
            </label>
            <input
              id="nearby-area-input"
              type="text"
              value={manualLocation}
              onChange={(e) => {
                setManualLocation(e.target.value);
                setCoordsOrigin('');
              }}
              placeholder="Enter your city, ZIP code, or street address (optional)"
              className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-base"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={buildNearbySearchUrl('hospitals', effectiveOrigin)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap"
            >
              <Hospital className="w-5 h-5" aria-hidden="true" />
              <span>Find Nearby Hospitals</span>
            </a>

            <a
              href={buildNearbySearchUrl('urgent care clinic', effectiveOrigin)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap"
            >
              <Stethoscope className="w-5 h-5" aria-hidden="true" />
              <span>Find Urgent Care</span>
            </a>

            <a
              href={buildNearbySearchUrl('pharmacy', effectiveOrigin)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap"
            >
              <MapPin className="w-5 h-5" aria-hidden="true" />
              <span>Find Pharmacies</span>
            </a>
          </div>
        </div>
      </section>

      {dialBanner && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-700 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 flex items-center justify-between gap-4"
        >
          <span className="text-lg font-bold">{dialBanner}</span>
          <button
            type="button"
            onClick={() => setDialBanner(null)}
            className="underline font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Empty State when no hospitals saved */}
      {hospitals.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-amber-300 flex items-center justify-center mx-auto">
            <Hospital className="w-9 h-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold">
            No hospitals or doctors saved yet
          </h2>
          <p className="text-lg text-slate-700 dark:text-slate-300">
            Save your preferred hospital, clinic, doctor, or pharmacy for one-tap calling and step-by-step directions.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[56px] px-8 py-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-lg inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-6 h-6" aria-hidden="true" />
            <span>Add Hospital</span>
          </button>
        </div>
      ) : (
        <>
          {/* Filter & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
              role="tablist"
              aria-label="Filter healthcare providers"
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-sm md:text-base whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-amber-300 shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search
                className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <label htmlFor="hospital-search" className="sr-only">
                Search saved hospitals or doctors
              </label>
              <input
                id="hospital-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hospital, doctor, or address..."
                className="w-full min-h-[48px] pl-11 pr-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-base text-slate-950 dark:text-white"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-center space-y-3">
              <h2 className="text-2xl font-extrabold">No matching providers</h2>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="min-h-[48px] px-6 rounded-xl bg-sky-700 text-white dark:bg-amber-400 dark:text-slate-950 font-bold text-base cursor-pointer"
              >
                Show All Saved Providers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filtered.map((facility) => (
                <div
                  key={facility.id}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold text-sky-800 dark:text-amber-300">
                        {facility.category}
                        {facility.department ? ` · ${facility.department}` : ''}
                      </p>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(facility)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteHospital(facility.id)}
                          aria-label={`Delete ${facility.name}`}
                          className="min-h-[40px] min-w-[40px] rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">
                      {facility.name}
                    </h2>

                    {facility.doctorName && (
                      <p className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Doctor: {facility.doctorName}</span>
                      </p>
                    )}

                    <p className="text-base text-slate-700 dark:text-slate-200 flex items-start gap-2">
                      <MapPin className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{facility.address}</span>
                    </p>

                    <p className="text-lg font-mono-nums font-extrabold text-slate-950 dark:text-white">
                      {facility.phone}
                    </p>

                    {facility.appointmentDate && (
                      <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Appointment: {facility.appointmentDate}</span>
                      </p>
                    )}

                    {facility.notes && (
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Notes: {facility.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <a
                      href={`tel:${facility.phone.replace(/[^\d+]/g, '')}`}
                      onClick={() => {
                        setDialBanner(`Calling ${facility.name} at ${facility.phone}...`);
                        speakText(`Calling ${facility.name}`, true);
                      }}
                      className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-base flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <PhoneCall className="w-5 h-5" aria-hidden="true" />
                      <span>Call</span>
                    </a>

                    <a
                      href={buildDirectionsUrl(facility.address, effectiveOrigin)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-extrabold text-base flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <Navigation className="w-5 h-5" aria-hidden="true" />
                      <span>Get Directions</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${facility.name}. ${facility.doctorName ? `Doctor ${facility.doctorName}. ` : ''}Address: ${facility.address}. Phone: ${facility.phone}.`,
                          true
                        )
                      }
                      aria-label={`Read ${facility.name} aloud`}
                      className="min-h-[52px] px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" aria-hidden="true" />
                      <span>Read</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyAddress(facility)}
                      className="min-h-[52px] px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer"
                    >
                      {copiedId === facility.id ? (
                        <>
                          <Check className="w-5 h-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-5 h-5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Add / Edit Hospital Modal */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hosp-form-title"
        >
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <h2 id="hosp-form-title" className="text-2xl font-extrabold">
                {editingFacility
                  ? 'Edit Hospital or Healthcare Provider'
                  : 'Add Hospital or Healthcare Provider'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Hospital or Clinic Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Oakridge Medical Center"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Facility Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as FacilityCategory)
                    }
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-semibold"
                  >
                    <option value="Hospital">Hospital</option>
                    <option value="Clinic">Clinic</option>
                    <option value="Emergency Room">Emergency Room</option>
                    <option value="Urgent Care">Urgent Care</option>
                    <option value="Pharmacy">Pharmacy</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Doctor's Name
                  </label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="e.g., Dr. Elena Morales"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Department or Specialty
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., Cardiology, Primary Care"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
              </div>

              <div>
                <label className="block text-base font-bold mb-1">
                  Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Full street address, city, ZIP"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Appointment Date (optional)
                  </label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-base font-bold mb-1">Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Use West Entrance, bring medication list"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-base cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base cursor-pointer"
                >
                  {editingFacility ? 'Save Changes' : 'Save Provider'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
