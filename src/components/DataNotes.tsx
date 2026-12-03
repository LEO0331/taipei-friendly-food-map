import type { TranslationKey } from '../data/translations';
import type { Language } from '../types';
import { DisclaimerNotice } from './DisclaimerNotice';

type Props = {
  language: Language;
  t: (key: TranslationKey) => string;
};

export function DataNotes({ language, t }: Props) {
  return (
    <section className="data-notes">
      <h2>{t('dataNotes')}</h2>
      <p><a href={`${import.meta.env.BASE_URL}THIRD_PARTY_NOTICES.txt`} target="_blank" rel="noopener noreferrer">{language === 'zh' ? '第三方授權聲明' : 'Third-party license notices'}</a></p>
      <DisclaimerNotice>{t('dataDisclaimer')}</DisclaimerNotice>
      <div className="notes-list">
        <article>
          <h3>{language === 'zh' ? '食物供銷、查驗與登記統計' : 'Food supply, inspection and registration statistics'}</h3>
          <p>{language === 'zh'
            ? '食物供銷是城市層級的交易量與平均價格，不是商店售價。食品衛生查驗統計描述查驗工作與不符規定件數，不代表所有食品或個別餐廳的安全風險。商業登記家數合併「住宿及餐飲業」，不是餐廳數或目前營業家數；全市總計與行政區列分開呈現。'
            : 'Food supply shows citywide transaction volumes and average prices, not store prices. Food hygiene statistics describe inspection work and noncompliant cases, not safety risk for all food or individual restaurants. Registration counts combine accommodation and food services; they are not restaurant counts or currently operating businesses. City totals are kept separate from district rows.'}</p>
          <p>{language === 'zh'
            ? '各頁提供官方來源、來源更新時間類型、本地擷取時間、實際資料涵蓋期間與品質註記。來源回報的零值保留；缺漏值不當成零。'
            : 'Each page provides its official source, the type of source update timestamp, local retrieval time, actual coverage and quality notes. Reported zeros are preserved; missing values are not treated as zero.'}</p>
        </article>
        <article>
          <h3>{language === 'zh' ? '客家美食與夜市友善廁所' : 'Hakka restaurants and night-market toilets'}</h3>
          <p>{language === 'zh'
            ? '名冊提供店名、地址及來源記載的聯絡或開放時間。資料沒有官方座標，因此僅提供地址地圖搜尋，不建立推測的定位點。跨午夜時段、公休日與實際營業或服務狀態須向店家確認，不推算即時開放狀態。'
            : 'Directories provide names, addresses and source-recorded contact details or hours. They have no official coordinates, so links search addresses without inferred map markers. Confirm overnight hours, rest days, operation and service availability with the venue; no live opening status is inferred.'}</p>
        </article>
        <article>
          <h3>{language === 'zh' ? '友善店家清冊' : 'Friendly stores list'}</h3>
          <p>
            {language === 'zh'
              ? '以繁體中文資料為主資料源，英文資料用於可靠匹配後補充英文名稱、地址與簡介。'
              : 'Traditional Chinese data is the primary source. English data enriches display names, addresses, and descriptions when matching is reliable.'}
          </p>
        </article>
        <article>
          <h3>{language === 'zh' ? '餐館業登記清冊' : 'Registered restaurant-business list'}</h3>
          <p>{t('restaurantRegistryDisclaimer')}</p>
        </article>
        <article>
          <h3>{t('waterRefillStores')}</h3>
          <p>{t('waterRefillDatasetNotice')}</p>
        </article>
        <article>
          <h3>{t('taipeiFoodTraceabilityProducts')}</h3>
          <p>{t('foodTraceabilityDataNote')}</p>
          <p>{t('foodTraceabilityMapNotice')}</p>
          <p>{t('foodTraceabilityInterpretationNote')}</p>
          <p>{t('foodTraceabilityWaterFriendlyStoreNote')}</p>
          <p>{t('foodTraceabilityFriendlyShopNote')}</p>
        </article>
        <article>
          <h3>{t('commercialDistrictIntroductions')}</h3>
          <p>{t('commercialDistrictDataNote')}</p>
          <p>{t('commercialDistrictMapNotice')}</p>
          <p>{t('commercialDistrictInterpretationNote')}</p>
          <p>{t('commercialDistrictFriendlyFoodDistinctionNote')}</p>
          <p>{t('commercialDistrictWaterRefillDistinctionNote')}</p>
          <p>{t('commercialDistrictFoodTraceabilityDistinctionNote')}</p>
        </article>
        <article>
          <h3>{language === 'zh' ? '資料筆數比較' : 'Dataset comparison'}</h3>
          <p>{t('coverageComparisonNotice')}</p>
        </article>
      </div>
      <p className="footer-copy">{t('footer')}</p>
    </section>
  );
}
