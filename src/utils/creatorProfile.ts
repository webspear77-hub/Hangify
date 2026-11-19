import { useState, useEffect, useCallback } from 'react';
import { getAssetUrl } from './assetUrl';

export type SocialPlatform =
  | 'instagram'
  | 'linkedin'
  | 'github'
  | 'x'
  | 'youtube'
  | 'discord'
  | 'telegram'
  | 'website'
  | 'email'
  | 'custom';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  customIcon?: string;
  enabled: boolean;
}

export interface CreatorProfile {
  name: string;
  title: string;
  quote: string;
  badge: string;
  photoUrl: string;
  avatarUrl?: string;
  socialLinks: SocialLink[];
  updatedAt?: number;
}

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'social_instagram',
    platform: 'instagram',
    label: 'Instagram',
    url: 'https://instagram.com',
    enabled: true,
  },
  {
    id: 'social_linkedin',
    platform: 'linkedin',
    label: 'LinkedIn',
    url: 'https://linkedin.com',
    enabled: true,
  },
  {
    id: 'social_github',
    platform: 'github',
    label: 'GitHub',
    url: 'https://github.com/webspear77-hub/Hangify',
    enabled: true,
  },
];

export const DEFAULT_CREATOR_PROFILE: CreatorProfile = {
  name: 'Mr. Vinodkumar Jain',
  title: 'Founder & Visionary Creator • Hangify™',
  quote:
    '“Modern desktop interfaces became static, flat rectangles. I wanted to bring tactile physics, living swing motion, and emotional warmth back to your screen. Hangify was built to be cherished every single day.”',
  badge: 'Hangify Physics Core',
  photoUrl: '/creator-vinodkumar-jain.jpg',
  avatarUrl: '/creator-vinodkumar-jain.jpg',
  socialLinks: DEFAULT_SOCIAL_LINKS,
  updatedAt: Date.now(),
};

const STORAGE_KEY = 'hangify_creator_profile_v1';
export const CREATOR_PROFILE_UPDATE_EVENT = 'hangify_creator_profile_updated';

/**
 * Retrieve cached creator profile from LocalStorage or fallback to default
 */
export function getStoredCreatorProfile(): CreatorProfile {
  if (typeof window === 'undefined') return DEFAULT_CREATOR_PROFILE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const socialLinks = Array.isArray(parsed.socialLinks)
        ? parsed.socialLinks
        : Array.isArray(parsed.social_links)
        ? parsed.social_links
        : DEFAULT_SOCIAL_LINKS;

      return {
        ...DEFAULT_CREATOR_PROFILE,
        ...parsed,
        photoUrl: parsed.photoUrl || parsed.photo_url || DEFAULT_CREATOR_PROFILE.photoUrl,
        avatarUrl: parsed.avatarUrl || parsed.avatar_url || parsed.photoUrl || DEFAULT_CREATOR_PROFILE.photoUrl,
        socialLinks: socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIAL_LINKS,
      };
    }
  } catch {
    // ignore parse error
  }
  return DEFAULT_CREATOR_PROFILE;
}

/**
 * Save creator profile to localStorage and sync with backend API
 */
export async function saveCreatorProfile(
  updated: Partial<CreatorProfile>,
  authToken?: string | null
): Promise<CreatorProfile> {
  const current = getStoredCreatorProfile();
  const next: CreatorProfile = {
    ...current,
    ...updated,
    socialLinks: updated.socialLinks || current.socialLinks || DEFAULT_SOCIAL_LINKS,
    updatedAt: Date.now(),
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
    window.dispatchEvent(
      new CustomEvent(CREATOR_PROFILE_UPDATE_EVENT, { detail: next })
    );
  }

  // Attempt sync with server API
  try {
    const res = await fetch('/api/creator.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({
        name: next.name,
        title: next.title,
        quote: next.quote,
        badge: next.badge,
        photo_url: next.photoUrl,
        avatar_url: next.avatarUrl || next.photoUrl,
        social_links: next.socialLinks,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.creator) {
        const c = data.creator;
        const serverLinks = Array.isArray(c.social_links)
          ? c.social_links
          : Array.isArray(c.socialLinks)
          ? c.socialLinks
          : next.socialLinks;

        const serverProfile: CreatorProfile = {
          name: c.name,
          title: c.title,
          quote: c.quote,
          badge: c.badge,
          photoUrl: c.photo_url || c.photoUrl,
          avatarUrl: c.avatar_url || c.avatarUrl || c.photo_url,
          socialLinks: serverLinks,
          updatedAt: c.updated_at,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(serverProfile));
        } catch {
          // ignore
        }
        return serverProfile;
      }
    }
  } catch {
    // Offline or server not configured; local storage persists seamlessly
  }

  return next;
}

/**
 * Reset profile back to original factory defaults
 */
export async function resetCreatorProfile(authToken?: string | null): Promise<CreatorProfile> {
  return saveCreatorProfile(DEFAULT_CREATOR_PROFILE, authToken);
}

/**
 * React hook for consuming and updating creator profile with real-time sync
 */
export function useCreatorProfile() {
  const [profile, setProfile] = useState<CreatorProfile>(getStoredCreatorProfile());
  const [isLoading, setIsLoading] = useState(false);

  // Initial fetch from server
  useEffect(() => {
    let isMounted = true;
    async function fetchServerProfile() {
      try {
        const res = await fetch('/api/creator.php');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.creator && isMounted) {
            const c = data.creator;
            const serverLinks = Array.isArray(c.social_links)
              ? c.social_links
              : Array.isArray(c.socialLinks)
              ? c.socialLinks
              : DEFAULT_SOCIAL_LINKS;

            const serverProfile: CreatorProfile = {
              name: c.name,
              title: c.title,
              quote: c.quote,
              badge: c.badge,
              photoUrl: c.photo_url || c.photoUrl,
              avatarUrl: c.avatar_url || c.avatarUrl || c.photo_url,
              socialLinks: serverLinks,
              updatedAt: c.updated_at,
            };
            setProfile(serverProfile);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(serverProfile));
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // use local
      }
    }
    fetchServerProfile();

    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<CreatorProfile>;
      if (customEvent.detail) {
        setProfile(customEvent.detail);
      } else {
        setProfile(getStoredCreatorProfile());
      }
    };

    window.addEventListener(CREATOR_PROFILE_UPDATE_EVENT, handleUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener(CREATOR_PROFILE_UPDATE_EVENT, handleUpdate);
    };
  }, []);

  const update = useCallback(async (changes: Partial<CreatorProfile>, token?: string | null) => {
    setIsLoading(true);
    try {
      const saved = await saveCreatorProfile(changes, token);
      setProfile(saved);
      return saved;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(async (token?: string | null) => {
    setIsLoading(true);
    try {
      const def = await resetCreatorProfile(token);
      setProfile(def);
      return def;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    profile,
    updateProfile: update,
    resetProfile: reset,
    isLoading,
    resolvedPhotoUrl: getAssetUrl(profile.photoUrl),
  };
}
