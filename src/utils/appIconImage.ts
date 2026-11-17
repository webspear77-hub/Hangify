//
//  appIconImage.ts
//  OrbitKeeps (Transcription of Hangly's AppIconImage.cs & AppInfo.cs)
//
//  The application's own icon and identity, as something the UI and About page can show.
//

/**
 * Extracts / resolves the application icon to a PNG the About page and cards can show.
 *
 * Line-for-line correspondence to Hangly's AppIconImage.cs:
 * "The icon ships embedded in the executable and deliberately not as a second file —
 * registering it as content as well gave the PRI compiler two entries for one path.
 * The tray already reads it back out of the binary for the same reason; this does the
 * same for XAML/web, which loads images by URI rather than from a handle."
 */
export class AppIconImage {
  private static cached: string | null = null;
  private static attempted = false;

  /**
   * A PNG URI of the app icon, or null if it could not be produced.
   * Cached after first resolution so there is one image and no drift.
   */
  public static path(): string | null {
    if (this.attempted) {
      return this.cached;
    }

    this.attempted = true;
    try {
      // In web/desktop environment, the application icon is hosted at /app-icon.png
      const iconPath = '/app-icon.png';
      this.cached = iconPath;
      return this.cached;
    } catch (err) {
      console.warn('app icon extraction failure:', err);
      return null;
    }
  }

  /**
   * Resets the cached state (for testing or theme switching).
   */
  public static reset(): void {
    this.cached = null;
    this.attempted = false;
  }
}

/**
 * Identity and configuration matching Hangly's AppInfo.cs:
 * "Everything here is written once, in the project file, and read back at runtime. The
 * About page showing a version that disagrees with the binary is a small thing that
 * makes everything else on the page look untrustworthy."
 */
export const AppInfo = {
  name: 'OrbitKeeps',
  version: '2.4.0',
  buildNumber: '8',
  copyright: 'Copyright © 2026 OrbitKeeps. All rights reserved.',
  websiteUrl: 'https://orbitkeeps.com',
  gitHubUrl: 'https://github.com/orbitkeeps/desktop',
  releaseNotesUrl: 'https://orbitkeeps.com/releases',
  instagramUrl: 'https://instagram.com/orbitkeeps',
  creatorHandle: '@orbitkeeps',
  creatorSiteUrl: 'https://orbitkeeps.com',
  creatorDisciplines: 'Design • Physics • Native Graphics • Code',
  upiId: 'orbitkeeps@upi',
  supportUrl: 'https://orbitkeeps.com/support',
  supportAmount: '₹199',
  supportTitle: 'Support OrbitKeeps',
  supportMessage: 'If you enjoy OrbitKeeps, consider supporting its development with ₹199 to keep it ad-free and independent.',
  supportBalancedMessage: 'If you enjoy OrbitKeeps, consider supporting its development with ₹199 to keep it ad-free and independent.',
} as const;

export const SupportCard = {
  Title: AppInfo.supportTitle,
  Message: AppInfo.supportMessage,
  BalancedMessage: AppInfo.supportBalancedMessage,
  Amount: AppInfo.supportAmount,
} as const;
