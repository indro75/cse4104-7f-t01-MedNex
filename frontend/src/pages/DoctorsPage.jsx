import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Stethoscope,
  Search,
  MapPin,
  Clock,
  PhoneCall,
  ShieldCheck,
  Star,
  List,
  Map as MapIcon,
  CalendarPlus,
  Filter,
  RotateCcw,
} from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { Badge, Button, Card, Input, Select, Alert, SkeletonDoctor } from '../components/common';
import KhulnaMap from '../components/maps/KhulnaMap';
import BookingModal from '../components/doctors/BookingModal';

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');
  const [selectedArea, setSelectedArea] = useState(searchParams.get('area') || '');
  const [maxFee, setMaxFee] = useState(searchParams.get('max_fee') || '');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'map'
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);

  // Load filter metadata (specialties & areas)
  useEffect(() => {
    async function loadFilters() {
      const [specRes, areaRes] = await Promise.all([
        doctorService.getSpecialties(),
        doctorService.getAreas(),
      ]);
      if (specRes.success && Array.isArray(specRes.data?.specialties)) {
        setSpecialties(specRes.data.specialties);
      }
      if (areaRes.success && Array.isArray(areaRes.data?.areas)) {
        setAreas(areaRes.data.areas);
      }
    }
    loadFilters();
  }, []);

  // Load doctors dynamically from GET /api/doctors
  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await doctorService.listDoctors({
      specialty: selectedSpecialty || undefined,
      area: selectedArea || undefined,
      max_fee: maxFee || undefined,
      search: searchQuery.trim() || undefined,
    });

    if (res.success && Array.isArray(res.data?.doctors)) {
      setDoctors(res.data.doctors);
    } else {
      setError(res.error || 'Could not load verified Khulna doctors.');
    }
    setLoading(false);
  }, [selectedSpecialty, selectedArea, maxFee, searchQuery]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleApplyFilterUrl = (spec, area, fee, search) => {
    const next = {};
    if (spec) next.specialty = spec;
    if (area) next.area = area;
    if (fee) next.max_fee = fee;
    if (search) next.search = search;
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSpecialty('');
    setSelectedArea('');
    setMaxFee('');
    setSearchParams({}, { replace: true });
  };

  const mapMarkers = doctors.map((doc) => ({
    id: doc.id,
    title: doc.name,
    subtitle: `${doc.specialty} • ৳${doc.consultation_fee}`,
    area: doc.area,
    phone: doc.serial_phone || doc.phone,
    latitude: doc.latitude,
    longitude: doc.longitude,
    pinType: 'doctor',
    raw: doc,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="verified" size="xs" icon={<ShieldCheck className="w-3 h-3" />}>
              Zero-Hallucination BMDC Registry
            </Badge>
            <Badge variant="primary" size="xs">
              {specialties.length || 11} Specialties
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Verified Doctors & Chamber Serial Booking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Search BMDC-registered specialists across Boyra, Sonadanga, Sadar, and Gollamari in Khulna.
          </p>
        </div>

        {/* List View / Leaflet Map View Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'list'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4" />
            <span>List View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'map'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Leaflet Map View</span>
          </button>
        </div>
      </div>

      {/* Multi-Criteria Filter Bar (FR-14) */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-sky-600" />
            <span>Filter Khulna Specialists</span>
          </span>
          {(selectedSpecialty || selectedArea || maxFee || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-800 font-bold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Input
            label="Search Name, Hospital or BMDC"
            placeholder="e.g. Hasan, KMCH, A-48291"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              handleApplyFilterUrl(selectedSpecialty, selectedArea, maxFee, e.target.value);
            }}
            icon={<Search className="w-4 h-4" />}
          />

          <Select
            label="Medical Specialty"
            placeholder="All Specialties"
            value={selectedSpecialty}
            options={[{ value: '', label: 'All Specialties' }, ...specialties.map((s) => ({ value: s, label: s }))]}
            onChange={(e) => {
              setSelectedSpecialty(e.target.value);
              handleApplyFilterUrl(e.target.value, selectedArea, maxFee, searchQuery);
            }}
          />

          <Select
            label="Khulna Area"
            placeholder="All Khulna Areas"
            value={selectedArea}
            options={[{ value: '', label: 'All Khulna Areas' }, ...areas.map((a) => ({ value: a, label: a }))]}
            onChange={(e) => {
              setSelectedArea(e.target.value);
              handleApplyFilterUrl(selectedSpecialty, e.target.value, maxFee, searchQuery);
            }}
          />

          <Select
            label="Max Consultation Fee"
            placeholder="Any Fee"
            value={maxFee}
            options={[
              { value: '', label: 'Any Fee' },
              { value: '700', label: 'Up to ৳ 700' },
              { value: '800', label: 'Up to ৳ 800' },
              { value: '1000', label: 'Up to ৳ 1,000' },
              { value: '1500', label: 'Up to ৳ 1,500' },
            ]}
            onChange={(e) => {
              setMaxFee(e.target.value);
              handleApplyFilterUrl(selectedSpecialty, selectedArea, e.target.value, searchQuery);
            }}
          />
        </div>
      </div>

      {error && (
        <Alert variant="warning" title="Doctor Directory Notice">
          {error}
        </Alert>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
        <span>
          Showing <strong className="text-slate-900">{doctors.length}</strong> verified Khulna specialist(s)
          {selectedSpecialty ? ` in ${selectedSpecialty}` : ''}
          {selectedArea ? ` • ${selectedArea}` : ''}
        </span>
      </div>

      {/* Main Content: Loading / Empty / Map / Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonDoctor key={n} />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
          <Stethoscope className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Matching Doctors Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try clearing your specialty, area, or maximum fee filters to browse all verified Khulna physicians.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            Show All Doctors
          </Button>
        </div>
      ) : viewMode === 'map' ? (
        <KhulnaMap
          markers={mapMarkers}
          height="480px"
          onSelectMarker={(m) => {
            if (m.raw) setSelectedDoctorForBooking(m.raw);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => (
            <Card
              key={doc.id}
              statusAccent={doc.verified ? 'teal' : 'warning'}
              className="flex flex-col justify-between"
              footer={
                <div className="flex items-center justify-between w-full gap-2">
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">
                      Chamber Fee
                    </span>
                    <span className="text-base font-extrabold text-slate-900">
                      ৳ {doc.consultation_fee}
                    </span>
                  </div>
                  <Button
                    variant="teal"
                    size="sm"
                    icon={<CalendarPlus className="w-4 h-4" />}
                    onClick={() => setSelectedDoctorForBooking(doc)}
                  >
                    Book Chamber Serial
                  </Button>
                </div>
              }
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge
                      variant={doc.verified ? 'verified' : 'warning'}
                      size="xs"
                      icon={<ShieldCheck className="w-3 h-3" />}
                    >
                      BMDC {doc.bmdc_reg_no}
                    </Badge>
                    <h3 className="font-extrabold text-base text-slate-900 mt-1.5 leading-snug">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-bold text-sky-700">{doc.specialty}</p>
                  </div>
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shrink-0">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{doc.rating || 4.8}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 font-medium">{doc.degrees}</p>

                <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                  <p className="font-semibold text-slate-800">{doc.hospital}</p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                    <span>{doc.chamber_address}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>
                      {doc.visiting_days} • {doc.visiting_hours} ({doc.experience_years} yrs exp)
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <a
                      href={`tel:${doc.serial_phone || doc.phone}`}
                      className="text-sky-700 font-semibold hover:underline"
                    >
                      Serial Desk: {doc.serial_phone || doc.phone}
                    </a>
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Chamber Serial Booking Modal */}
      <BookingModal
        doctor={selectedDoctorForBooking}
        isOpen={Boolean(selectedDoctorForBooking)}
        onClose={() => setSelectedDoctorForBooking(null)}
      />
    </div>
  );
}
