import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { DataNotes } from './components/DataNotes';
import { FilterPanel } from './components/FilterPanel';
import { FriendlyMap } from './components/FriendlyMap';
import { LanguageToggle } from './components/LanguageToggle';
import { MainTabs, type TabKey } from './components/MainTabs';
import { ExplorerLauncher } from './components/ExplorerLauncher';
import { StoreDirectory } from './components/StoreDirectory';
import { loadFriendlyFoodData, type AppData } from './data/loadData';
import { translations, type TranslationKey } from './data/translations';
import {
  calculateDistanceMeters,
  itemSearchText,
  type FilterState,
} from './lib/friendlyFood';
import type {
  FriendlyStore,
  Language,
  RestaurantBusiness,
  WaterRefillStore,
} from './types';
import type { FoodDatasetKey } from './data/foodDatasetTypes';

const foodDatasetTabs: Partial<Record<TabKey, FoodDatasetKey>> = {
  foodSupply: 'food-supply',
  foodHygieneStatistics: 'food-hygiene-statistics',
  foodBusinessCounts: 'food-business-counts',
  hakkaRestaurants: 'hakka-restaurants',
  nightMarketToilets: 'night-market-toilets',
};
const FoodDatasetModule = lazy(() => import('./components/FoodDatasetModule').then(module => ({ default: module.FoodDatasetModule })));

const CommercialDistrictModule = lazy(() => import('./components/CommercialDistrictModule').then(module => ({ default: module.CommercialDistrictModule })));
const GreenStoreDirectoryModule = lazy(() => import('./components/GreenStoreDirectoryModule').then(module => ({ default: module.GreenStoreDirectoryModule })));
const RestaurantHygieneGradingModule = lazy(() => import('./components/RestaurantHygieneGradingModule').then(module => ({ default: module.RestaurantHygieneGradingModule })));
const FailedFoodInspectionModule = lazy(() => import('./components/FailedFoodInspectionModule').then(module => ({ default: module.FailedFoodInspectionModule })));
const AgriculturalProductInspectionsModule = lazy(() => import('./components/AgriculturalProductInspectionsModule').then(module => ({ default: module.AgriculturalProductInspectionsModule })));
const OrganicFarmsModule = lazy(() => import('./components/OrganicFarmsModule').then(module => ({ default: module.OrganicFarmsModule })));
const SupermarketsModule = lazy(() => import('./components/SupermarketsModule').then(module => ({ default: module.SupermarketsModule })));
const TemporaryVendorMarketsModule = lazy(() => import('./components/TemporaryVendorMarketsModule').then(module => ({ default: module.TemporaryVendorMarketsModule })));
const FriendlyOverviewDashboard = lazy(() => import('./components/FriendlyOverviewDashboard').then(module => ({ default: module.FriendlyOverviewDashboard })));
const FoodTraceabilityModule = lazy(() => import('./components/FoodTraceabilityModule').then(module => ({ default: module.FoodTraceabilityModule })));
const Policy11Module = lazy(() => import('./components/Policy11Module'));

const initialFilters: FilterState = {
  layers: {
    friendly_store: true,
    water_refill_store: true,
    registered_restaurant_business: false,
  },
  district: '',
  search: '',
  serviceTags: [],
  minFriendlyItems: 0,
  matchedOnly: false,
  validCoordinatesOnly: false,
};

export default function App() {
  const [language, setLanguage] = useState<Language>('zh');
  const [activeTab, setActiveTab] = useState<TabKey>('map');
  const [data, setData] = useState<AppData | undefined>();
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number }>();
  const [locationError, setLocationError] = useState('');
  const [focusedItem, setFocusedItem] = useState<
    FriendlyStore | WaterRefillStore | RestaurantBusiness | undefined
  >();
  const t = (key: TranslationKey) => translations[language][key];
  const foodDatasetKey = foodDatasetTabs[activeTab];
  const showSharedFilters = activeTab === 'map' || activeTab === 'directory' || activeTab === 'overview';

  useEffect(() => {
    loadFriendlyFoodData().then(setData);
  }, []);

  const friendlyWithWaterRefillIds = useMemo(
    () =>
      new Set(
        data?.waterRefillStores
          .map((store) => store.matchedFriendlyStoreId)
          .filter((id): id is string => Boolean(id)) ?? [],
      ),
    [data],
  );
  const allItems = useMemo<Array<FriendlyStore | WaterRefillStore | RestaurantBusiness>>(
    () => [
      ...(data?.friendlyStores ?? []).map((store) =>
        friendlyWithWaterRefillIds.has(store.id) &&
        !store.serviceTags.includes('water_refill_available')
          ? { ...store, serviceTags: ['water_refill_available' as const, ...store.serviceTags] }
          : store,
      ),
      ...(data?.waterRefillStores ?? []),
      ...(data?.restaurants ?? []),
    ],
    [data, friendlyWithWaterRefillIds],
  );

  const distances = useMemo(() => {
    const map = new Map<string, number>();
    if (!userLocation) return map;
    allItems.forEach((item) => {
      if (item.latitude !== undefined && item.longitude !== undefined) {
        map.set(
          `${item.layer}-${item.id}`,
          calculateDistanceMeters(userLocation.latitude, userLocation.longitude, item.latitude, item.longitude),
        );
      }
    });
    return map;
  }, [allItems, userLocation]);

  const filteredItems = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    const items = allItems.filter((item) => {
      if (!filters.layers[item.layer]) return false;
      if (filters.district && item.district !== filters.district) return false;
      if (filters.validCoordinatesOnly && item.coordinateStatus !== 'valid') return false;
      if (search && !itemSearchText(item, language).includes(search)) return false;
      if (item.layer === 'friendly_store') {
        if (item.totalFriendlyItems < filters.minFriendlyItems) return false;
        if (
          !filters.serviceTags.every((tag) =>
            tag === 'water_refill_available'
              ? item.serviceTags.includes(tag) || friendlyWithWaterRefillIds.has(item.id)
              : item.serviceTags.includes(tag),
          )
        ) {
          return false;
        }
      } else if (item.layer === 'water_refill_store') {
        if (filters.minFriendlyItems > 0) return false;
        if (filters.serviceTags.some((tag) => tag !== 'water_refill_available')) return false;
        if (filters.matchedOnly && !item.matchedFriendlyStoreId) return false;
      } else {
        if (filters.serviceTags.length > 0) return false;
        if (filters.minFriendlyItems > 0) return false;
        if (filters.matchedOnly && !item.matchedFriendlyStoreId) return false;
      }
      return true;
    });
    const deduplicated = items.filter(
      (item) =>
        !(
          item.layer === 'water_refill_store' &&
          item.matchedFriendlyStoreId &&
          filters.layers.friendly_store
        ),
    );
    if (userLocation) {
      return [...deduplicated].sort((a, b) => {
        const left = distances.get(`${a.layer}-${a.id}`) ?? Number.POSITIVE_INFINITY;
        const right = distances.get(`${b.layer}-${b.id}`) ?? Number.POSITIVE_INFINITY;
        return left - right;
      });
    }
    return deduplicated;
  }, [allItems, distances, filters, friendlyWithWaterRefillIds, language, userLocation]);

  const showNearby = (waterRefillOnly = false) => {
    if (!navigator.geolocation) {
      setLocationError(t('locationError'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationError('');
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setFilters((current) => ({
          ...current,
          validCoordinatesOnly: true,
          layers: waterRefillOnly
            ? {
                friendly_store: false,
                water_refill_store: true,
                registered_restaurant_business: false,
              }
            : current.layers,
        }));
      },
      () => setLocationError(t('locationError')),
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  if (!data) {
    return (
      <main className="app loading-screen">
        <p>{t('loading')}</p>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1>{t('appTitle')}</h1>
          <p>{t('appSubtitle')}</p>
        </div>
        <div className="app-header-actions">
          <ExplorerLauncher activeTab={activeTab} t={t} onChange={setActiveTab} />
          <LanguageToggle language={language} onChange={setLanguage} label={t('language')} />
        </div>
      </header>

      <MainTabs activeTab={activeTab} t={t} onChange={setActiveTab} />

      <section className={showSharedFilters ? 'workspace' : 'workspace full-width'}>
        {showSharedFilters && (
          <aside className="controls">
            <button className="nearby-button" onClick={() => showNearby()}>
              {t('showNearbyFriendlyStores')}
            </button>
            <button className="nearby-button secondary" onClick={() => showNearby(true)}>
              {t('showNearbyWaterRefillStores')}
            </button>
            {locationError && <p className="error-copy">{locationError}</p>}
            {userLocation && <p className="nearby-label">{t('nearbyStores')}</p>}
            <FilterPanel filters={filters} language={language} t={t} onChange={setFilters} />
          </aside>
        )}

        <div className="content">
          <Suspense fallback={<p role="status">{t('loading')}</p>}>
          {activeTab === 'map' && (
            <FriendlyMap
              items={filteredItems}
              language={language}
              t={t}
              userLocation={userLocation}
              focusedItem={focusedItem}
            />
          )}
          {activeTab === 'directory' && (
            <StoreDirectory
              items={filteredItems}
              distances={distances}
              language={language}
              t={t}
              onFocusMap={(item) => {
                setFocusedItem(item);
                setActiveTab('map');
              }}
            />
          )}
          {activeTab === 'overview' && <FriendlyOverviewDashboard summary={data.summary} language={language} t={t} />}
          {activeTab === 'traceability' && (
            <FoodTraceabilityModule summary={data.foodTraceabilitySummary} language={language} t={t} />
          )}
          {activeTab === 'commercialDistricts' && (
            <CommercialDistrictModule summary={data.commercialDistrictSummary} language={language} t={t} />
          )}
          {activeTab === 'greenStores' && (
            <GreenStoreDirectoryModule summary={data.greenStoreDirectorySummary} language={language} t={t} />
          )}
          {activeTab === 'hygieneGrading' && (
            <RestaurantHygieneGradingModule summary={data.restaurantHygieneGradingSummary} language={language} />
          )}
          {activeTab === 'failedInspections' && <FailedFoodInspectionModule summary={data.failedFoodInspectionSummary} language={language} />}
          {activeTab === 'agriculturalInspections' && <AgriculturalProductInspectionsModule summary={data.agriculturalProductInspectionSummary} language={language} />}
          {activeTab === 'organicFarms' && <OrganicFarmsModule summary={data.organicFarmSummary} language={language} />}
          {activeTab === 'supermarkets' && <SupermarketsModule language={language} />}
          {activeTab === 'temporaryVendorMarkets' && <TemporaryVendorMarketsModule language={language} />}
          {foodDatasetKey && <FoodDatasetModule key={foodDatasetKey} datasetKey={foodDatasetKey} language={language} />}
          {activeTab === 'notes' && <DataNotes language={language} t={t} />}
          {activeTab === 'policy11' && (
            <Suspense fallback={<p role="status">{t('loading')}</p>}>
              <Policy11Module language={language} />
            </Suspense>
          )}
          </Suspense>
        </div>
      </section>
    </main>
  );
}
