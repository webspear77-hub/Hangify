/**
 * HANGIFY™ Dynamic Catalog & Categories Store
 * Seamlessly merges built-in charms and categories with database/admin-created ones.
 */

import { ALL_CHARMS_CATALOG, LibraryCharmItem, registerCustomCharm, deleteCustomCharm as deleteCatalogCharm } from '../data/charmsCatalog';
import { CATEGORY_FEED_CARDS, CategoryFeedCardItem } from '../data/categoryCardsData';
import { getApiUrl } from './apiBase';

export interface DynamicCategory {
  id?: string;
  category_key: string;
  name: string;
  description: string;
  thumbnail_icon: string;
}

export interface DynamicCharm {
  id: string;
  name: string;
  category: string;
  icon: string;
  tags: string[];
  price?: number;
  is_free?: boolean;
  cord_drawn?: boolean;
}

const LOCAL_CUSTOM_CHARMS_KEY = 'hangify_custom_charms_store_v1';
const LOCAL_CUSTOM_CATEGORIES_KEY = 'hangify_custom_categories_store_v1';

// Custom event for live UI reactivity
const CATALOG_UPDATE_EVENT = 'hangify_catalog_updated';

class DynamicCatalogStore {
  private customCharms: DynamicCharm[] = [];
  private customCategories: DynamicCategory[] = [];
  private initialized = false;

  constructor() {
    this.loadFromStorage();
    if (typeof window !== 'undefined') {
      this.fetchFromApi();
    }
  }

  private loadFromStorage() {
    try {
      const rawCharms = localStorage.getItem(LOCAL_CUSTOM_CHARMS_KEY);
      if (rawCharms) this.customCharms = JSON.parse(rawCharms);

      const rawCats = localStorage.getItem(LOCAL_CUSTOM_CATEGORIES_KEY);
      if (rawCats) this.customCategories = JSON.parse(rawCats);
    } catch {
      // Ignore parse errors
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(LOCAL_CUSTOM_CHARMS_KEY, JSON.stringify(this.customCharms));
      localStorage.setItem(LOCAL_CUSTOM_CATEGORIES_KEY, JSON.stringify(this.customCategories));
    } catch {
      // Storage full/quota
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(CATALOG_UPDATE_EVENT));
    }
  }

  public async fetchFromApi() {
    try {
      // 1. Fetch Categories
      const catRes = await fetch(getApiUrl('/api/categories.php'));
      if (catRes.ok) {
        const catData = await catRes.json();
        if (catData.categories && Array.isArray(catData.categories)) {
          this.customCategories = catData.categories;
        }
      }

      // 2. Fetch Charms
      const charmRes = await fetch(getApiUrl('/api/charms.php'));
      if (charmRes.ok) {
        const charmData = await charmRes.json();
        if (charmData.charms && Array.isArray(charmData.charms)) {
          this.customCharms = charmData.charms;
          // Register with main catalog
          charmData.charms.forEach((c: DynamicCharm) => {
            registerCustomCharm({
              id: c.id,
              name: c.name,
              category: c.category,
              icon: c.icon,
              tags: c.tags || [],
              cordDrawn: c.cord_drawn ?? true,
            });
          });
        }
      }
      this.saveToStorage();
    } catch {
      // Fallback silently to offline local storage
    }
    this.initialized = true;
  }

  // Categories
  public getCategories(): CategoryFeedCardItem[] {
    const dynamicCards: CategoryFeedCardItem[] = this.customCategories.map((c) => ({
      id: c.category_key,
      name: c.name,
      categoryKey: c.name,
      description: c.description || `Explore ${c.name} charms.`,
      icons: c.thumbnail_icon ? [c.thumbnail_icon] : ['/app-icon.png'],
    }));

    return [...CATEGORY_FEED_CARDS, ...dynamicCards];
  }

  public getCustomCategories(): DynamicCategory[] {
    return [...this.customCategories];
  }

  public async addCategory(cat: DynamicCategory, authToken?: string): Promise<boolean> {
    this.customCategories = [cat, ...this.customCategories.filter(c => c.category_key !== cat.category_key)];
    this.saveToStorage();

    try {
      await fetch(getApiUrl('/api/categories.php'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(cat),
      });
      return true;
    } catch {
      return true; // Local success
    }
  }

  public async deleteCategory(categoryKey: string, authToken?: string): Promise<boolean> {
    this.customCategories = this.customCategories.filter((c) => c.category_key !== categoryKey);
    this.saveToStorage();

    try {
      await fetch(getApiUrl(`/api/categories.php?key=${encodeURIComponent(categoryKey)}`), {
        method: 'DELETE',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      return true;
    } catch {
      return true;
    }
  }

  // Charms
  public getAllCharms(): LibraryCharmItem[] {
    const formattedCustom: LibraryCharmItem[] = this.customCharms.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      icon: c.icon,
      tags: c.tags || [],
      cordDrawn: c.cord_drawn ?? true,
    }));

    return [...formattedCustom, ...ALL_CHARMS_CATALOG];
  }

  public getCustomCharms(): DynamicCharm[] {
    return [...this.customCharms];
  }

  public async addCharm(charm: DynamicCharm, authToken?: string): Promise<boolean> {
    this.customCharms = [charm, ...this.customCharms.filter(c => c.id !== charm.id)];
    registerCustomCharm({
      id: charm.id,
      name: charm.name,
      category: charm.category,
      icon: charm.icon,
      tags: charm.tags || [],
      cordDrawn: charm.cord_drawn ?? true,
    });
    this.saveToStorage();

    try {
      await fetch(getApiUrl('/api/charms.php'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(charm),
      });
      return true;
    } catch {
      return true;
    }
  }

  public async deleteCharm(charmId: string, authToken?: string): Promise<boolean> {
    this.customCharms = this.customCharms.filter((c) => c.id !== charmId);
    deleteCatalogCharm(charmId);
    this.saveToStorage();

    try {
      await fetch(getApiUrl(`/api/charms.php?id=${encodeURIComponent(charmId)}`), {
        method: 'DELETE',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      return true;
    } catch {
      return true;
    }
  }
}

export const dynamicCatalog = new DynamicCatalogStore();
export { CATALOG_UPDATE_EVENT };
